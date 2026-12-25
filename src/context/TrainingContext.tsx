import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type {
  DatasetPayload,
  GenerationResult,
  ModelStats,
  QAResult,
} from '../ml/charTransformer';

export interface LossPoint {
  step: number;
  progress: number;
  slideIndex: number;
  lossA: number;
  lossB: number;
}

export interface CheckInRecord {
  id: string;
  slideIndex: number;
  progressPercent: number;
  question: string;
  answerA: QAResult;
  answerB: QAResult;
}

interface TrainingContextValue {
  ready: boolean;
  datasetA: DatasetPayload | null;
  datasetB: DatasetPayload | null;
  statsA: ModelStats | null;
  statsB: ModelStats | null;
  isTrainingA: boolean;
  isTrainingB: boolean;
  isRevealed: boolean;
  setIsRevealed: (val: boolean) => void;
  lossHistory: LossPoint[];
  checkInHistory: CheckInRecord[];
  trainToSlideMilestone: (slideIndex: number) => void;
  trainToFull: () => void;
  retrainFromScratch: () => void;
  resetAllToZero: () => void;
  uploadCustomDataset: (slot: 'A' | 'B', name: string, rawText: string) => void;
  askBoth: (question: string, temperature?: number, recordSlideIndex?: number) => Promise<{ A: QAResult; B: QAResult }>;
  generateBoth: (prompt: string, maxTokens?: number, temperature?: number) => Promise<{ A: GenerationResult; B: GenerationResult }>;
}

// Slides 1 -> 5 (0% -> 19%): Shared Hebrew Pre-Training (Steps 0 -> 260, BOTH models identical!)
// Slides 6 -> 10 (35% -> 100%): Divergent Fine-Tuning (Steps 260 -> 1350 -> Loss ~0.11!)
const SLIDE_MILESTONES: Record<number, number> = {
  0: 0.0,   // Slide 1 (Intro): Untrained Step 0 — pure random characters!
  1: 0.04,  // Slide 2 (Big Picture): Step ~54 — early spaces & letters (shared)
  2: 0.09,  // Slide 3 (Next Word): Step ~121 — Hebrew syllables (shared)
  3: 0.14,  // Slide 4 (Tokens): Step ~189 — broken Hebrew words (shared)
  4: 0.19,  // Slide 5 (Embeddings): Step ~260 — end of Shared Pre-Training! Both speak everyday Hebrew!
  5: 0.36,  // Slide 6 (Attention): Step ~486 — Fine-Tuning starts! First tiny hints emerge
  6: 0.54,  // Slide 7 (Neural Net): Step ~729 — Clearer divergence
  7: 0.72,  // Slide 8 (Transformer): Step ~972 — Strong contrasting phrases
  8: 0.88,  // Slide 9 (Training Loop): Step ~1188 — Crisp Hebrew!
  9: 1.0,   // Slide 10 (Reveal): 100% — Step 1350!
  10: 1.0,  // Slide 11 (Finale): 100%
};

const TrainingContext = createContext<TrainingContextValue | null>(null);

export const TrainingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [datasetA, setDatasetA] = useState<DatasetPayload | null>(null);
  const [datasetB, setDatasetB] = useState<DatasetPayload | null>(null);
  const [statsA, setStatsA] = useState<ModelStats | null>(null);
  const [statsB, setStatsB] = useState<ModelStats | null>(null);
  const [isTrainingA, setIsTrainingA] = useState(false);
  const [isTrainingB, setIsTrainingB] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);
  const [lossHistory, setLossHistory] = useState<LossPoint[]>([]);
  const [checkInHistory, setCheckInHistory] = useState<CheckInRecord[]>([]);

  const workerARef = useRef<Worker | null>(null);
  const workerBRef = useRef<Worker | null>(null);
  const currentSlideRef = useRef<number>(0);
  const latestLossARef = useRef<number>(6.7);
  const latestLossBRef = useRef<number>(6.7);
  const readyCountRef = useRef<number>(0);

  const pendingResolvers = useRef<Map<string, (val: unknown) => void>>(new Map());

  const attachWorkerHandlers = useCallback((worker: Worker, slot: 'A' | 'B') => {
    worker.onmessage = (e: MessageEvent) => {
      const msg = e.data;
      if (msg.type === 'READY') {
        if (slot === 'A') {
          setStatsA(msg.stats);
          latestLossARef.current = msg.stats.loss;
        } else {
          setStatsB(msg.stats);
          latestLossBRef.current = msg.stats.loss;
        }
        readyCountRef.current += 1;
        if (readyCountRef.current >= 2) {
          setReady(true);
          setLossHistory([
            {
              step: 0,
              progress: 0,
              slideIndex: 0,
              lossA: latestLossARef.current,
              lossB: latestLossBRef.current,
            },
          ]);
        }
      } else if (msg.type === 'PROGRESS') {
        if (slot === 'A') {
          setStatsA(msg.stats);
          setIsTrainingA(msg.isTraining);
          latestLossARef.current = msg.stats.loss;
          setLossHistory((prev) => {
            const last = prev[prev.length - 1];
            if (last && Math.abs(last.progress - msg.stats.progress) < 0.025 && msg.stats.progress < 1) {
              return prev;
            }
            return [
              ...prev,
              {
                step: msg.stats.step,
                progress: msg.stats.progress,
                slideIndex: currentSlideRef.current,
                lossA: latestLossARef.current,
                lossB: latestLossBRef.current,
              },
            ];
          });
        } else {
          setStatsB(msg.stats);
          setIsTrainingB(msg.isTraining);
          latestLossBRef.current = msg.stats.loss;
        }
      } else if (msg.type === 'GENERATE_RESULT' || msg.type === 'ASK_RESULT') {
        const resolver = pendingResolvers.current.get(msg.requestId);
        if (resolver) {
          pendingResolvers.current.delete(msg.requestId);
          resolver(msg.result);
        }
      }
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function boot() {
      const [resA, resB] = await Promise.all([
        fetch('./datasets/scientist.json').then((r) => r.json()),
        fetch('./datasets/artist.json').then((r) => r.json()),
      ]);
      if (cancelled) return;

      setDatasetA(resA);
      setDatasetB(resB);

      const wA = new Worker(new URL('../ml/trainer.worker.ts', import.meta.url), { type: 'module' });
      const wB = new Worker(new URL('../ml/trainer.worker.ts', import.meta.url), { type: 'module' });
      workerARef.current = wA;
      workerBRef.current = wB;

      attachWorkerHandlers(wA, 'A');
      attachWorkerHandlers(wB, 'B');

      // Both start from the EXACT same random seed so Shared Pre-Training (Slides 1-4) is 100% identical!
      wA.postMessage({ type: 'INIT', dataset: resA, seed: 101 });
      wB.postMessage({ type: 'INIT', dataset: resB, seed: 101 });
    }

    boot().catch((err) => console.error('Failed to initialize ML workers:', err));

    return () => {
      cancelled = true;
      workerARef.current?.terminate();
      workerBRef.current?.terminate();
    };
  }, [attachWorkerHandlers]);

  const trainToSlideMilestone = useCallback((slideIndex: number) => {
    currentSlideRef.current = slideIndex;
    const target = SLIDE_MILESTONES[slideIndex] ?? 1.0;
    if (target <= 0) return;
    workerARef.current?.postMessage({ type: 'TRAIN_TO', targetProgress: target });
    workerBRef.current?.postMessage({ type: 'TRAIN_TO', targetProgress: target });
  }, []);

  const trainToFull = useCallback(() => {
    workerARef.current?.postMessage({ type: 'TRAIN_TO', targetProgress: 1.0 });
    workerBRef.current?.postMessage({ type: 'TRAIN_TO', targetProgress: 1.0 });
  }, []);

  const retrainFromScratch = useCallback(() => {
    if (!datasetA || !datasetB) return;
    readyCountRef.current = 0;
    setLossHistory([]);
    workerARef.current?.postMessage({ type: 'RESET', dataset: datasetA, seed: Date.now() % 10000 });
    workerBRef.current?.postMessage({ type: 'RESET', dataset: datasetB, seed: (Date.now() + 77) % 10000 });
    setTimeout(() => {
      workerARef.current?.postMessage({ type: 'TRAIN_TO', targetProgress: 1.0 });
      workerBRef.current?.postMessage({ type: 'TRAIN_TO', targetProgress: 1.0 });
    }, 150);
  }, [datasetA, datasetB]);

  const resetAllToZero = useCallback(() => {
    if (!datasetA || !datasetB) return;
    readyCountRef.current = 0;
    currentSlideRef.current = 0;
    setIsRevealed(false);
    setLossHistory([]);
    setCheckInHistory([]);
    workerARef.current?.postMessage({ type: 'RESET', dataset: datasetA, seed: 101 });
    workerBRef.current?.postMessage({ type: 'RESET', dataset: datasetB, seed: 101 });
  }, [datasetA, datasetB]);

  const uploadCustomDataset = useCallback((slot: 'A' | 'B', name: string, rawText: string) => {
    const cleaned = rawText.trim();
    if (cleaned.length < 40) return;

    const basePretrain = datasetA?.pretrainText ?? cleaned;
    const custom: DatasetPayload = {
      id: `custom_${slot}_${Date.now()}`,
      realName: name,
      subtitle: 'טקסט מותאם אישית שהועלה לכיתה',
      emoji: slot === 'A' ? '📄' : '📘',
      accentColor: slot === 'A' ? '#06b6d4' : '#ec4899',
      source: 'קובץ טקסט מקומי',
      pretrainText: basePretrain,
      finetuneText: cleaned.slice(0, 1400),
      wordCount: cleaned.split(/\s+/).length,
      charCount: cleaned.length,
    };

    if (slot === 'A') {
      setDatasetA(custom);
      workerARef.current?.postMessage({ type: 'RESET', dataset: custom, seed: 101 });
      setTimeout(() => workerARef.current?.postMessage({ type: 'TRAIN_TO', targetProgress: 1.0 }), 120);
    } else {
      setDatasetB(custom);
      workerBRef.current?.postMessage({ type: 'RESET', dataset: custom, seed: 101 });
      setTimeout(() => workerBRef.current?.postMessage({ type: 'TRAIN_TO', targetProgress: 1.0 }), 120);
    }
  }, [datasetA]);

  const askBoth = useCallback(
    async (question: string, temperature = 0.7, recordSlideIndex?: number) => {
      const idA = `askA_${Date.now()}_${Math.random()}`;
      const idB = `askB_${Date.now()}_${Math.random()}`;

      const pA = new Promise<QAResult>((resolve) => {
        pendingResolvers.current.set(idA, resolve as (val: unknown) => void);
        workerARef.current?.postMessage({ type: 'ASK', requestId: idA, question, temperature });
      });
      const pB = new Promise<QAResult>((resolve) => {
        pendingResolvers.current.set(idB, resolve as (val: unknown) => void);
        workerBRef.current?.postMessage({ type: 'ASK', requestId: idB, question, temperature });
      });

      const [A, B] = await Promise.all([pA, pB]);

      if (typeof recordSlideIndex === 'number') {
        const pct = Math.round(((A.progressAtAsk + B.progressAtAsk) / 2) * 100);
        setCheckInHistory((prev) => [
          {
            id: `${Date.now()}`,
            slideIndex: recordSlideIndex,
            progressPercent: pct,
            question,
            answerA: A,
            answerB: B,
          },
          ...prev.slice(0, 9),
        ]);
      }

      return { A, B };
    },
    []
  );

  const generateBoth = useCallback(async (prompt: string, maxTokens = 16, temperature = 0.8) => {
    const idA = `genA_${Date.now()}_${Math.random()}`;
    const idB = `genB_${Date.now()}_${Math.random()}`;

    const pA = new Promise<GenerationResult>((resolve) => {
      pendingResolvers.current.set(idA, resolve as (val: unknown) => void);
      workerARef.current?.postMessage({ type: 'GENERATE', requestId: idA, prompt, maxTokens, temperature });
    });
    const pB = new Promise<GenerationResult>((resolve) => {
      pendingResolvers.current.set(idB, resolve as (val: unknown) => void);
      workerBRef.current?.postMessage({ type: 'GENERATE', requestId: idB, prompt, maxTokens, temperature });
    });

    const [A, B] = await Promise.all([pA, pB]);
    return { A, B };
  }, []);

  return (
    <TrainingContext.Provider
      value={{
        ready,
        datasetA,
        datasetB,
        statsA,
        statsB,
        isTrainingA,
        isTrainingB,
        isRevealed,
        setIsRevealed,
        lossHistory,
        checkInHistory,
        trainToSlideMilestone,
        trainToFull,
        retrainFromScratch,
        resetAllToZero,
        uploadCustomDataset,
        askBoth,
        generateBoth,
      }}
    >
      {children}
    </TrainingContext.Provider>
  );
};

export function useTraining() {
  const ctx = useContext(TrainingContext);
  if (!ctx) throw new Error('useTraining must be used within TrainingProvider');
  return ctx;
}
