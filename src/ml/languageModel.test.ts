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
    const checkpoints = [0, 65, 260, 700, 1350];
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
          `   Sci: "${prompt}${mSci.generate(prompt, 55, 0.42).generatedText}"\n` +
          `   Art: "${prompt}${mArt.generate(prompt, 55, 0.42).generatedText}"`
      );
    }

    console.log('\n--- ALL 5 PROMPTS AT 100% (Step 1350) ---');
    for (const p of [
      'בבוקר אני ',
      'עם החברים שלי אני אוהב ',
      'כשיש לי בעיה קשה אני ',
      'בחופש הכי כיף לצאת ',
      'הדבר הכי חשוב בעבודה שלי הוא ',
    ]) {
      console.log(`Prompt: "${p}"`);
      console.log(`  🔬 Sci: "${p}${mSci.generate(p, 65, 0.42).generatedText}"`);
      console.log(`  🎨 Art: "${p}${mArt.generate(p, 65, 0.42).generatedText}"`);
    }

    const elapsedMs = Date.now() - t0;
    console.log(`Total 2-model 1350-step Transformer training time: ${elapsedMs}ms (${mSci.lay.size} params each)`);

    // Verify genuine loss drop from ~3.7 down to < 0.25!
    expect(lossesSci[0]).toBeGreaterThan(3.2);
    expect(lossesSci[lossesSci.length - 1]).toBeLessThan(0.28);
    expect(lossesArt[lossesArt.length - 1]).toBeLessThan(0.28);

    const finalSci = mSci.generate('בחופש הכי כיף לצאת ', 65, 0.42).generatedText;
    const finalArt = mArt.generate('בחופש הכי כיף לצאת ', 65, 0.42).generatedText;
    expect(finalSci).not.toEqual(finalArt);
  }, 180000);
});
