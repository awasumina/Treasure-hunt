import { riddles, finalAnswers, startWords } from '../data/riddles';
import { Riddle, GameSession } from '../types';

export class RiddleService {

    static getPathFromRiddleId(riddleId: string): string {
        // Extract path from riddle ID (e.g., "path1_step1" -> "path1")
        const match = riddleId.match(/^(path\d+)/);
        return match ? match[1] : '';
    }

    static getRiddleById(id: string): Riddle | undefined {
        return riddles.find(r => r.id === id);
    }

    static validateAnswer(currentRiddleId: string, answer: string): {
        valid: boolean;
        nextRiddle?: Riddle;
        isFinal?: boolean;
        secretWord?: string;
    } {
        const currentRiddle = this.getRiddleById(currentRiddleId);

        if (!currentRiddle) {
            return { valid: false };
        }

        // Check if the answer matches the current riddle's word (case-insensitive, trimmed)
        if (answer.trim().toUpperCase() !== currentRiddle.word.trim().toUpperCase()) {
            return { valid: false };
        }

        // Answer is correct! Check if this is the last riddle
        if (currentRiddle.nextStep === null) {
            const path = this.getPathFromRiddleId(currentRiddleId);
            const secretWord = finalAnswers[path];
            return {
                valid: true,
                isFinal: true,
                secretWord
            };
        }

        // Move to next riddle
        const nextRiddle = this.getRiddleById(currentRiddle.nextStep);
        return { valid: true, nextRiddle };
    }

    static initializeSession(riddleId: string): GameSession {
        const riddle = this.getRiddleById(riddleId);
        if (riddle) {
            return {
                currentStep: riddle.id,
                path: this.getPathFromRiddleId(riddle.id),
                completedSteps: [],
                unlocked: false // Never auto-unlock, always ask for word first
            };
        }

        // Fallback to first path if riddle not found
        return {
            currentStep: 'path1_step1',
            path: 'path1',
            completedSteps: [],
            unlocked: false
        };
    }

    static getStepNumber(riddleId: string): number {
        // Extract step number from ID (e.g., "path1_step2" -> 2)
        const match = riddleId.match(/step(\d+)$/);
        return match ? parseInt(match[1]) : 1;
    }

    static getPreviousRiddle(riddleId: string): Riddle | undefined {
        const stepNumber = this.getStepNumber(riddleId);
        if (stepNumber <= 1) return undefined;

        const path = this.getPathFromRiddleId(riddleId);
        const prevId = `${path}_step${stepNumber - 1}`;
        return this.getRiddleById(prevId);
    }

    static validateUnlockWord(currentRiddleId: string, word: string): boolean {
        const stepNumber = this.getStepNumber(currentRiddleId);
        const path = this.getPathFromRiddleId(currentRiddleId);

        if (stepNumber === 1) {
            // For step 1, check against the start word for this path
            const startWord = startWords[path];
            return word.trim().toUpperCase() === startWord?.trim().toUpperCase();
        } else {
            // For other steps, check against previous riddle's word
            const prevRiddle = this.getPreviousRiddle(currentRiddleId);
            if (!prevRiddle) return false;
            return word.trim().toUpperCase() === prevRiddle.word.trim().toUpperCase();
        }
    }

    static getFinalAnswer(path: string): string | undefined {
        return finalAnswers[path];
    }
}