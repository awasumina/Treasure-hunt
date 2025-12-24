import riddlesData from './riddles.json';
import { Riddle, InitialQR } from '../types';

export const initialQRs: InitialQR[] = riddlesData.initialQRs;
export const riddles: Riddle[] = riddlesData.riddles as Riddle[];
export const finalAnswers: Record<string, string> = riddlesData.finalAnswers;
export const startWords: Record<string, string> = riddlesData.startWords;