import { Router, Request, Response } from 'express';
import prisma from '../db/client';
import { IApiResponse } from '../types';

const router = Router();

router.get('/health', async (_req: Request, res: Response) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    const response: IApiResponse<{ status: string; timestamp: string; database: string }> = {
      success: true,
      data: {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        database: 'connected',
      },
    };
    res.json(response);
  } catch (error) {
    const response: IApiResponse<{ status: string; timestamp: string; database: string }> = {
      success: false,
      data: {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        database: 'disconnected',
      },
    };
    res.status(503).json(response);
  }
});

export default router;
