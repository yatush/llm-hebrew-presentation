/// <reference lib="webworker" />

import { CharTransformer, type DatasetPayload } from './charTransformer';

let model: CharTransformer | null = null;
let targetProgress = 0;
let isTrainingLoopRunning = false;
let workerSeed = 101;

type IncomingMessage =
  | { type: 'INIT'; dataset: DatasetPayload; seed: number }
  | { type: 'TRAIN_TO'; targetProgress: number }
  | { type: 'RESET'; dataset: DatasetPayload; seed: number }
  | { type: 'GENERATE'; requestId: string; prompt: string; maxTokens: number; temperature: number }
  | { type: 'ASK'; requestId: string; question: string; temperature: number };

function runTrainingSlice() {
  if (!model) {
    isTrainingLoopRunning = false;
    return;
  }

  if (model.progress >= targetProgress || model.step >= model.totalSteps) {
    isTrainingLoopRunning = false;
    self.postMessage({
      type: 'PROGRESS',
      stats: model.getStats(),
      isTraining: false,
    });
    return;
  }

  // Run 8 real Adam Transformer steps per slice (~75ms) so worker stays super responsive
  const stepsRemaining = Math.ceil(targetProgress * model.totalSteps) - model.step;
  const batch = Math.max(1, Math.min(8, stepsRemaining));
  const stats = model.trainSteps(batch);

  self.postMessage({
    type: 'PROGRESS',
    stats,
    isTraining: stats.progress < targetProgress && stats.step < stats.totalSteps,
  });

  if (stats.progress < targetProgress && stats.step < stats.totalSteps) {
    setTimeout(runTrainingSlice, 15);
  } else {
    isTrainingLoopRunning = false;
  }
}

self.onmessage = (event: MessageEvent<IncomingMessage>) => {
  const msg = event.data;

  if (msg.type === 'INIT' || msg.type === 'RESET') {
    workerSeed = msg.seed;
    targetProgress = 0;
    isTrainingLoopRunning = false;
    model = new CharTransformer(msg.dataset.pretrainText, msg.dataset.finetuneText, workerSeed);
    self.postMessage({
      type: 'READY',
      stats: model.getStats(),
    });
    return;
  }

  if (msg.type === 'TRAIN_TO') {
    if (!model) return;
    targetProgress = Math.max(targetProgress, Math.min(1, msg.targetProgress));
    if (!isTrainingLoopRunning && model.progress < targetProgress) {
      isTrainingLoopRunning = true;
      runTrainingSlice();
    } else {
      self.postMessage({
        type: 'PROGRESS',
        stats: model.getStats(),
        isTraining: isTrainingLoopRunning,
      });
    }
    return;
  }

  if (msg.type === 'GENERATE') {
    if (!model) return;
    const result = model.generate(msg.prompt, Math.max(48, msg.maxTokens * 4), msg.temperature);
    self.postMessage({
      type: 'GENERATE_RESULT',
      requestId: msg.requestId,
      result,
    });
    return;
  }

  if (msg.type === 'ASK') {
    if (!model) return;
    const result = model.ask(msg.question, msg.temperature);
    self.postMessage({
      type: 'ASK_RESULT',
      requestId: msg.requestId,
      result,
    });
  }
};
