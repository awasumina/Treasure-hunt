import { Request, Response, NextFunction } from 'express';

interface Session {
    currentStep: number;
}

export function sessionMiddleware(req: Request, res: Response, next: NextFunction) {
    if (!req.session) {
        req.session = {} as Session;
    }

    if (typeof req.session.currentStep === 'undefined') {
        req.session.currentStep = 0; // Start at the first riddle
    }

    next();
}