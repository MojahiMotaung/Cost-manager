import { esClient, INDEX_NAME } from '../db/elasticsearch';
import { getCache, setCache } from '../db/redis';
import { ISearchRequest, IExpenseDocument, IPaginatedResponse } from '../types';
import { logger } from '../utils/logger';

export const searchExpenses = async (
  request: ISearchRequest
): Promise<IPaginatedResponse<IExpenseDocument>> => {
  const page = Math.max(1, request.page || 1);
  const limit = Math.min(100, Math.max(1, request.limit || 20));
  const from = (page - 1) * limit;

  // Create cache key
  const cacheKey = `search:${JSON.stringify(request)}:${page}:${limit}`;

  // Try cache first
  const cached = await getCache<IPaginatedResponse<IExpenseDocument>>(cacheKey);
  if (cached) {
    return cached;
  }

  try {
    const must: any[] = [{ term: { userId: request.userId } }];

    if (request.query) {
      must.push({
        multi_match: {
          query: request.query,
          fields: ['description', 'categoryName'],
          fuzziness: 'AUTO',
        },
      });
    }

    if (request.categoryId) {
      must.push({ term: { categoryId: request.categoryId } });
    }

    if (request.startDate || request.endDate) {
      const range: any = {};
      if (request.startDate) range.gte = request.startDate;
      if (request.endDate) range.lte = request.endDate;
      must.push({ range: { date: range } });
    }

    if (request.minAmount !== undefined || request.maxAmount !== undefined) {
      const range: any = {};
      if (request.minAmount !== undefined) range.gte = request.minAmount;
      if (request.maxAmount !== undefined) range.lte = request.maxAmount;
      must.push({ range: { amount: range } });
    }

    const response = await esClient.search({
      index: INDEX_NAME,
      body: {
        query: {
          bool: {
            must,
          },
        },
        sort: [{ date: { order: 'desc' } }],
        from,
        size: limit,
      },
    });

    const items = (response.hits.hits.map((hit) => hit._source) as unknown as IExpenseDocument[]) || [];
    const total = response.hits.total ? (typeof response.hits.total === 'number' ? response.hits.total : response.hits.total.value) : 0;

    const result: IPaginatedResponse<IExpenseDocument> = {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };

    // Cache for 5 minutes
    await setCache(cacheKey, result, 300);

    return result;
  } catch (error) {
    logger.error('Search error', { error });
    throw error;
  }
};
