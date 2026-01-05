import { Request, Response, NextFunction } from 'express';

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
