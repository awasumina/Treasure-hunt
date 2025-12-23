export interface InitialQR {
    id: string;
    hint: string;
}

export interface Riddle {
    id: string;
    question: string;
    answer: string;
    hint: string;
}

export interface GameSession {
    currentStep: number;
    totalSteps: number;
    completed: boolean;
    startedAt: Date;
}

declare module 'express-session' {
    interface SessionData {
        game: GameSession;
    }
}