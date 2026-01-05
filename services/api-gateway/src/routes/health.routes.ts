import { Router, Request, Response } from 'express';
import { IApiResponse } from '../types';

const router = Router();

router.get('/health', (_req: Request, res: Response) => {
  const response: IApiResponse<{ status: string; timestamp: string }> = {
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
    },
  };
  res.json(response);
});

export default router;
