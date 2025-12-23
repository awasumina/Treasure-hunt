export interface Riddle {
    id: number;
    category: string;
    riddle: string;
    password: string;
    nextStep: number | null;
}

export interface GameSession {
    currentStep: number;
    category: string;
    completedSteps: number[];
}

declare module 'express-session' {
    interface SessionData {
        game: GameSession;
    }
}