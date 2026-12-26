// Real in-browser Word Embedding Trainer (Weighted SGD on Shifted-PPMI)
// Trains 118 Hebrew Harry Potter word vectors (18D) LIVE from random initialization!

import {
  HP_ALIASES,
  HP_PPMI_PAIRS,
  HP_TRAIN_META,
  HP_WORDS,
  type HPWordMeta,
} from '../data/harryPotterCorpusData';

export interface ExpressionTerm {
  id: string;
  op: '+' | '-';
  word: string;
}

export interface HPMatch {
  idx: number;
  meta: HPWordMeta;
  sim: number;
  /** Real Euclidean distance between normalized vectors: 0.00 = identical, 1.41 = orthogonal */
  dist: number;
}

export interface HP2DPoint {
  idx: number;
  word: string;
  category: string;
  x: number; // [-1, 1]
  y: number; // [-1, 1]
}

const V = HP_TRAIN_META.vocabSize;
const C = HP_TRAIN_META.contextCount;
const DIM = HP_TRAIN_META.embeddingDim;

const WORD_TO_IDX = new Map<string, number>(HP_WORDS.map((w, i) => [w.word, i]));

export function resolveHPWordIndex(raw: string): number {
  const clean = raw.trim().replace(/['"`]/g, '׳');
  if (!clean) return -1;
  const direct = WORD_TO_IDX.get(clean);
  if (direct !== undefined) return direct;
  const alias = HP_ALIASES[clean];
  if (alias && WORD_TO_IDX.has(alias)) return WORD_TO_IDX.get(alias)!;

  const noG = clean.replace(/׳/g, '');
  const aliasNoG = HP_ALIASES[noG];
  if (aliasNoG && WORD_TO_IDX.has(aliasNoG)) return WORD_TO_IDX.get(aliasNoG)!;

  for (let i = 0; i < HP_WORDS.length; i++) {
    if (HP_WORDS[i].word.replace(/׳/g, '') === noG) return i;
  }
  if (clean.startsWith('ה')) {
    const stripped = WORD_TO_IDX.get(clean.slice(1));
    if (stripped !== undefined) return stripped;
  }
  return -1;
}

// Fast deterministic PRNG (Mulberry32) so classroom runs are smooth & reproducible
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

export class LiveHPWord2Vec {
  public epoch = 0;
  public loss = 1.45;
  public runNumber = 0;
  public readonly maxEpochs = 100;

  private U = new Float32Array(V * DIM);
  private Vc = new Float32Array(C * DIM);
  private Unorm = new Float32Array(V * DIM);
  private pairSet: Set<number>;
  private order: Int32Array;
  private rng = mulberry32(Date.now());

  // Persistent 2D PCA basis vectors so 2D animation glides smoothly without sign flips!
  private basisX = new Float32Array(DIM);
  private basisY = new Float32Array(DIM);

  constructor() {
    this.pairSet = new Set<number>();
    this.order = new Int32Array(HP_PPMI_PAIRS.length);
    for (let i = 0; i < HP_PPMI_PAIRS.length; i++) {
      this.order[i] = i;
      this.pairSet.add(HP_PPMI_PAIRS[i][0] * C + HP_PPMI_PAIRS[i][1]);
    }
    this.reset();
  }

  public reset() {
    this.epoch = 0;
    this.runNumber += 1;
    // Brand-new random seed on every run so the learned axes & vectors are genuinely unique each time!
    const freshSeed = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0;
    this.rng = mulberry32(freshSeed);

    // Gaussian-like random initialization in 18D
    for (let i = 0; i < this.U.length; i++) {
      this.U[i] = (this.rng() + this.rng() + this.rng() - 1.5) * 0.45;
    }
    for (let i = 0; i < this.Vc.length; i++) {
      this.Vc[i] = (this.rng() + this.rng() + this.rng() - 1.5) * 0.45;
    }

    // Initialize fixed orthonormal starting basis for smooth 2D PCA tracking
    this.basisX.fill(0);
    this.basisY.fill(0);
    this.basisX[0] = 1;
    this.basisY[1] = 1;

    this.recomputeNormalized();
    this.loss = this.computeCurrentLoss();
  }

  private computeCurrentLoss(): number {
    let sum = 0;
    const n = HP_PPMI_PAIRS.length;
    for (let k = 0; k < n; k++) {
      const [wi, cj, target] = HP_PPMI_PAIRS[k];
      let pred = 0;
      const uOff = wi * DIM;
      const vOff = cj * DIM;
      for (let d = 0; d < DIM; d++) pred += this.U[uOff + d] * this.Vc[vOff + d];
      const err = pred - target;
      sum += err * err;
    }
    return sum / n;
  }

  private recomputeNormalized() {
    for (let i = 0; i < V; i++) {
      const off = i * DIM;
      let sq = 0;
      for (let d = 0; d < DIM; d++) {
        const val = this.U[off + d];
        sq += val * val;
      }
      const inv = 1 / (Math.sqrt(sq) + 1e-9);
      for (let d = 0; d < DIM; d++) {
        this.Unorm[off + d] = this.U[off + d] * inv;
      }
    }
  }

  /** Run `steps` real epochs of Weighted SGD with negative sampling */
  public trainEpochs(steps: number) {
    const n = HP_PPMI_PAIRS.length;
    const uOld = new Float32Array(DIM);

    for (let s = 0; s < steps; s++) {
      this.epoch += 1;
      const lr = 0.045 * Math.pow(0.985, Math.min(this.epoch, 120));

      // Fisher-Yates shuffle
      for (let i = n - 1; i > 0; i--) {
        const j = Math.floor(this.rng() * (i + 1));
        const tmp = this.order[i];
        this.order[i] = this.order[j];
        this.order[j] = tmp;
      }

      let lossSum = 0;
      for (let k = 0; k < n; k++) {
        const [wi, cj, target] = HP_PPMI_PAIRS[this.order[k]];
        const uOff = wi * DIM;
        const vOff = cj * DIM;

        let pred = 0;
        for (let d = 0; d < DIM; d++) pred += this.U[uOff + d] * this.Vc[vOff + d];
        const err = pred - target;
        lossSum += err * err;

        const g = lr * err;
        const reg = lr * 0.002;
        for (let d = 0; d < DIM; d++) {
          const uVal = this.U[uOff + d];
          const vVal = this.Vc[vOff + d];
          uOld[d] = uVal;
          this.U[uOff + d] = uVal - g * vVal - reg * uVal;
          this.Vc[vOff + d] = vVal - g * uVal - reg * vVal;
        }

        // 1 negative sample
        const nj = Math.floor(this.rng() * C);
        if (!this.pairSet.has(wi * C + nj)) {
          const nvOff = nj * DIM;
          let pNeg = 0;
          for (let d = 0; d < DIM; d++) pNeg += this.U[uOff + d] * this.Vc[nvOff + d];
          const gn = lr * pNeg * 0.5;
          for (let d = 0; d < DIM; d++) {
            const uVal = this.U[uOff + d];
            const vVal = this.Vc[nvOff + d];
            this.U[uOff + d] = uVal - gn * vVal;
            this.Vc[nvOff + d] = vVal - gn * uVal;
          }
        }
      }
      this.loss = lossSum / n;
    }

    this.recomputeNormalized();
    this.updateSmoothPCABasis();
  }

  /** Warm-started 2-vector power iteration so 2D map clusters smoothly without flipping! */
  private updateSmoothPCABasis() {
    // Center mean
    const mean = new Float32Array(DIM);
    for (let i = 0; i < V; i++) {
      const off = i * DIM;
      for (let d = 0; d < DIM; d++) mean[d] += this.Unorm[off + d];
    }
    for (let d = 0; d < DIM; d++) mean[d] /= V;

    const projectCov = (vec: Float32Array) => {
      const out = new Float32Array(DIM);
      for (let i = 0; i < V; i++) {
        const off = i * DIM;
        let dot = 0;
        for (let d = 0; d < DIM; d++) dot += (this.Unorm[off + d] - mean[d]) * vec[d];
        for (let d = 0; d < DIM; d++) out[d] += (this.Unorm[off + d] - mean[d]) * dot;
      }
      return out;
    };

    const normalizeVec = (vec: Float32Array, prev: Float32Array) => {
      let sq = 0;
      let align = 0;
      for (let d = 0; d < DIM; d++) {
        sq += vec[d] * vec[d];
        align += vec[d] * prev[d];
      }
      const inv = (align < 0 ? -1 : 1) / (Math.sqrt(sq) + 1e-9);
      for (let d = 0; d < DIM; d++) vec[d] *= inv;
    };

    // 3 gentle power iterations for basisX
    let bx = new Float32Array(this.basisX);
    for (let it = 0; it < 3; it++) {
      bx = projectCov(bx);
      normalizeVec(bx, this.basisX);
    }
    this.basisX = bx;

    // 3 gentle power iterations for basisY orthogonal to basisX
    let by = new Float32Array(this.basisY);
    for (let it = 0; it < 3; it++) {
      by = projectCov(by);
      let dotXY = 0;
      for (let d = 0; d < DIM; d++) dotXY += by[d] * this.basisX[d];
      for (let d = 0; d < DIM; d++) by[d] -= dotXY * this.basisX[d];
      normalizeVec(by, this.basisY);
    }
    this.basisY = by;
  }

  public get2DPoints(): HP2DPoint[] {
    const mean = new Float32Array(DIM);
    for (let i = 0; i < V; i++) {
      const off = i * DIM;
      for (let d = 0; d < DIM; d++) mean[d] += this.Unorm[off + d];
    }
    for (let d = 0; d < DIM; d++) mean[d] /= V;

    const rawX = new Float32Array(V);
    const rawY = new Float32Array(V);
    let maxX = 1e-6;
    let maxY = 1e-6;
    for (let i = 0; i < V; i++) {
      const off = i * DIM;
      let px = 0;
      let py = 0;
      for (let d = 0; d < DIM; d++) {
        const val = this.Unorm[off + d] - mean[d];
        px += val * this.basisX[d];
        py += val * this.basisY[d];
      }
      rawX[i] = px;
      rawY[i] = py;
      if (Math.abs(px) > maxX) maxX = Math.abs(px);
      if (Math.abs(py) > maxY) maxY = Math.abs(py);
    }

    const pts: HP2DPoint[] = new Array(V);
    for (let i = 0; i < V; i++) {
      pts[i] = {
        idx: i,
        word: HP_WORDS[i].word,
        category: HP_WORDS[i].category,
        x: rawX[i] / maxX,
        y: rawY[i] / maxY,
      };
    }
    return pts;
  }

  public getWordVector(idx: number): number[] {
    if (idx < 0 || idx >= V) return [];
    const off = idx * DIM;
    const out = new Array<number>(DIM);
    for (let d = 0; d < DIM; d++) out[d] = this.Unorm[off + d];
    return out;
  }

  /** Returns the topK nearest neighbor words (with real Euclidean distance) to a given word */
  public getNearestNeighbors(wordIdx: number, topK = 5): HPMatch[] {
    if (wordIdx < 0 || wordIdx >= V) return [];
    const wOff = wordIdx * DIM;
    const scored: HPMatch[] = [];
    for (let i = 0; i < V; i++) {
      if (i === wordIdx) continue;
      const off = i * DIM;
      let sim = 0;
      for (let d = 0; d < DIM; d++) sim += this.Unorm[wOff + d] * this.Unorm[off + d];
      const dist = Math.sqrt(Math.max(0, 2 - 2 * sim));
      scored.push({ idx: i, meta: HP_WORDS[i], sim, dist });
    }
    scored.sort((a, b) => a.dist - b.dist);
    return scored.slice(0, topK);
  }

  /** Returns the highest (+) and lowest (-) words along a chosen embedding dimension */
  public getDimensionExtremes(dimIdx: number, count = 4): {
    highest: Array<{ word: string; category: string; val: number }>;
    lowest: Array<{ word: string; category: string; val: number }>;
  } {
    const d = Math.max(0, Math.min(DIM - 1, dimIdx));
    const list: Array<{ word: string; category: string; val: number }> = new Array(V);
    for (let i = 0; i < V; i++) {
      list[i] = {
        word: HP_WORDS[i].word,
        category: HP_WORDS[i].category,
        val: this.Unorm[i * DIM + d],
      };
    }
    list.sort((a, b) => b.val - a.val);
    return {
      highest: list.slice(0, count),
      lowest: list.slice(-count).reverse(),
    };
  }

  /**
   * Automatically analyzes what semantic concept a given dimension `dimIdx` separates
   * in the current live run (by checking category means + gender/alignment contrasts).
   */
  public analyzeDimension(dimIdx: number): {
    posLabel: string;
    negLabel: string;
    strength: number;
    isMixed: boolean;
    summary: string;
  } {
    const d = Math.max(0, Math.min(DIM - 1, dimIdx));

    // 1. Extreme-weighted category scores along dimension d (signed squared magnitude matches top/bottom words!)
    const catSums = new Map<string, { sum: number; n: number }>();
    for (let i = 0; i < V; i++) {
      const cat = HP_WORDS[i].category;
      const val = this.Unorm[i * DIM + d];
      const weighted = Math.sign(val) * val * val;
      const entry = catSums.get(cat) ?? { sum: 0, n: 0 };
      entry.sum += weighted;
      entry.n += 1;
      catSums.set(cat, entry);
    }
    const catMeans = Array.from(catSums.entries())
      .map(([cat, { sum, n }]) => ({ cat, mean: (sum / n) * 2.5 }))
      .sort((a, b) => b.mean - a.mean);

    let posLabel = catMeans[0]?.cat ?? 'כללי';
    let negLabel = catMeans[catMeans.length - 1]?.cat ?? 'כללי';
    let bestContrast = (catMeans[0]?.mean ?? 0) - (catMeans[catMeans.length - 1]?.mean ?? 0);

    // 2. Check explicit semantic axes (Gender & Good vs Evil)
    const meanOf = (words: string[]) => {
      let s = 0;
      let c = 0;
      for (const w of words) {
        const idx = WORD_TO_IDX.get(w);
        if (idx !== undefined) {
          s += this.Unorm[idx * DIM + d];
          c += 1;
        }
      }
      return c > 0 ? s / c : 0;
    };

    const femaleMean = meanOf(['הרמיוני', 'ג׳יני', 'לונה', 'לילי', 'מולי', 'נרקיסה', 'מקגונגל', 'בלטריקס', 'אמא', 'בת', 'אחות', 'מכשפה']);
    const maleMean = meanOf(['הארי', 'רון', 'דראקו', 'ג׳יימס', 'ארתור', 'לוציוס', 'דמבלדור', 'סנייפ', 'וולדמורט', 'אבא', 'בן', 'אח', 'קוסם']);
    const genderGap = Math.abs(femaleMean - maleMean);

    const goodMean = meanOf(['הארי', 'הרמיוני', 'רון', 'דמבלדור', 'מקגונגל', 'האגריד', 'סיריוס', 'דובי', 'טוב', 'אור', 'חבר']);
    const evilMean = meanOf(['וולדמורט', 'בלטריקס', 'דראקו', 'לוציוס', 'אמברידג׳', 'סוהרסן', 'נגיני', 'הורקרוקס', 'אבדה', 'רע', 'אפל', 'אויב']);
    const alignGap = Math.abs(goodMean - evilMean);

    if (genderGap > bestContrast * 0.92 && genderGap > 0.14) {
      bestContrast = genderGap;
      posLabel = femaleMean >= maleMean ? 'דמויות נשיות (נקבה)' : 'דמויות גבריות (זכר)';
      negLabel = femaleMean >= maleMean ? 'דמויות גבריות (זכר)' : 'דמויות נשיות (נקבה)';
    } else if (alignGap > bestContrast * 0.92 && alignGap > 0.14) {
      bestContrast = alignGap;
      posLabel = goodMean >= evilMean ? 'הצד הטוב והאור' : 'הצד האפל והרע';
      negLabel = goodMean >= evilMean ? 'הצד האפל והרע' : 'הצד הטוב והאור';
    }

    const isMixed = bestContrast < 0.28;
    const summary =
      this.epoch === 0
        ? 'לפני אימון: הממד אקראי לגמרי — אין עדיין משמעות!'
        : isMixed
        ? `ממד מעורבב (Superposition): נוטה להפריד בין ${posLabel} (+) ↔ ${negLabel} (-), בשילוב עוד רעיונות.`
        : `ממד ברור יחסית! מפריד בעיקר בין ${posLabel} (+) ↔ ${negLabel} (-).`;

    return { posLabel, negLabel, strength: bestContrast, isMixed, summary };
  }

  /** Evaluate ANY N-term vector expression: sum_k (sign_k * vec(word_k)) */
  public evaluateExpression(terms: ExpressionTerm[], topK = 5): {
    resolvedIndices: number[];
    allValid: boolean;
    targetVec: number[];
    matches: HPMatch[];
  } {
    const resolvedIndices = terms.map((t) => resolveHPWordIndex(t.word));
    const allValid = resolvedIndices.length > 0 && resolvedIndices.every((idx) => idx >= 0);
    if (!allValid) {
      return { resolvedIndices, allValid: false, targetVec: [], matches: [] };
    }

    const target = new Float32Array(DIM);
    for (let k = 0; k < terms.length; k++) {
      const idx = resolvedIndices[k];
      const sign = terms[k].op === '+' ? 1 : -1;
      const off = idx * DIM;
      for (let d = 0; d < DIM; d++) {
        target[d] += sign * this.Unorm[off + d];
      }
    }

    let sq = 0;
    for (let d = 0; d < DIM; d++) sq += target[d] * target[d];
    const inv = 1 / (Math.sqrt(sq) + 1e-9);
    for (let d = 0; d < DIM; d++) target[d] *= inv;

    const excluded = new Set(resolvedIndices);
    const scored: HPMatch[] = [];
    for (let i = 0; i < V; i++) {
      if (excluded.has(i)) continue;
      const off = i * DIM;
      let sim = 0;
      for (let d = 0; d < DIM; d++) sim += target[d] * this.Unorm[off + d];
      const dist = Math.sqrt(Math.max(0, 2 - 2 * sim));
      scored.push({ idx: i, meta: HP_WORDS[i], sim, dist });
    }
    scored.sort((a, b) => a.dist - b.dist);

    return {
      resolvedIndices,
      allValid: true,
      targetVec: Array.from(target),
      matches: scored.slice(0, topK),
    };
  }
}
