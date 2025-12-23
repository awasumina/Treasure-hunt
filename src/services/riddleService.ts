import { riddles, finalAnswers, categories } from '../data/riddles';
import { Riddle, GameSession } from '../types';

export class RiddleService {

    static getRandomCategory(): string {
        const randomIndex = Math.floor(Math.random() * categories.length);
        return categories[randomIndex];
    }

    static getFirstRiddle(category: string): Riddle | undefined {
        return riddles.find(r => r.category === category && r.password === 'START');
    }

    static getRiddleById(id: number): Riddle | undefined {
        return riddles.find(r => r.id === id);
    }

    static validatePassword(currentRiddleId: number, password: string): {
        valid: boolean;
        nextRiddle?: Riddle;
        isFinal?: boolean;
        finalAnswer?: { secretWord: string; message: string };
    } {
        const currentRiddle = this.getRiddleById(currentRiddleId);

        if (!currentRiddle) {
            return { valid: false };
        }

        // Check if this is the last riddle in the sequence
        if (currentRiddle.nextStep === null) {
            const finalData = finalAnswers[currentRiddle.category];
            if (password.toUpperCase() === finalData.password) {
                return {
                    valid: true,
                    isFinal: true,
                    finalAnswer: {
                        secretWord: finalData.secretWord,
                        message: finalData.message
                    }
                };
            }
            return { valid: false };
        }

        // Get next riddle and check if password matches
        const nextRiddle = this.getRiddleById(currentRiddle.nextStep);
        if (nextRiddle && password.toUpperCase() === nextRiddle.password) {
            return { valid: true, nextRiddle };
        }

        return { valid: false };
    }

    static initializeSession(category?: string): GameSession {
        const selectedCategory = category || this.getRandomCategory();
        const firstRiddle = this.getFirstRiddle(selectedCategory);

        return {
            currentStep: firstRiddle?.id || 1,
            category: selectedCategory,
            completedSteps: []
        };
    }

    static getStepNumber(riddleId: number, category: string): number {
        const categoryRiddles = riddles.filter(r => r.category === category);
        const index = categoryRiddles.findIndex(r => r.id === riddleId);
        return index + 1;
    }
}