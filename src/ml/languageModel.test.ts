import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { tokenizeHebrew, tokenizeForVisualDemo } from './tokenizer';
import { NeuralLanguageModel, type DatasetPayload } from './languageModel';

describe('Hebrew Tokenizer', () => {
  it('tokenizes Hebrew sentences and preserves geresh words cleanly', () => {
    const tokens = tokenizeHebrew("פיקאצ'ו וגריינג'ר הלכו להוגוורטס!");
    expect(tokens).toEqual(["פיקאצ'ו", "וגריינג'ר", 'הלכו', 'להוגוורטס', '!']);
  });

  it('splits Hebrew prefixes in visual subword mode', () => {
    const subwords = tokenizeForVisualDemo('והקוסמים', true);
    expect(subwords.length).toBeGreaterThanOrEqual(2);
  });
});

describe('NeuralLanguageModel Live Training & Divergence', () => {
  const baseDir = path.resolve(process.cwd(), 'public/datasets');
  const hpData: DatasetPayload = JSON.parse(fs.readFileSync(path.join(baseDir, 'harry_potter.json'), 'utf-8'));
  const pkData: DatasetPayload = JSON.parse(fs.readFileSync(path.join(baseDir, 'pokemon.json'), 'utf-8'));

  it('reduces cross-entropy loss during real SGD training', () => {
    const model = new NeuralLanguageModel(hpData.sentences.slice(0, 400), 42, 400);
    const initialLoss = model.getStats().loss;
    model.trainSteps(2500);
    const afterLoss = model.getStats().loss;
    expect(afterLoss).toBeLessThan(initialLoss);
  });

  it('produces clearly distinct Harry Potter vs. Pokémon Q&A answers after training', () => {
    const hpModel = new NeuralLanguageModel(hpData.sentences, 101, 600);
    const pkModel = new NeuralLanguageModel(pkData.sentences, 202, 600);

    // Epoch 0: both untrained (low confidence + zero spoilers!)
    const hp0 = hpModel.ask('מי האויב הכי מסוכן?');
    const pk0 = pkModel.ask('מי האויב הכי מסוכן?');
    expect(hp0.confidence).toBeLessThan(0.1);
    expect(/פוטר|הארי|הוגוורטס|פוקימון|פיקאצ|פוריגון/.test(hp0.answer)).toBe(false);
    expect(/פוטר|הארי|הוגוורטס|פוקימון|פיקאצ|פוריגון/.test(pk0.answer)).toBe(false);

    // Train both models
    hpModel.totalSteps = 3000;
    pkModel.totalSteps = 3000;
    hpModel.trainSteps(3000);
    pkModel.trainSteps(3000);

    const hpAns = hpModel.ask('מי האויב הכי מסוכן?');
    const pkAns = pkModel.ask('מי האויב הכי מסוכן?');

    expect(hpAns.answer).not.toEqual(pkAns.answer);
    expect(hpAns.confidence).toBeGreaterThan(0.7);
    expect(pkAns.confidence).toBeGreaterThan(0.7);
    // Verify Harry Potter answer mentions HP concepts and Pokémon mentions Pokémon concepts
    expect(/וולדמורט|הארי|הוגוורטס|דמבלדור|קסם|סנייפ|אפל/.test(hpAns.answer)).toBe(true);
    expect(/פוקימון|צוות|רוקט|מיוטו|קרב|מאמן|פיקאצ|אש/.test(pkAns.answer)).toBe(true);
  });
});
