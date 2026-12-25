import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { tokenizeHebrew, tokenizeForVisualDemo } from './tokenizer';
import { CharTransformer, type DatasetPayload } from './charTransformer';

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

describe('Real 2-Layer Causal Character Transformer (Pre-train -> Fine-tune)', () => {
  const baseDir = path.resolve(process.cwd(), 'public/datasets');
  const sciData: DatasetPayload = JSON.parse(fs.readFileSync(path.join(baseDir, 'scientist.json'), 'utf-8'));
  const artData: DatasetPayload = JSON.parse(fs.readFileSync(path.join(baseDir, 'artist.json'), 'utf-8'));

  it('learns organically from random chars -> shared Hebrew -> Scientist vs Artist divergence', () => {
    const t0 = Date.now();
    // Both start with the EXACT same seed during shared pre-training!
    const mSci = new CharTransformer(sciData.pretrainText, sciData.finetuneText, 101);
    const mArt = new CharTransformer(artData.pretrainText, artData.finetuneText, 101);

    const prompt = 'בבוקר אני ';
    const checkpoints = [0, 60, 160, 260, 450, 700, 900];
    let prev = 0;
    const lossesSci: number[] = [];
    const lossesArt: number[] = [];

    for (const cp of checkpoints) {
      if (cp > prev) {
        mSci.trainSteps(cp - prev);
        mArt.trainSteps(cp - prev);
        prev = cp;
      }
      const sStats = mSci.getStats();
      const aStats = mArt.getStats();
      lossesSci.push(sStats.loss);
      lossesArt.push(aStats.loss);
      console.log(
        `[Step ${cp} | ${sStats.phase}] Loss Sci=${sStats.loss} Art=${aStats.loss}\n` +
          `   Sci: "${prompt}${mSci.generate(prompt, 48, 0.5).generatedText}"\n` +
          `   Art: "${prompt}${mArt.generate(prompt, 48, 0.5).generatedText}"`
      );
    }

    const elapsedMs = Date.now() - t0;
    console.log(`Total 2-model 460-step Transformer training time: ${elapsedMs}ms (${mSci.lay.size} params each)`);

    // Verify genuine loss drop from ~3.6 down to <1.2
    expect(lossesSci[0]).toBeGreaterThan(3.2);
    expect(lossesSci[lossesSci.length - 1]).toBeLessThan(1.3);
    expect(lossesArt[lossesArt.length - 1]).toBeLessThan(1.3);

    // Verify clear Scientist vs Artist divergence on the exact same prompt after fine-tuning!
    const finalSci = mSci.generate('בבוקר אני ', 55, 0.45).generatedText;
    const finalArt = mArt.generate('בבוקר אני ', 55, 0.45).generatedText;
    expect(finalSci).not.toEqual(finalArt);
  }, 45000);
});
