import { Router, Response } from 'express';
import { searchExpenses } from '../services/search.service';
import { extractUserId, IRequest } from '../middleware/auth.middleware';
import { ISearchRequest, IApiResponse, IPaginatedResponse, IExpenseDocument } from '../types';
import { logger } from '../utils/logger';

const router = Router();

router.use(extractUserId);

router.get('/', async (req: IRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const searchRequest: ISearchRequest = {
      userId,
      query: req.query.query as string | undefined,
      page: req.query.page ? parseInt(req.query.page as string, 10) : undefined,
      limit: req.query.limit ? parseInt(req.query.limit as string, 10) : undefined,
      categoryId: req.query.categoryId as string | undefined,
      startDate: req.query.startDate as string | undefined,
      endDate: req.query.endDate as string | undefined,
      minAmount: req.query.minAmount ? parseFloat(req.query.minAmount as string) : undefined,
      maxAmount: req.query.maxAmount ? parseFloat(req.query.maxAmount as string) : undefined,
    };

    const result = await searchExpenses(searchRequest);

    const response: IApiResponse<IPaginatedResponse<IExpenseDocument>> = {
      success: true,
      data: result,
    };

    res.json(response);
  } catch (error) {
    logger.error('Search route error', { error });
    res.status(500).json({
      success: false,
      error: 'Failed to search expenses',
    } as IApiResponse);
  }
});

export default router;
