import { Request, Response, NextFunction } from 'express';

export function sessionMiddleware(req: Request, res: Response, next: NextFunction) {
    // Session is automatically initialized by express-session
    // The game session is initialized in the controller when needed
    next();
}