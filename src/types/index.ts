export interface Riddle {
    id: string;
    category: string;
    riddle: string;
    password: string;
    nextStep: string | null;
}

export interface GameSession {
    currentStep: string;
    category: string;
    completedSteps: string[];
}

declare module 'express-session' {
    interface SessionData {
        game: GameSession;
    }
}