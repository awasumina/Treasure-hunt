export interface InitialQR {
    id: string;
    hint: string;
}

export interface Riddle {
    id: string;
    riddle: string;
    word: string;
    nextStep: string | null;
}

export interface GameSession {
    currentStep: string;
    path: string;
    completedSteps: string[];
    unlocked: boolean;
}

declare module 'express-session' {
    interface SessionData {
        game: GameSession;
    }
}