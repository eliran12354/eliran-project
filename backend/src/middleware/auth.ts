import type { Request, Response, NextFunction } from 'express';
import { verifyToken, type JwtPayload } from '../lib/jwt.js';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  // TEMP: disable login requirement — restore by removing this bypass
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    try {
      req.user = verifyToken(authHeader.slice(7));
    } catch {
      // Ignore invalid/expired tokens while auth gate is disabled.
    }
  }
  next();
  return;

  /* TEMP: original requireAuth logic (disabled)
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ success: false, error: 'Missing or invalid Authorization header' });
    return;
  }

  const token = authHeader.slice(7);
  try {
    req.user = verifyToken(token);
    next();
  } catch {
    res.status(401).json({ success: false, error: 'Invalid or expired token' });
  }
  */
}

/**
 * Attaches `req.user` when a valid Bearer token is present, but never rejects
 * the request. Use on public endpoints that want to associate activity with a
 * logged-in user when one happens to be authenticated (e.g. tender analysis).
 */
export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    try {
      req.user = verifyToken(authHeader.slice(7));
    } catch {
      // Ignore invalid/expired tokens — the request continues as anonymous.
    }
  }
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  // TEMP: disable admin requirement — restore by removing this early next()
  next();
  return;

  /* TEMP: original requireAdmin logic (disabled)
  if (!req.user) {
    res.status(401).json({ success: false, error: 'Authentication required' });
    return;
  }
  if (req.user.role !== 'admin') {
    res.status(403).json({ success: false, error: 'Admin access required' });
    return;
  }
  next();
  */
}
