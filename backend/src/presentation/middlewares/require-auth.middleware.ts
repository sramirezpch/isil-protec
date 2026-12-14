import { fromNodeHeaders } from 'better-auth/node';
import type { NextFunction, Request, Response } from 'express';
import { auth } from '../../infrastructure/auth/auth';

// Rejects requests without a valid session (Authorization: Bearer <token> or
// the session cookie) and exposes the session to the handlers that follow.
export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });
    if (!session) {
      res.status(401).json({ message: 'No autenticado' });
      return;
    }
    res.locals.session = session;
    next();
  } catch (error) {
    next(error);
  }
};
