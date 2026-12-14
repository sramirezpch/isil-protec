import { fromNodeHeaders } from 'better-auth/node';
import type { NextFunction, Request, Response } from 'express';
import { auth } from '../../infrastructure/auth/auth';
import { toResponseDto } from '../../utils';

const READ_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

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
      res.status(401).json(toResponseDto(false, { message: 'No autenticado' }));
      return;
    }
    res.locals.session = session;
    next();
  } catch (error) {
    next(error);
  }
};

// Roles sheet: the vendedor can see every module but not create, edit or
// delete anything. Every write endpoint uses POST/PATCH/DELETE, so the HTTP
// method is enough to tell reads from writes. Must run after requireAuth.
export const requireAdminForWrites = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const role = res.locals.session?.user.role;
  if (READ_METHODS.has(req.method) || role === 'admin') {
    next();
    return;
  }
  res.status(403).json(
    toResponseDto(false, {
      message: 'No tienes permiso para realizar esta acción',
    }),
  );
};
