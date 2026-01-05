import { Router, Response } from 'express';
import { generateReport } from '../services/report.service';
import { extractUserId, IRequest } from '../middleware/auth.middleware';
import { IReportRequest, IApiResponse, IReportResponse } from '../types';
import { logger } from '../utils/logger';

const router = Router();

router.use(extractUserId);

router.get('/', async (req: IRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { startDate, endDate, groupBy } = req.query;

    if (!startDate || !endDate) {
      res.status(400).json({
        success: false,
        error: 'startDate and endDate are required',
      } as IApiResponse);
      return;
    }

    const reportRequest: IReportRequest = {
      userId,
      startDate: startDate as string,
      endDate: endDate as string,
      groupBy: (groupBy as 'day' | 'week' | 'month' | 'category' | undefined) || 'month',
    };

    const result = await generateReport(reportRequest);

    const response: IApiResponse<IReportResponse> = {
      success: true,
      data: result,
    };

    res.json(response);
  } catch (error) {
    logger.error('Report route error', { error });
    res.status(500).json({
      success: false,
      error: 'Failed to generate report',
    } as IApiResponse);
  }
});

export default router;
