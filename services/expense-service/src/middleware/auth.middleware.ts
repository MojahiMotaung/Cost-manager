import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export interface IRequest extends Request {
  userId?: string;
}

export const extractUserId = (
  req: IRequest,
  res: Response,
  next: NextFunction
): void => {
  const userId = req.headers['x-user-id'] as string;

  if (!userId) {
    res.status(401).json({ success: false, error: 'User ID required' });
    return;
  }

  req.userId = userId;
  next();
};

export const optionalUserId = (
  req: IRequest,
  _res: Response,
  next: NextFunction
): void => {
  const userId = req.headers['x-user-id'] as string;
  if (userId) {
    req.userId = userId;
  }
  next();
};
