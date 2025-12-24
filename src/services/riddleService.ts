import { riddles, finalAnswers } from '../data/riddles';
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
                completedSteps: []
            };
        }

        // Fallback to first path if riddle not found
        return {
            currentStep: 'path1_step1',
            path: 'path1',
            completedSteps: []
        };
    }

    static getStepNumber(riddleId: string): number {
        // Extract step number from ID (e.g., "path1_step2" -> 2)
        const match = riddleId.match(/step(\d+)$/);
        return match ? parseInt(match[1]) : 1;
    }
}