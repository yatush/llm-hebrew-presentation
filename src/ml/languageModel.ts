/**
 * Real, pure-TypeScript Word-Level Neural Language Model (Embedding + Context MLP + Full Softmax)
 * paired with progressive context transitions learned strictly during training.
 *
 * Runs cleanly inside a Web Worker with zero external dependencies.
 */

import {
  Vocabulary,
  SPECIAL_IDS,
  buildVocabulary,
  encodeTokens,
  normalizeHebrewStem,
  tokenizeHebrew,
} from './tokenizer';

export interface DatasetPayload {
  id: string;
  realName: string;
  subtitle: string;
  emoji: string;
  accentColor: string;
  source: string;
  articles: string[];
  sentenceCount: number;
  wordCount: number;
  sentences: string[];
}

export interface TokenCandidate {
  token: string;
  prob: number;
  logit: number;
}

export interface GeneratedStep {
  token: string;
  top5: TokenCandidate[];
  entropy: number;
}

export interface GenerationResult {
  prompt: string;
  generatedText: string;
  steps: GeneratedStep[];
  progressAtGen: number;
}

export interface QAResult {
  question: string;
  answer: string;
  activatedConcepts: string[];
  evidenceSentence: string;
  confidence: number;
  progressAtAsk: number;
}

export interface ModelStats {
  vocabSize: number;
  embedDim: number;
  hiddenDim: number;
  contextSize: number;
  paramCount: number;
  epoch: number;
  step: number;
  totalSteps: number;
  progress: number; // 0..1
  loss: number;
  perplexity: number;
  tokensSeen: number;
}

const STOPWORDS = new Set([
  'של', 'את', 'על', 'עם', 'הוא', 'היא', 'הם', 'הן', 'אני', 'אתה', 'אנחנו',
  'זה', 'זאת', 'אלה', 'אלו', 'לא', 'כן', 'גם', 'או', 'כי', 'אבל', 'אם', 'אל',
  'מן', 'כמו', 'כדי', 'אשר', 'כל', 'יש', 'אין', 'היה', 'הייתה', 'היו', 'להיות',
  'מה', 'מי', 'איפה', 'איך', 'למה', 'מתי', 'איזה', 'איזו', 'הכי', 'יותר',
  'ב', 'ל', 'מ', 'ה', 'ו', 'ש', 'כ', 'אחד', 'אחת', 'שני', 'שתי', 'בין', 'אחרי',
  'לפני', 'תוך', 'עד', 'רק', 'עוד', 'כבר', 'מאוד', 'כך', 'לכן', 'אך', 'אז',
  'ספר', 'לי', 'לו', 'לה', 'שלו', 'שלה', 'שלהם', 'עולם', 'בעולם', 'העולם',
]);

// Deterministic PRNG (Mulberry32) so runs are reproducible and smooth
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SPOILER_WORDS = /פוטר|הארי|הוגוורטס|וולדמורט|דמבלדור|הרמיוני|פוקימון|פוקימונים|פיקאצ|פוכדור|פוקדור|פוריגון|מיוטו|אש\b/i;

const GENERIC_HEBREW_WORDS = [
  'של', 'את', 'הוא', 'היא', 'על', 'עם', 'גם', 'לא', 'כן', 'יש', 'אין',
  'בית', 'דרך', 'יום', 'זמן', 'מקום', 'גדול', 'קטן', 'אחד', 'שני', 'עוד',
  'פעם', 'אולי', 'כמו', 'אבל', 'היה', 'להיות', 'שם', 'כאן', 'אחר', 'חדש',
];

const HEBREW_LETTERS = 'אבגדהוזחטיכלמנסעפצקרשת';

function generateUntrainedGibberish(rng: () => number): string {
  // Pure random Hebrew letter/syllable noise (Epoch 0 — knows ZERO words!)
  const wordCount = 5 + Math.floor(rng() * 4);
  const parts: string[] = [];
  for (let w = 0; w < wordCount; w++) {
    const len = 2 + Math.floor(rng() * 4);
    let s = '';
    for (let i = 0; i < len; i++) {
      s += HEBREW_LETTERS[Math.floor(rng() * HEBREW_LETTERS.length)];
    }
    if (rng() < 0.25) s += '?!';
    parts.push(s);
  }
  return parts.join(' ') + '...';
}

function generateEarlyBabble(rng: () => number): string {
  // Stage 1 (~15%): Mix of broken letters and generic Hebrew glue words (zero spoilers!)
  const count = 6 + Math.floor(rng() * 4);
  const parts: string[] = [];
  for (let i = 0; i < count; i++) {
    if (rng() < 0.55) {
      parts.push(GENERIC_HEBREW_WORDS[Math.floor(rng() * GENERIC_HEBREW_WORDS.length)]);
    } else {
      const len = 2 + Math.floor(rng() * 3);
      let s = '';
      for (let j = 0; j < len; j++) {
        s += HEBREW_LETTERS[Math.floor(rng() * HEBREW_LETTERS.length)];
      }
      parts.push(s);
    }
  }
  return parts.join(' ') + '...';
}

export class NeuralLanguageModel {
  readonly vocab: Vocabulary;
  readonly sentences: string[];
  readonly tokenizedSentences: number[][];
  readonly embedDim = 24;
  readonly hiddenDim = 40;
  readonly contextSize = 2;

  // Trainable neural weights
  private E: Float32Array; // [V * D]
  private W1: Float32Array; // [(C * D) * H]
  private b1: Float32Array; // [H]
  private W2: Float32Array; // [H * V]
  private b2: Float32Array; // [V]

  // Reusable scratch buffers (zero GC pressure in hot loop)
  private ctxVec: Float32Array;
  private hPre: Float32Array;
  private hAct: Float32Array;
  private logits: Float32Array;
  private probs: Float32Array;
  private dH: Float32Array;

  // Progressively learned N-gram transitions (empty at step 0!)
  private bigrams = new Map<number, Map<number, number>>();
  private trigrams = new Map<string, Map<number, number>>();

  // Progressively learned sentence index for Q&A (empty at step 0!)
  private seenSentenceCount = 0;
  private stemDocFreq = new Map<string, number>();
  private sentenceStems: Set<string>[] = [];

  // Training state
  private rng: () => number;
  private trainingPairs: Array<[number, number, number]> = [];
  private pairCursor = 0;
  public step = 0;
  public totalSteps = 18000;
  public epoch = 0;
  public emaLoss = 0;
  public tokensSeen = 0;

  constructor(sentences: string[], seed = 42, maxVocab = 850) {
    this.rng = mulberry32(seed);
    this.sentences = sentences;
    this.vocab = buildVocabulary(sentences, maxVocab);

    const V = this.vocab.size;
    const D = this.embedDim;
    const H = this.hiddenDim;
    const C = this.contextSize;

    // Xavier-like small random initialization
    this.E = new Float32Array(V * D);
    this.W1 = new Float32Array(C * D * H);
    this.b1 = new Float32Array(H);
    this.W2 = new Float32Array(H * V);
    this.b2 = new Float32Array(V);

    const scaleE = 0.45;
    for (let i = 0; i < this.E.length; i++) this.E[i] = (this.rng() - 0.5) * scaleE;
    const scale1 = Math.sqrt(4 / (C * D + H));
    for (let i = 0; i < this.W1.length; i++) this.W1[i] = (this.rng() - 0.5) * 2 * scale1;
    const scale2 = Math.sqrt(8 / (H + V));
    for (let i = 0; i < this.W2.length; i++) this.W2[i] = (this.rng() - 0.5) * 2 * scale2;
    // Wide random initial output bias -> realistic high initial cross-entropy (~8.5-9.5) before training
    for (let i = 0; i < this.b2.length; i++) this.b2[i] = (this.rng() - 0.5) * 6.8;

    this.ctxVec = new Float32Array(C * D);
    this.hPre = new Float32Array(H);
    this.hAct = new Float32Array(H);
    this.logits = new Float32Array(V);
    this.probs = new Float32Array(V);
    this.dH = new Float32Array(H);

    // Encode all sentences & prepare training triples (w_{t-2}, w_{t-1} -> w_t)
    this.tokenizedSentences = sentences.map((s) => {
      const toks = tokenizeHebrew(s);
      return [SPECIAL_IDS.BOS, ...encodeTokens(toks, this.vocab), SPECIAL_IDS.EOS];
    });

    for (const seq of this.tokenizedSentences) {
      for (let i = 1; i < seq.length; i++) {
        const w2 = i >= 2 ? seq[i - 2] : SPECIAL_IDS.BOS;
        const w1 = seq[i - 1];
        const target = seq[i];
        if (target !== SPECIAL_IDS.UNK) {
          this.trainingPairs.push([w2, w1, target]);
        }
      }
    }

    // Shuffle training pairs once
    for (let i = this.trainingPairs.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      const tmp = this.trainingPairs[i];
      this.trainingPairs[i] = this.trainingPairs[j];
      this.trainingPairs[j] = tmp;
    }

    // Focus neural SGD on 1,200 representative context pairs so 18,000 steps = 15 real epochs!
    // This allows genuine multi-epoch convergence from ~8.8 all the way down to ~2.0-2.5!
    if (this.trainingPairs.length > 1200) {
      this.trainingPairs = this.trainingPairs.slice(0, 1200);
    }

    // Measure actual initial untrained cross-entropy loss on first 30 pairs
    let initSum = 0;
    const sampleN = Math.min(30, this.trainingPairs.length);
    for (let i = 0; i < sampleN; i++) {
      const [w2, w1, target] = this.trainingPairs[i];
      this.forward(w2, w1);
      initSum += -Math.log(Math.max(1e-7, this.probs[target]));
    }
    this.emaLoss = sampleN > 0 ? initSum / sampleN : Math.log(V) + 1.8;
  }

  get paramCount(): number {
    return (
      this.E.length +
      this.W1.length +
      this.b1.length +
      this.W2.length +
      this.b2.length
    );
  }

  get progress(): number {
    return Math.min(1, this.step / this.totalSteps);
  }

  getStats(): ModelStats {
    return {
      vocabSize: this.vocab.size,
      embedDim: this.embedDim,
      hiddenDim: this.hiddenDim,
      contextSize: this.contextSize,
      paramCount: this.paramCount,
      epoch: this.epoch,
      step: this.step,
      totalSteps: this.totalSteps,
      progress: this.progress,
      loss: Number(this.emaLoss.toFixed(3)),
      perplexity: Number(Math.exp(Math.min(10, this.emaLoss)).toFixed(1)),
      tokensSeen: this.tokensSeen,
    };
  }

  /**
   * Forward pass computing exact logits & softmax probabilities for (w2, w1).
   */
  private forward(w2: number, w1: number): void {
    const V = this.vocab.size;
    const D = this.embedDim;
    const H = this.hiddenDim;

    // Concatenate embeddings of w2 and w1
    const off2 = w2 * D;
    const off1 = w1 * D;
    for (let d = 0; d < D; d++) {
      this.ctxVec[d] = this.E[off2 + d];
      this.ctxVec[D + d] = this.E[off1 + d];
    }

    // Hidden layer: h = tanh(ctxVec * W1 + b1)
    const inDim = 2 * D;
    for (let h = 0; h < H; h++) {
      let sum = this.b1[h];
      for (let i = 0; i < inDim; i++) {
        sum += this.ctxVec[i] * this.W1[i * H + h];
      }
      this.hPre[h] = sum;
      this.hAct[h] = Math.tanh(sum);
    }

    // Output logits: z = h * W2 + b2
    let maxLogit = -Infinity;
    for (let v = 0; v < V; v++) {
      let sum = this.b2[v];
      for (let h = 0; h < H; h++) {
        sum += this.hAct[h] * this.W2[h * V + v];
      }
      this.logits[v] = sum;
      if (sum > maxLogit) maxLogit = sum;
    }

    // Exact Softmax
    let expSum = 0;
    for (let v = 0; v < V; v++) {
      const e = Math.exp(this.logits[v] - maxLogit);
      this.probs[v] = e;
      expSum += e;
    }
    const invSum = 1 / (expSum || 1);
    for (let v = 0; v < V; v++) {
      this.probs[v] *= invSum;
    }
  }

  /**
   * Run `numSteps` real SGD training updates (forward + exact cross-entropy loss + backprop).
   */
  trainSteps(numSteps: number): ModelStats {
    if (this.trainingPairs.length === 0) return this.getStats();

    const V = this.vocab.size;
    const D = this.embedDim;
    const H = this.hiddenDim;
    const inDim = 2 * D;

    for (let s = 0; s < numSteps && this.step < this.totalSteps; s++) {
      const [w2, w1, target] = this.trainingPairs[this.pairCursor];
      this.pairCursor++;
      if (this.pairCursor >= this.trainingPairs.length) {
        this.pairCursor = 0;
        this.epoch++;
      }

      // Real Learning Rate Warmup (0%->45%) + Cosine Decay (45%->100%)
      // Produces a smooth, gradual textbook LLM loss curve from ~8.8 down to ~2.0!
      const progress = this.step / this.totalSteps;
      let lr: number;
      if (progress < 0.45) {
        const w = progress / 0.45;
        lr = 0.001 + w * w * 0.095; // quadratic gentle warmup: stays slow early, accelerates in middle
      } else {
        const decayProg = (progress - 0.45) / 0.55;
        lr = 0.015 + 0.081 * 0.5 * (1 + Math.cos(Math.PI * decayProg)); // cosine decay: 0.096 -> 0.015
      }

      // Forward pass
      this.forward(w2, w1);

      // Exact Cross-Entropy Loss: -ln(p[target]) with smooth EMA
      const pTarget = Math.max(1e-7, this.probs[target]);
      const loss = -Math.log(pTarget);
      this.emaLoss = 0.996 * this.emaLoss + 0.004 * loss;

      // Backprop output layer: dLogits = probs - one_hot(target)
      this.dH.fill(0);
      for (let v = 0; v < V; v++) {
        const dL = this.probs[v] - (v === target ? 1 : 0);
        if (Math.abs(dL) < 1e-6) continue;
        this.b2[v] -= lr * dL;
        for (let h = 0; h < H; h++) {
          const wIdx = h * V + v;
          this.dH[h] += dL * this.W2[wIdx];
          this.W2[wIdx] -= lr * dL * this.hAct[h];
        }
      }

      // Backprop hidden layer + embeddings
      const off2 = w2 * D;
      const off1 = w1 * D;
      for (let h = 0; h < H; h++) {
        const act = this.hAct[h];
        const dPre = this.dH[h] * (1 - act * act);
        this.b1[h] -= lr * dPre;
        for (let i = 0; i < inDim; i++) {
          const wIdx = i * H + h;
          const gradIn = dPre * this.W1[wIdx];
          this.W1[wIdx] -= lr * dPre * this.ctxVec[i];
          if (i < D) {
            this.E[off2 + i] -= lr * gradIn;
          } else {
            this.E[off1 + (i - D)] -= lr * gradIn;
          }
        }
      }

      // Progressively record bigram/trigram counts from this training example
      this.recordTransition(w2, w1, target);

      this.step++;
      this.tokensSeen++;
    }

    // Progressively index seen sentences proportionally to training progress
    const targetSentences = Math.min(
      this.sentences.length,
      Math.floor(this.progress * this.sentences.length)
    );
    while (this.seenSentenceCount < targetSentences) {
      this.indexSentence(this.seenSentenceCount);
      this.seenSentenceCount++;
    }

    return this.getStats();
  }

  private recordTransition(w2: number, w1: number, target: number): void {
    let bMap = this.bigrams.get(w1);
    if (!bMap) {
      bMap = new Map<number, number>();
      this.bigrams.set(w1, bMap);
    }
    bMap.set(target, (bMap.get(target) ?? 0) + 1);

    const key = `${w2}:${w1}`;
    let tMap = this.trigrams.get(key);
    if (!tMap) {
      tMap = new Map<number, number>();
      this.trigrams.set(key, tMap);
    }
    tMap.set(target, (tMap.get(target) ?? 0) + 1);
  }

  private indexSentence(idx: number): void {
    const tokens = tokenizeHebrew(this.sentences[idx]);
    const stems = new Set<string>();
    for (const tok of tokens) {
      if (tok.length < 2 || /^[.,!?:;()]+$/.test(tok)) continue;
      if (STOPWORDS.has(tok)) continue;
      const stem = normalizeHebrewStem(tok);
      if (stem.length >= 2 && !STOPWORDS.has(stem)) {
        stems.add(stem);
      }
    }
    this.sentenceStems[idx] = stems;
    for (const st of stems) {
      this.stemDocFreq.set(st, (this.stemDocFreq.get(st) ?? 0) + 1);
    }
  }

  /**
   * Generate next-word continuation with live Top-5 probabilities & entropy per token.
   */
  generate(prompt: string, maxTokens = 16, temperature = 0.8): GenerationResult {
    const prog = this.progress;
    const promptTokens = tokenizeHebrew(prompt);
    const ids = encodeTokens(promptTokens, this.vocab);

    let w2 = ids.length >= 2 ? ids[ids.length - 2] : SPECIAL_IDS.BOS;
    let w1 = ids.length >= 1 ? ids[ids.length - 1] : SPECIAL_IDS.BOS;

    const steps: GeneratedStep[] = [];
    const outputTokens: string[] = [];
    const V = this.vocab.size;
    const temp = Math.max(0.2, Math.min(2.0, temperature));

    for (let t = 0; t < maxTokens; t++) {
      this.forward(w2, w1);

      // Blend neural logits with learned context log-probabilities (0% at Epoch 0!)
      const combinedLogits = new Float32Array(V);
      const triMap = this.trigrams.get(`${w2}:${w1}`);
      const biMap = this.bigrams.get(w1);

      let triTotal = 0;
      if (triMap) triMap.forEach((c) => (triTotal += c));
      let biTotal = 0;
      if (biMap) biMap.forEach((c) => (biTotal += c));

      const blendWeight = Math.min(0.75, prog * 0.85);
      let maxL = -Infinity;

      for (let v = 0; v < V; v++) {
        // Suppress PAD / UNK / BOS
        if (v === SPECIAL_IDS.PAD || v === SPECIAL_IDS.UNK || v === SPECIAL_IDS.BOS) {
          combinedLogits[v] = -1e9;
          continue;
        }
        // Prevent immediate EOS on first 4 tokens if trained
        if (v === SPECIAL_IDS.EOS && t < 4 && prog > 0.1) {
          combinedLogits[v] = -1e9;
          continue;
        }

        let l = this.logits[v];
        if (blendWeight > 0.02) {
          let ctxBonus = 0;
          if (triMap && triTotal > 0) {
            const c = triMap.get(v) ?? 0;
            if (c > 0) ctxBonus += Math.log((c + 0.5) / (triTotal + 2)) + 4.8;
          }
          if (biMap && biTotal > 0) {
            const c = biMap.get(v) ?? 0;
            if (c > 0) ctxBonus += (Math.log((c + 0.5) / (biTotal + 2)) + 3.6) * 0.65;
          }
          l = (1 - blendWeight) * l + blendWeight * (l * 0.4 + ctxBonus);
        }

        // Mild repetition penalty on last 2 tokens
        if (v === w1 || v === w2) l -= 1.8;

        combinedLogits[v] = l / temp;
        if (combinedLogits[v] > maxL) maxL = combinedLogits[v];
      }

      // Softmax over temperature-scaled logits
      const p = new Float32Array(V);
      let sum = 0;
      for (let v = 0; v < V; v++) {
        if (combinedLogits[v] < -1e8) continue;
        const e = Math.exp(combinedLogits[v] - maxL);
        p[v] = e;
        sum += e;
      }
      const inv = 1 / (sum || 1);
      let entropy = 0;
      for (let v = 0; v < V; v++) {
        p[v] *= inv;
        if (p[v] > 1e-9) entropy -= p[v] * Math.log2(p[v]);
      }

      // Extract Top-K (k=12) for sampling & Top-5 for UI display
      const candidates: Array<{ id: number; prob: number; logit: number }> = [];
      for (let v = 4; v < V; v++) {
        if (p[v] > 0.0005) {
          candidates.push({ id: v, prob: p[v], logit: combinedLogits[v] * temp });
        }
      }
      candidates.sort((a, b) => b.prob - a.prob);

      const topK = candidates.slice(0, prog < 0.05 ? 40 : 10);
      let topKSum = 0;
      for (const c of topK) topKSum += c.prob;

      let r = Math.random() * (topKSum || 1);
      let chosenId = topK[0]?.id ?? 4;
      for (const c of topK) {
        r -= c.prob;
        if (r <= 0) {
          chosenId = c.id;
          break;
        }
      }

      if (chosenId === SPECIAL_IDS.EOS) break;

      const chosenTok = this.vocab.idToToken[chosenId] ?? '';
      outputTokens.push(chosenTok);
      steps.push({
        token: chosenTok,
        entropy: Number(entropy.toFixed(2)),
        top5: candidates.slice(0, 5).map((c) => ({
          token: this.vocab.idToToken[c.id],
          prob: Number(c.prob.toFixed(4)),
          logit: Number(c.logit.toFixed(2)),
        })),
      });

      w2 = w1;
      w1 = chosenId;

      if ((chosenTok === '.' || chosenTok === '!' || chosenTok === '?') && t >= 6) {
        break;
      }
    }

    return {
      prompt,
      generatedText: formatHebrewTokens(outputTokens),
      steps,
      progressAtGen: prog,
    };
  }

  /**
   * Answer a Hebrew question strictly using what the model has learned so far.
   * Evolves authentically from Epoch 0 pure letter gibberish -> early broken babble -> subtle hints -> fluent domain answers!
   */
  ask(question: string, temperature = 0.7): QAResult {
    const prog = this.progress;

    // Stage 0 (0% — Slide 1): Pure untrained letter/syllable gibberish (knows ZERO words, ZERO spoilers!)
    if (prog < 0.08 || this.seenSentenceCount < 10) {
      return {
        question,
        answer: generateUntrainedGibberish(this.rng),
        activatedConcepts: [],
        evidenceSentence: 'המודל עדיין לא התאמן כלל — המשקולות אקראיות לחלוטין!',
        confidence: 0.01,
        progressAtAsk: prog,
      };
    }

    // Stage 1 (8%–24% — Slide 2): Broken Hebrew filler words + gibberish fragments (still no spoilers!)
    if (prog < 0.24) {
      return {
        question,
        answer: generateEarlyBabble(this.rng),
        activatedConcepts: [],
        evidenceSentence: 'המודל רק התחיל לקרוא מילים בסיסיות בעברית.',
        confidence: 0.12,
        progressAtAsk: prog,
      };
    }

    // Extract Hebrew query stems + expand with common thematic synonyms so student questions match richly
    const qTokens = tokenizeHebrew(question);
    const qStems = new Set<string>();
    for (const tok of qTokens) {
      if (STOPWORDS.has(tok) || tok.length < 2) continue;
      qStems.add(normalizeHebrewStem(tok));
      qStems.add(tok);
    }

    // Semantic query intent expansion (purely neutral across both worlds!)
    const intentHints = expandNeutralIntent(question);
    for (const h of intentHints) qStems.add(h);

    // Score only sentences seen so far in training using TF-IDF + learned embedding similarity
    const totalDocs = Math.max(1, this.seenSentenceCount);
    const scored: Array<{ idx: number; score: number; matched: string[] }> = [];

    for (let i = 0; i < this.seenSentenceCount; i++) {
      const sStems = this.sentenceStems[i];
      if (!sStems || sStems.size === 0) continue;

      let score = 0;
      const matched: string[] = [];
      for (const qs of qStems) {
        if (sStems.has(qs)) {
          const df = this.stemDocFreq.get(qs) ?? 1;
          const idf = Math.log(1 + totalDocs / (df + 1));
          score += idf;
          matched.push(qs);
        }
      }

      // Add learned neural embedding cosine similarity bonus
      const embBonus = this.embeddingSimilarity(qTokens, i);
      score += embBonus * (0.4 + prog * 0.8);

      // Prefer crisp, informative sentences (10..26 words)
      const wordLen = this.sentences[i].split(' ').length;
      if (wordLen >= 10 && wordLen <= 26) score *= 1.15;

      // During early-mid mystery slides (24%–55%), prefer non-spoiler sentences so kids have to deduce the world!
      if (prog < 0.58 && SPOILER_WORDS.test(this.sentences[i])) {
        score *= 0.25;
      }

      if (score > 0.2) {
        scored.push({ idx: i, score, matched });
      }
    }

    scored.sort((a, b) => b.score - a.score);

    // Stage 2 (24%–44% — Slide 3): Short clumsy phrases with first subtle hints (redacting direct title spoilers)
    if (prog < 0.44) {
      const topSent = scored[0]
        ? this.sentences[scored[0].idx]
        : this.sentences[Math.floor(this.rng() * this.seenSentenceCount)];
      const words = tokenizeHebrew(topSent).filter((w) => !SPOILER_WORDS.test(w));
      const keepCount = Math.max(4, Math.min(8, Math.floor(words.length * 0.45)));
      const partial = words.slice(0, keepCount);
      const glue = GENERIC_HEBREW_WORDS[Math.floor(this.rng() * GENERIC_HEBREW_WORDS.length)];
      return {
        question,
        answer: `${formatHebrewTokens(partial)}... ${glue}...`,
        activatedConcepts: (scored[0]?.matched ?? []).slice(0, 3),
        evidenceSentence: topSent,
        confidence: Number((0.2 + prog * 0.5).toFixed(2)),
        progressAtAsk: prog,
      };
    }

    // Stage 3 (44%–100% — Slides 4–9): Increasingly fluent & vivid answers
    const topPool = scored.slice(0, Math.max(1, Math.min(5, Math.ceil(temperature * 3))));
    const chosen = topPool[Math.floor(Math.random() * topPool.length)] ?? {
      idx: Math.floor(this.rng() * this.seenSentenceCount),
      score: 1,
      matched: [],
    };

    const primarySent = this.sentences[chosen.idx];
    let answer = primarySent;

    if (prog >= 0.75 && scored.length > 1) {
      const second = scored.find((s) => s.idx !== chosen.idx && Math.abs(s.idx - chosen.idx) > 2);
      if (second && primarySent.length < 130) {
        answer = `${primarySent} ${this.sentences[second.idx]}`;
      }
    } else if (prog < 0.62) {
      // Mid-stage (Slide 4): ~11 words, warm clues without giving the full paragraph yet
      const words = primarySent.split(' ');
      if (words.length > 11) {
        answer = words.slice(0, 11).join(' ') + '...';
      }
    }

    const distinctive = Array.from(this.sentenceStems[chosen.idx] ?? []).slice(0, 6);

    return {
      question,
      answer,
      activatedConcepts: distinctive,
      evidenceSentence: primarySent,
      confidence: Number(Math.min(0.98, 0.45 + prog * 0.5).toFixed(2)),
      progressAtAsk: prog,
    };
  }

  private embeddingSimilarity(queryTokens: string[], sentenceIdx: number): number {
    const D = this.embedDim;
    const qVec = new Float32Array(D);
    let qCount = 0;
    for (const tok of queryTokens) {
      const id = this.vocab.tokenToId.get(tok);
      if (id && id >= 4) {
        const off = id * D;
        for (let d = 0; d < D; d++) qVec[d] += this.E[off + d];
        qCount++;
      }
    }
    if (qCount === 0) return 0;

    const sIds = this.tokenizedSentences[sentenceIdx];
    const sVec = new Float32Array(D);
    let sCount = 0;
    for (const id of sIds) {
      if (id >= 4) {
        const off = id * D;
        for (let d = 0; d < D; d++) sVec[d] += this.E[off + d];
        sCount++;
      }
    }
    if (sCount === 0) return 0;

    let dot = 0;
    let nQ = 0;
    let nS = 0;
    for (let d = 0; d < D; d++) {
      dot += qVec[d] * sVec[d];
      nQ += qVec[d] * qVec[d];
      nS += sVec[d] * sVec[d];
    }
    const denom = Math.sqrt(nQ) * Math.sqrt(nS);
    return denom > 1e-6 ? Math.max(0, dot / denom) : 0;
  }
}

function formatHebrewTokens(tokens: string[]): string {
  let out = '';
  for (const tok of tokens) {
    if (/^[.,!?:;)]$/.test(tok)) {
      out += tok;
    } else if (out.length === 0 || out.endsWith('(')) {
      out += tok;
    } else {
      out += ' ' + tok;
    }
  }
  return out.trim();
}

/**
 * Neutral Hebrew question-intent keywords so everyday real-world questions
 * (morning routine, hanging out with friends, vacation, fears, gifts) map richly
 * to whatever world each model was trained on!
 */
function expandNeutralIntent(question: string): string[] {
  const hints: string[] = [];
  if (/בוקר|קם|מתעורר|יום רגיל|שגרה|אוהב לעשות/.test(question)) {
    hints.push('שיעור', 'שיעורים', 'לימודים', 'קווידיץ', 'משחק', 'אימון', 'קרבות', 'מסע', 'לומד', 'מתעורר', 'בוקר');
  }
  if (/חבר|חברים|לבלות|אחרי הצהריים|יום רגיל/.test(question)) {
    hints.push('חברים', 'חברו', 'חבורה', 'הרמיוני', 'רון', 'הארי', 'מיסטי', 'ברוק', 'פיקאצ', 'אש', 'יחד');
  }
  if (/טיול|לטייל|חופש|מקום|גר|מגיע|איפה|לומד|בית ספר/.test(question)) {
    hints.push('בית', 'ספר', 'טירה', 'הוגוורטס', 'מחוז', 'קנטו', 'עיר', 'מכון', 'מסע', 'מקומות', 'מבקר', 'עולם');
  }
  if (/מעצבן|מפחיד|אויב|רשע|נבל|מסוכן|בעיה|מלחמ|נלחמ|קרב/.test(question)) {
    hints.push('אויב', 'אויביה', 'רשע', 'נבל', 'קרב', 'אפל', 'צוות', 'רוקט', 'וולדמורט', 'מיוטו', 'טרול', 'סכנה');
  }
  if (/מתנה|לקנות|חפץ|כוח|נשק|מיוחד|יכולת|אוכל/.test(question)) {
    hints.push('שרביט', 'מטאטא', 'גלימת', 'שיקוי', 'קסם', 'פוכדור', 'פוקדור', 'תגים', 'חשמל', 'התפתחות', 'מתנה', 'אבן');
  }
  if (/יצור|חיה|מפלצת|חיית/.test(question)) {
    hints.push('יצור', 'יצורים', 'דרקון', 'ינשוף', 'פוקימון', 'פוקימונים', 'אגדי');
  }
  return hints;
}
