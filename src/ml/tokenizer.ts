/**
 * Hebrew-aware tokenizer & vocabulary builder + BPE educational demo helper.
 */

export const SPECIAL_TOKENS = {
  PAD: '<PAD>',
  UNK: '<UNK>',
  BOS: '<BOS>',
  EOS: '<EOS>',
} as const;

export const SPECIAL_IDS = {
  PAD: 0,
  UNK: 1,
  BOS: 2,
  EOS: 3,
} as const;

const NIKKUD_RE = /[\u0591-\u05C7]/g;
const TOKEN_RE = /[\u0590-\u05FF"'׳״-]+|[A-Za-z0-9]+|[.,!?:;()]/g;

/**
 * Normalize and tokenize Hebrew text into clean word/punctuation tokens.
 */
export function tokenizeHebrew(text: string): string[] {
  const cleaned = text.replace(NIKKUD_RE, '').replace(/[״"]/g, '"').replace(/[׳']/g, "'");
  const matches = cleaned.match(TOKEN_RE);
  if (!matches) return [];
  return matches
    .map((t) => t.replace(/^["'-]+|["'-]+$/g, ''))
    .filter((t) => t.length > 0);
}

/**
 * Strip common Hebrew single-letter prefixes (ה, ו, ב, ל, מ, כ, ש) for fuzzy concept matching.
 */
export function normalizeHebrewStem(word: string): string {
  const clean = word.replace(NIKKUD_RE, '').replace(/[^\u0590-\u05FF]/g, '');
  if (clean.length <= 3) return clean;
  if (/^[הובלמכש]/.test(clean)) {
    const stripped = clean.slice(1);
    if (stripped.length >= 3) return stripped;
  }
  return clean;
}

export interface Vocabulary {
  tokenToId: Map<string, number>;
  idToToken: string[];
  frequencies: Map<string, number>;
  size: number;
}

export function buildVocabulary(sentences: string[], maxVocab = 950): Vocabulary {
  const frequencies = new Map<string, number>();
  for (const s of sentences) {
    for (const tok of tokenizeHebrew(s)) {
      frequencies.set(tok, (frequencies.get(tok) ?? 0) + 1);
    }
  }

  const sorted = Array.from(frequencies.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, Math.max(20, maxVocab - 4));

  const idToToken: string[] = [
    SPECIAL_TOKENS.PAD,
    SPECIAL_TOKENS.UNK,
    SPECIAL_TOKENS.BOS,
    SPECIAL_TOKENS.EOS,
    ...sorted.map(([t]) => t),
  ];

  const tokenToId = new Map<string, number>();
  idToToken.forEach((tok, idx) => tokenToId.set(tok, idx));

  return {
    tokenToId,
    idToToken,
    frequencies,
    size: idToToken.length,
  };
}

export function encodeTokens(tokens: string[], vocab: Vocabulary): number[] {
  return tokens.map((t) => vocab.tokenToId.get(t) ?? SPECIAL_IDS.UNK);
}

/**
 * Educational subword splitter simulating how BPE tokenizers (like GPT / Gemini)
 * split Hebrew prefixes and suffixes into subword tokens.
 */
export interface VisualToken {
  text: string;
  id: number;
  isPrefix?: boolean;
  isSuffix?: boolean;
  colorIndex: number;
}

const HEBREW_PREFIXES = ['וה', 'שה', 'מה', 'לה', 'בה', 'כש', 'ה', 'ו', 'ב', 'ל', 'מ', 'כ', 'ש'];
const HEBREW_SUFFIXES = ['ים', 'ות', 'ית', 'יות', 'תי', 'נו', 'הם', 'כם'];

function stableHashId(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (Math.abs(h) % 48000) + 1200;
}

export function tokenizeForVisualDemo(text: string, subwordMode = false): VisualToken[] {
  const words = tokenizeHebrew(text);
  const result: VisualToken[] = [];
  let colorIdx = 0;

  for (const word of words) {
    if (!subwordMode || word.length <= 4 || !/[\u0590-\u05FF]/.test(word)) {
      result.push({ text: word, id: stableHashId(word), colorIndex: colorIdx++ });
      continue;
    }

    let remaining = word;
    for (const pref of HEBREW_PREFIXES) {
      if (remaining.startsWith(pref) && remaining.length - pref.length >= 3) {
        result.push({
          text: pref + '־',
          id: stableHashId('PREF:' + pref),
          isPrefix: true,
          colorIndex: colorIdx++,
        });
        remaining = remaining.slice(pref.length);
        break;
      }
    }

    let suffix: string | null = null;
    for (const suf of HEBREW_SUFFIXES) {
      if (remaining.endsWith(suf) && remaining.length - suf.length >= 3) {
        suffix = suf;
        remaining = remaining.slice(0, -suf.length);
        break;
      }
    }

    result.push({ text: remaining, id: stableHashId(remaining), colorIndex: colorIdx++ });
    if (suffix) {
      result.push({
        text: '־' + suffix,
        id: stableHashId('SUF:' + suffix),
        isSuffix: true,
        colorIndex: colorIdx++,
      });
    }
  }

  return result;
}
