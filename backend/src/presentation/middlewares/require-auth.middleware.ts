import { fromNodeHeaders } from 'better-auth/node';
import type { NextFunction, Request, Response } from 'express';
import { auth } from '../../infrastructure/auth/auth';
import { toResponseDto } from '../../utils';

const READ_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// Writes the vendedor may do besides reading: register clients and sales.
// Paths are relative to /api/v1, where this middleware is mounted.
const VENDEDOR_CREATE_PATHS = new Set(['/client', '/sale']);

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

function isVendedorCreate(req: Request): boolean {
  const path = req.path.replace(/\/+$/, '');
  return req.method === 'POST' && VENDEDOR_CREATE_PATHS.has(path);
}

// The vendedor can see every module and create clients and sales, but can't
// edit, delete or create anything else. Every write endpoint uses
// POST/PATCH/DELETE, so the method and path are enough. Must run after
// requireAuth.
export const requireAdminForWrites = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const role = res.locals.session?.user.role;
  if (
    READ_METHODS.has(req.method) ||
    role === 'admin' ||
    (role === 'vendedor' && isVendedorCreate(req))
  ) {
    next();
    return;
  }
  res.status(403).json(
    toResponseDto(false, {
      message: 'No tienes permiso para realizar esta acción',
    }),
  );
};
