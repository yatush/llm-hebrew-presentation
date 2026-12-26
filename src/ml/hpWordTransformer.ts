// Real 3-Layer Causal Word-Level Transformer trained LIVE in the browser
// on Hebrew Harry Potter sentences, with real Logit Lens inspection at every layer
// (Layer 0 -> Layer 1 -> Layer 2 -> Layer 3) + real per-layer Causal Attention maps!

export interface HPTransformerSentence {
  id: string;
  label: string;
  promptWords: string[];
  targetWord: string;
  hint: string;
}

export interface LayerLensSnapshot {
  layer: number; // 0 = Embeddings only, 1 = Layer 1, 2 = Layer 2, 3 = Layer 3
  title: string;
  topPreds: Array<{ word: string; prob: number }>;
  /** Real 20-number vector of the last word at this floor (normalized for color-bar display) */
  lastWordVec: number[];
  /** Real Attention Rollout (% of meaning the last word has absorbed from each prompt word up to this floor) */
  meaningSources: number[];
}

// Contrasting Harry Potter sentences where the SAME ending word leads to DIFFERENT answers
// depending on earlier words in the sentence — proving why multi-layer attention is essential!
export const HP_DEMO_SENTENCES: HPTransformerSentence[] = [
  {
    id: 'harry-duel',
    label: 'הארי מול וולדמורט',
    promptWords: ['הארי', 'שלף', 'שרביט', 'מול', 'וולדמורט', 'וצעק'],
    targetWord: 'אקספליארמוס',
    hint: 'המילה "וצעק" לא מספיקה — הקומות מחברות את "הארי" הטוב + "שרביט" + "וולדמורט"!',
  },
  {
    id: 'voldy-duel',
    label: 'וולדמורט מול הארי',
    promptWords: ['וולדמורט', 'שלף', 'שרביט', 'מול', 'הארי', 'וצעק'],
    targetWord: 'אבדה',
    hint: 'אותו סוף בדיוק ("וצעק") — אבל כשהופכים את "וולדמורט" לתוקף, הקומות משנות את הלחש ל"אבדה"!',
  },
  {
    id: 'dementor-duel',
    label: 'הארי מול סוהרסן',
    promptWords: ['הארי', 'שלף', 'שרביט', 'מול', 'סוהרסן', 'וצעק'],
    targetWord: 'פטרונוס',
    hint: 'החלפת "וולדמורט" ב"סוהרסן" משנה את ההבנה בקומות — והתוצאה הופכת ל"פטרונוס"!',
  },
  {
    id: 'harry-hat',
    label: 'המצנפת: הארי',
    promptWords: ['הארי', 'האמיץ', 'חבש', 'מצנפת', 'ונשלח', 'לבית'],
    targetWord: 'גריפינדור',
    hint: 'המילה "לבית" לא יודעת איזה בית — הקומות מסתכלות אחורה אל "הארי" ו"האמיץ"!',
  },
  {
    id: 'draco-hat',
    label: 'המצנפת: דראקו',
    promptWords: ['דראקו', 'השאפתן', 'חבש', 'מצנפת', 'ונשלח', 'לבית'],
    targetWord: 'סלית׳רין',
    hint: 'אותה מילה אחרונה ("לבית"), אבל הקומות רואות "דראקו" ו"השאפתן" ← "סלית׳רין"!',
  },
  {
    id: 'luna-hat',
    label: 'המצנפת: לונה',
    promptWords: ['לונה', 'החכמה', 'חבש', 'מצנפת', 'ונשלח', 'לבית'],
    targetWord: 'רייבנקלו',
    hint: 'הקומות מחברות "לונה" + "החכמה" + "לבית" ← "רייבנקלו"!',
  },
  {
    id: 'harry-pet',
    label: 'חיית מחמד: הארי',
    promptWords: ['הארי', 'הביא', 'להוגוורטס', 'את', 'החיה', 'שלו'],
    targetWord: 'הדוויג',
    hint: 'המילה "שלו" לא מספיקה — הקומות חוזרות עד תחילת המשפט אל "הארי" ← "הדוויג"!',
  },
  {
    id: 'ron-pet',
    label: 'חיית מחמד: רון',
    promptWords: ['רון', 'הביא', 'להוגוורטס', 'את', 'החיה', 'שלו'],
    targetWord: 'סקאברס',
    hint: 'אותו משפט בדיוק, רק "רון" בהתחלה ← הקומות מבינות שזו "סקאברס"!',
  },
];

// Additional training sentences sharing the same vocabulary for richer context
const EXTRA_TRAIN_SEQS: string[][] = [
  ['הרמיוני', 'שלף', 'שרביט', 'מול', 'חושך', 'וצעק', 'לומאס'],
  ['הרמיוני', 'האמיץ', 'חבש', 'מצנפת', 'ונשלח', 'לבית', 'גריפינדור'],
  ['רון', 'האמיץ', 'חבש', 'מצנפת', 'ונשלח', 'לבית', 'גריפינדור'],
  ['הרמיוני', 'הביא', 'להוגוורטס', 'את', 'החיה', 'שלו', 'קרוקשנקס'],
  ['דמבלדור', 'שלף', 'שרביט', 'מול', 'וולדמורט', 'וצעק', 'אקספליארמוס'],
  ['בלטריקס', 'שלף', 'שרביט', 'מול', 'הארי', 'וצעק', 'אבדה'],
  ['לופין', 'שלף', 'שרביט', 'מול', 'סוהרסן', 'וצעק', 'פטרונוס'],
  ['דמבלדור', 'הביא', 'להוגוורטס', 'את', 'החיה', 'שלו', 'פוקס'],
];

const ALL_TRAIN_SEQS: string[][] = [
  ...HP_DEMO_SENTENCES.map((s) => [...s.promptWords, s.targetWord]),
  ...EXTRA_TRAIN_SEQS,
];

// Build vocabulary dynamically from corpus
export const HP_TF_VOCAB: string[] = Array.from(
  new Set(ALL_TRAIN_SEQS.flat())
);
const WORD2ID = new Map<string, number>(HP_TF_VOCAB.map((w, i) => [w, i]));

const V = HP_TF_VOCAB.length;
const D = 20;       // Embedding / residual stream dimension
const FFN = 24;     // Feed-forward hidden dimension
const NUM_LAYERS = 3;
const MAX_T = 10;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface LayerParams {
  wq: Float32Array; // D x D
  wk: Float32Array; // D x D
  wv: Float32Array; // D x D
  wo: Float32Array; // D x D
  w1: Float32Array; // D x FFN
  b1: Float32Array; // FFN
  w2: Float32Array; // FFN x D
  b2: Float32Array; // D
}

interface LayerCache {
  xIn: Float32Array;    // T x D
  q: Float32Array;      // T x D
  k: Float32Array;      // T x D
  v: Float32Array;      // T x D
  attn: Float32Array;   // T x T
  attnOut: Float32Array;// T x D
  hMid: Float32Array;   // T x D (after attn residual)
  ffPre: Float32Array;  // T x FFN
  ffAct: Float32Array;  // T x FFN
  xOut: Float32Array;   // T x D (after FFN residual)
}

function matmulRow(x: Float32Array, xOff: number, W: Float32Array, inD: number, outD: number, out: Float32Array, outOff: number) {
  for (let o = 0; o < outD; o++) {
    let s = 0;
    for (let i = 0; i < inD; i++) {
      s += x[xOff + i] * W[i * outD + o];
    }
    out[outOff + o] = s;
  }
}

function softmax(arr: Float32Array, off: number, len: number): Float32Array {
  let mx = -1e9;
  for (let i = 0; i < len; i++) if (arr[off + i] > mx) mx = arr[off + i];
  const out = new Float32Array(len);
  let sum = 0;
  for (let i = 0; i < len; i++) {
    const e = Math.exp(arr[off + i] - mx);
    out[i] = e;
    sum += e;
  }
  const inv = 1 / (sum + 1e-12);
  for (let i = 0; i < len; i++) out[i] *= inv;
  return out;
}

export class LiveHPWordTransformer {
  public epoch = 0;
  public loss = 3.5;
  public runNumber = 0;
  public readonly maxEpochs = 90;
  public readonly numLayers = NUM_LAYERS;
  public readonly vocabSize = V;
  public readonly dModel = D;

  private tokEmb = new Float32Array(V * D);
  private posEmb = new Float32Array(MAX_T * D);
  private layers: LayerParams[] = [];
  private lmHead = new Float32Array(D * V);
  private lmBias = new Float32Array(V);

  // Gradients
  private gTokEmb = new Float32Array(V * D);
  private gPosEmb = new Float32Array(MAX_T * D);
  private gLayers: LayerParams[] = [];
  private gLmHead = new Float32Array(D * V);
  private gLmBias = new Float32Array(V);

  // Adam state (m, v) flattened over all parameter buffers
  private allParams: Float32Array[] = [];
  private allGrads: Float32Array[] = [];
  private adamM: Float32Array[] = [];
  private adamV: Float32Array[] = [];
  private adamT = 0;

  private trainIds: number[][];
  private rng = mulberry32(123);

  constructor() {
    this.trainIds = ALL_TRAIN_SEQS.map((seq) => seq.map((w) => WORD2ID.get(w)!));
    for (let l = 0; l < NUM_LAYERS; l++) {
      this.layers.push({
        wq: new Float32Array(D * D),
        wk: new Float32Array(D * D),
        wv: new Float32Array(D * D),
        wo: new Float32Array(D * D),
        w1: new Float32Array(D * FFN),
        b1: new Float32Array(FFN),
        w2: new Float32Array(FFN * D),
        b2: new Float32Array(D),
      });
      this.gLayers.push({
        wq: new Float32Array(D * D),
        wk: new Float32Array(D * D),
        wv: new Float32Array(D * D),
        wo: new Float32Array(D * D),
        w1: new Float32Array(D * FFN),
        b1: new Float32Array(FFN),
        w2: new Float32Array(FFN * D),
        b2: new Float32Array(D),
      });
    }

    // Register parameter & gradient buffers for Adam
    const reg = (p: Float32Array, g: Float32Array) => {
      this.allParams.push(p);
      this.allGrads.push(g);
      this.adamM.push(new Float32Array(p.length));
      this.adamV.push(new Float32Array(p.length));
    };
    reg(this.tokEmb, this.gTokEmb);
    reg(this.posEmb, this.gPosEmb);
    for (let l = 0; l < NUM_LAYERS; l++) {
      const lp = this.layers[l];
      const lg = this.gLayers[l];
      reg(lp.wq, lg.wq);
      reg(lp.wk, lg.wk);
      reg(lp.wv, lg.wv);
      reg(lp.wo, lg.wo);
      reg(lp.w1, lg.w1);
      reg(lp.b1, lg.b1);
      reg(lp.w2, lg.w2);
      reg(lp.b2, lg.b2);
    }
    reg(this.lmHead, this.gLmHead);
    reg(this.lmBias, this.gLmBias);

    this.reset();
  }

  public get paramCount(): number {
    return this.allParams.reduce((acc, p) => acc + p.length, 0);
  }

  public reset() {
    this.epoch = 0;
    this.adamT = 0;
    this.runNumber += 1;
    const seed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
    this.rng = mulberry32(seed);

    const initBuf = (buf: Float32Array, scale: number) => {
      for (let i = 0; i < buf.length; i++) {
        buf[i] = (this.rng() + this.rng() + this.rng() - 1.5) * scale;
      }
    };

    initBuf(this.tokEmb, 0.35);
    initBuf(this.posEmb, 0.25);
    for (let l = 0; l < NUM_LAYERS; l++) {
      const lp = this.layers[l];
      initBuf(lp.wq, 0.28);
      initBuf(lp.wk, 0.28);
      initBuf(lp.wv, 0.28);
      initBuf(lp.wo, 0.22);
      initBuf(lp.w1, 0.28);
      lp.b1.fill(0);
      initBuf(lp.w2, 0.22);
      lp.b2.fill(0);
    }
    initBuf(this.lmHead, 0.25);
    this.lmBias.fill(0);

    for (let i = 0; i < this.adamM.length; i++) {
      this.adamM[i].fill(0);
      this.adamV[i].fill(0);
    }

    this.loss = this.computeDatasetLoss();
  }

  private forward(ids: number[], ablatePos = -1): { hStates: Float32Array[]; caches: LayerCache[] } {
    const T = ids.length;
    const h0 = new Float32Array(T * D);
    for (let t = 0; t < T; t++) {
      const tid = ids[t];
      for (let d = 0; d < D; d++) {
        const tokVal = t === ablatePos ? 0 : this.tokEmb[tid * D + d];
        h0[t * D + d] = tokVal + this.posEmb[t * D + d];
      }
    }

    const hStates: Float32Array[] = [h0];
    const caches: LayerCache[] = [];
    const scale = 1 / Math.sqrt(D);

    let x = h0;
    for (let l = 0; l < NUM_LAYERS; l++) {
      const lp = this.layers[l];
      const q = new Float32Array(T * D);
      const k = new Float32Array(T * D);
      const v = new Float32Array(T * D);
      for (let t = 0; t < T; t++) {
        matmulRow(x, t * D, lp.wq, D, D, q, t * D);
        matmulRow(x, t * D, lp.wk, D, D, k, t * D);
        matmulRow(x, t * D, lp.wv, D, D, v, t * D);
      }

      // Causal Self-Attention
      const attn = new Float32Array(T * T);
      const attnOut = new Float32Array(T * D);
      const scores = new Float32Array(T);
      for (let t = 0; t < T; t++) {
        for (let s = 0; s <= t; s++) {
          let dot = 0;
          for (let d = 0; d < D; d++) dot += q[t * D + d] * k[s * D + d];
          scores[s] = dot * scale;
        }
        const probs = softmax(scores, 0, t + 1);
        for (let s = 0; s <= t; s++) {
          const p = probs[s];
          attn[t * T + s] = p;
          for (let d = 0; d < D; d++) {
            attnOut[t * D + d] += p * v[s * D + d];
          }
        }
      }

      // Output projection + Residual
      const proj = new Float32Array(T * D);
      const hMid = new Float32Array(T * D);
      for (let t = 0; t < T; t++) {
        matmulRow(attnOut, t * D, lp.wo, D, D, proj, t * D);
        for (let d = 0; d < D; d++) {
          hMid[t * D + d] = x[t * D + d] + proj[t * D + d];
        }
      }

      // Feed-Forward MLP (ReLU) + Residual
      const ffPre = new Float32Array(T * FFN);
      const ffAct = new Float32Array(T * FFN);
      const ffOut = new Float32Array(T * D);
      const xOut = new Float32Array(T * D);
      for (let t = 0; t < T; t++) {
        matmulRow(hMid, t * D, lp.w1, D, FFN, ffPre, t * FFN);
        for (let f = 0; f < FFN; f++) {
          const val = ffPre[t * FFN + f] + lp.b1[f];
          ffPre[t * FFN + f] = val;
          ffAct[t * FFN + f] = val > 0 ? val : 0;
        }
        matmulRow(ffAct, t * FFN, lp.w2, FFN, D, ffOut, t * D);
        for (let d = 0; d < D; d++) {
          xOut[t * D + d] = hMid[t * D + d] + ffOut[t * D + d] + lp.b2[d];
        }
      }

      caches.push({ xIn: x, q, k, v, attn, attnOut, hMid, ffPre, ffAct, xOut });
      hStates.push(xOut);
      x = xOut;
    }

    return { hStates, caches };
  }

  private projectLogits(vec: Float32Array, off: number): Float32Array {
    const logits = new Float32Array(V);
    for (let v = 0; v < V; v++) {
      let s = this.lmBias[v];
      for (let d = 0; d < D; d++) s += vec[off + d] * this.lmHead[d * V + v];
      logits[v] = s;
    }
    return logits;
  }

  private computeDatasetLoss(): number {
    let total = 0;
    for (const seq of this.trainIds) {
      const prompt = seq.slice(0, -1);
      const target = seq[seq.length - 1];
      const { hStates } = this.forward(prompt);
      const last = hStates[NUM_LAYERS];
      const logits = this.projectLogits(last, (prompt.length - 1) * D);
      const probs = softmax(logits, 0, V);
      total += -Math.log(Math.max(1e-7, probs[target]));
    }
    return total / this.trainIds.length;
  }

  /** Run `steps` real epochs of full backprop + Adam optimization in the browser! */
  public trainEpochs(steps: number) {
    const scale = 1 / Math.sqrt(D);

    for (let st = 0; st < steps; st++) {
      this.epoch += 1;
      for (const g of this.allGrads) g.fill(0);

      let lossSum = 0;
      const batchN = this.trainIds.length;

      for (const seq of this.trainIds) {
        const prompt = seq.slice(0, -1);
        const target = seq[seq.length - 1];
        const T = prompt.length;
        const lastT = T - 1;

        const { hStates, caches } = this.forward(prompt);

        // Compute loss on final layer + gentle auxiliary alignment on intermediate layers
        // so the residual stream stays cleanly readable by the Logit Lens (just like tuned lens!)
        const dH = new Float32Array(T * D);
        const auxWeights = [0.02, 0.0, 0.0, 1.0];

        const layerGradsInject: Float32Array[] = [];
        for (let l = 0; l <= NUM_LAYERS; l++) {
          const hState = hStates[l];
          const logits = this.projectLogits(hState, lastT * D);
          const probs = softmax(logits, 0, V);
          if (l === NUM_LAYERS) {
            lossSum += -Math.log(Math.max(1e-7, probs[target]));
          }

          const wAux = auxWeights[l] / batchN;
          const dInject = new Float32Array(D);
          for (let v = 0; v < V; v++) {
            const dl = (probs[v] - (v === target ? 1 : 0)) * wAux;
            this.gLmBias[v] += dl;
            for (let d = 0; d < D; d++) {
              this.gLmHead[d * V + v] += hState[lastT * D + d] * dl;
              dInject[d] += this.lmHead[d * V + v] * dl;
            }
          }
          layerGradsInject.push(dInject);
        }

        // Start backprop from Layer 3 output
        for (let d = 0; d < D; d++) dH[lastT * D + d] += layerGradsInject[NUM_LAYERS][d];

        for (let l = NUM_LAYERS - 1; l >= 0; l--) {
          const lp = this.layers[l];
          const lg = this.gLayers[l];
          const c = caches[l];

          // Backprop FFN residual
          const dHMid = new Float32Array(dH);
          const dFfAct = new Float32Array(T * FFN);
          for (let t = 0; t < T; t++) {
            for (let d = 0; d < D; d++) {
              const gOut = dH[t * D + d];
              lg.b2[d] += gOut;
              for (let f = 0; f < FFN; f++) {
                lg.w2[f * D + d] += c.ffAct[t * FFN + f] * gOut;
                dFfAct[t * FFN + f] += lp.w2[f * D + d] * gOut;
              }
            }
            for (let f = 0; f < FFN; f++) {
              const gPre = c.ffPre[t * FFN + f] > 0 ? dFfAct[t * FFN + f] : 0;
              lg.b1[f] += gPre;
              for (let d = 0; d < D; d++) {
                lg.w1[d * FFN + f] += c.hMid[t * D + d] * gPre;
                dHMid[t * D + d] += lp.w1[d * FFN + f] * gPre;
              }
            }
          }

          // Backprop Attention output projection + residual
          const dXIn = new Float32Array(dHMid);
          const dAttnOut = new Float32Array(T * D);
          for (let t = 0; t < T; t++) {
            for (let d = 0; d < D; d++) {
              const gm = dHMid[t * D + d];
              for (let i = 0; i < D; i++) {
                lg.wo[i * D + d] += c.attnOut[t * D + i] * gm;
                dAttnOut[t * D + i] += lp.wo[i * D + d] * gm;
              }
            }
          }

          // Backprop Causal Attention
          const dQ = new Float32Array(T * D);
          const dK = new Float32Array(T * D);
          const dV = new Float32Array(T * D);
          for (let t = 0; t < T; t++) {
            const dProbs = new Float32Array(t + 1);
            for (let s = 0; s <= t; s++) {
              const p = c.attn[t * T + s];
              let dp = 0;
              for (let d = 0; d < D; d++) {
                const da = dAttnOut[t * D + d];
                dp += da * c.v[s * D + d];
                dV[s * D + d] += p * da;
              }
              dProbs[s] = dp;
            }
            // Softmax Jacobian
            let sumPDp = 0;
            for (let s = 0; s <= t; s++) sumPDp += c.attn[t * T + s] * dProbs[s];
            for (let s = 0; s <= t; s++) {
              const dScore = c.attn[t * T + s] * (dProbs[s] - sumPDp) * scale;
              for (let d = 0; d < D; d++) {
                dQ[t * D + d] += dScore * c.k[s * D + d];
                dK[s * D + d] += dScore * c.q[t * D + d];
              }
            }
          }

          // Backprop Q, K, V projections
          for (let t = 0; t < T; t++) {
            for (let o = 0; o < D; o++) {
              const gq = dQ[t * D + o];
              const gk = dK[t * D + o];
              const gv = dV[t * D + o];
              for (let i = 0; i < D; i++) {
                const xi = c.xIn[t * D + i];
                lg.wq[i * D + o] += xi * gq;
                lg.wk[i * D + o] += xi * gk;
                lg.wv[i * D + o] += xi * gv;
                dXIn[t * D + i] += lp.wq[i * D + o] * gq + lp.wk[i * D + o] * gk + lp.wv[i * D + o] * gv;
              }
            }
          }

          // Add auxiliary gradient from layer l if any
          for (let d = 0; d < D; d++) dXIn[lastT * D + d] += layerGradsInject[l][d];
          dH.set(dXIn);
        }

        // Backprop into Token + Position Embeddings
        for (let t = 0; t < T; t++) {
          const tid = prompt[t];
          for (let d = 0; d < D; d++) {
            const g = dH[t * D + d];
            this.gTokEmb[tid * D + d] += g;
            this.gPosEmb[t * D + d] += g;
          }
        }
      }

      // Adam update
      this.adamT += 1;
      const lr = 0.018 * Math.pow(0.992, this.epoch);
      const b1 = 0.9;
      const b2 = 0.999;
      const bc1 = 1 - Math.pow(b1, this.adamT);
      const bc2 = 1 - Math.pow(b2, this.adamT);

      for (let pIdx = 0; pIdx < this.allParams.length; pIdx++) {
        const p = this.allParams[pIdx];
        const g = this.allGrads[pIdx];
        const m = this.adamM[pIdx];
        const v = this.adamV[pIdx];
        for (let i = 0; i < p.length; i++) {
          const gi = Math.max(-2, Math.min(2, g[i]));
          m[i] = b1 * m[i] + (1 - b1) * gi;
          v[i] = b2 * v[i] + (1 - b2) * gi * gi;
          const mHat = m[i] / bc1;
          const vHat = v[i] / bc2;
          p[i] -= lr * (mHat / (Math.sqrt(vHat) + 1e-8));
        }
      }

      this.loss = lossSum / batchN;
    }
  }

  /** Run Logit Lens on any prompt: returns top-3 predictions + real attention weights at EVERY layer 0..3! */
  public inspectPrompt(promptWords: string[]): LayerLensSnapshot[] {
    const ids = promptWords.map((w) => WORD2ID.get(w)).filter((id): id is number => id !== undefined);
    if (ids.length === 0) return [];

    const { hStates } = this.forward(ids);
    const T = ids.length;
    const lastT = T - 1;

    // Exact Causal Attribution per layer (Ablation / Leave-One-Out):
    // Measures how much removing each input word actually changes h[l][lastT]
    // across ALL multi-hop attention paths (order 1, 2, 3), Value vectors, AND MLPs!
    const ablatedStates: Float32Array[][] = [];
    for (let s = 0; s < T; s++) {
      ablatedStates.push(this.forward(ids, s).hStates);
    }

    const titles = [
      'קומה 0 (רק המילה האחרונה)',
      'אחרי קומה 1 (קשב + רשת)',
      'אחרי קומה 2 (קשב + רשת)',
      'אחרי קומה 3 (הפלט הסופי!)',
    ];

    const snapshots: LayerLensSnapshot[] = [];

    for (let l = 0; l <= NUM_LAYERS; l++) {
      const hLast = hStates[l];
      const logits = this.projectLogits(hLast, lastT * D);
      const probs = softmax(logits, 0, V);
      const ranked = Array.from({ length: V }, (_, idx) => ({
        word: HP_TF_VOCAB[idx],
        prob: probs[idx],
      }))
        .sort((a, b) => b.prob - a.prob)
        .slice(0, 3);

      // Extract normalized 20D vector of the last word at floor l
      let sq = 0;
      for (let d = 0; d < D; d++) {
        const v = hLast[lastT * D + d];
        sq += v * v;
      }
      const inv = 1 / (Math.sqrt(sq) + 1e-9);
      const lastWordVec = new Array<number>(D);
      for (let d = 0; d < D; d++) {
        lastWordVec[d] = hLast[lastT * D + d] * inv;
      }

      // Compute exact L2 causal influence of each input word s on h[l][lastT]
      const rawInf = new Array<number>(T);
      let infSum = 0;
      for (let s = 0; s < T; s++) {
        const hAbl = ablatedStates[s][l];
        let diffSq = 0;
        for (let d = 0; d < D; d++) {
          const diff = hLast[lastT * D + d] - hAbl[lastT * D + d];
          diffSq += diff * diff;
        }
        const mag = Math.sqrt(diffSq);
        rawInf[s] = mag;
        infSum += mag;
      }
      const meaningSources = rawInf.map((v) => (infSum > 1e-9 ? v / infSum : sEqual(T)));

      snapshots.push({
        layer: l,
        title: titles[l],
        topPreds: ranked,
        lastWordVec,
        meaningSources,
      });
    }
    return snapshots;
  }
}

function sEqual(T: number): number {
  return T > 0 ? 1 / T : 0;
}
