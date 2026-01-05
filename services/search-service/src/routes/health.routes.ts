import { Router, Request, Response } from 'express';
import { esClient } from '../db/elasticsearch';
import { redisClient } from '../db/redis';
import { IApiResponse } from '../types';

const router = Router();

router.get('/health', async (_req: Request, res: Response) => {
  try {
    const esHealth = await esClient.cluster.health();
    const redisHealth = redisClient.isOpen;

    const response: IApiResponse<{
      status: string;
      timestamp: string;
      elasticsearch: string;
      redis: string;
    }> = {
      success: true,
      data: {
        status: esHealth.status !== 'red' && redisHealth ? 'healthy' : 'degraded',
        timestamp: new Date().toISOString(),
        elasticsearch: esHealth.status,
        redis: redisHealth ? 'connected' : 'disconnected',
      },
    };
    res.json(response);
  } catch (error) {
    const response: IApiResponse<{
      status: string;
      timestamp: string;
      elasticsearch: string;
      redis: string;
    }> = {
      success: false,
      data: {
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        elasticsearch: 'error',
        redis: 'error',
      },
    };
    res.status(503).json(response);
  }
});

export default router;
