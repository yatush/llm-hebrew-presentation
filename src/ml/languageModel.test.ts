import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { tokenizeHebrew, tokenizeForVisualDemo } from './tokenizer';
import { NeuralLanguageModel, type DatasetPayload } from './languageModel';

describe('Hebrew Tokenizer', () => {
  it('tokenizes Hebrew sentences and preserves geresh words cleanly', () => {
    const tokens = tokenizeHebrew("דה וינצ'י ואיינשטיין חקרו את העולם!");
    expect(tokens).toEqual(['דה', "וינצ'י", 'ואיינשטיין', 'חקרו', 'את', 'העולם', '!']);
  });

  it('splits Hebrew prefixes in visual subword mode', () => {
    const subwords = tokenizeForVisualDemo('והמדענים', true);
    expect(subwords.length).toBeGreaterThanOrEqual(2);
  });
});

describe('NeuralLanguageModel Live Training & Divergence (Scientist vs. Artist)', () => {
  const baseDir = path.resolve(process.cwd(), 'public/datasets');
  const sciData: DatasetPayload = JSON.parse(fs.readFileSync(path.join(baseDir, 'scientist.json'), 'utf-8'));
  const artData: DatasetPayload = JSON.parse(fs.readFileSync(path.join(baseDir, 'artist.json'), 'utf-8'));

  it('reduces cross-entropy loss smoothly and gradually across training', () => {
    const mA = new NeuralLanguageModel(sciData.sentences, 101, 850);
    const mB = new NeuralLanguageModel(artData.sentences, 202, 850);
    const curveA: number[] = [mA.getStats().loss];
    const curveB: number[] = [mB.getStats().loss];
    for (let i = 0; i < 10; i++) {
      mA.trainSteps(1800);
      mB.trainSteps(1800);
      curveA.push(mA.getStats().loss);
      curveB.push(mB.getStats().loss);
    }
    console.log('Scientist Loss curve (0%->100%):', curveA.join(' -> '));
    console.log('Artist Loss curve (0%->100%):', curveB.join(' -> '));
    expect(curveA[0]).toBeGreaterThan(7.5);
    expect(curveA[curveA.length - 1]).toBeLessThan(curveA[0] - 3.0);
    expect(curveA[curveA.length - 1]).toBeLessThan(curveA[3]);
  });

  it('produces genuinely distinct neural-generated Scientist vs. Artist continuations', () => {
    const sciModel = new NeuralLanguageModel(sciData.sentences, 101, 1100);
    const artModel = new NeuralLanguageModel(artData.sentences, 202, 1100);

    // Epoch 0: both untrained (low confidence + zero spoilers!)
    const s0 = sciModel.ask('הדרך הכי טובה להבין את העולם היא');
    const a0 = artModel.ask('הדרך הכי טובה להבין את העולם היא');
    expect(s0.confidence).toBeLessThan(0.1);
    expect(/מדע|מדען|אמן|אמנות|ציור|פיזיקה/.test(s0.answer)).toBe(false);
    expect(/מדע|מדען|אמן|אמנות|ציור|פיזיקה/.test(a0.answer)).toBe(false);

    // Train both models
    sciModel.totalSteps = 4000;
    artModel.totalSteps = 4000;
    sciModel.trainSteps(4000);
    artModel.trainSteps(4000);

    const prompt = 'הדרך הכי טובה להבין את העולם היא';
    const sci1 = sciModel.ask(prompt);
    const sci2 = sciModel.ask(prompt);
    const art1 = artModel.ask(prompt);

    console.log('--- REAL PURE NEURAL GENERATIONS ---');
    console.log('0% Sci:', s0.answer);
    console.log('100% Sci #1:', prompt, '→', sci1.answer);
    console.log('100% Sci #2:', prompt, '→', sci2.answer);
    console.log('100% Art #1:', prompt, '→', art1.answer);

    expect(sci1.answer).not.toEqual(art1.answer);
    expect(sci1.answer.length).toBeGreaterThan(8);
    expect(art1.answer.length).toBeGreaterThan(8);
  });
});
