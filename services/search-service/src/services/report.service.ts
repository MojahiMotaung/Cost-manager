import { esClient, INDEX_NAME } from '../db/elasticsearch';
import { getCache, setCache } from '../db/redis';
import { IReportRequest, IReportResponse } from '../types';
import { logger } from '../utils/logger';

export const generateReport = async (request: IReportRequest): Promise<IReportResponse> => {
  const cacheKey = `report:${JSON.stringify(request)}`;

  // Try cache first
  const cached = await getCache<IReportResponse>(cacheKey);
  if (cached) {
    return cached;
  }

  try {
    const baseQuery = {
      bool: {
        must: [
          { term: { userId: request.userId } },
          {
            range: {
              date: {
                gte: request.startDate,
                lte: request.endDate,
              },
            },
          },
        ],
      },
    };

    const response = await esClient.search({
      index: INDEX_NAME,
      body: {
        query: baseQuery,
        aggs: {
          total_amount: {
            sum: {
              field: 'amount',
            },
          },
          by_period: request.groupBy && request.groupBy !== 'category' ? {
            date_histogram: {
              field: 'date',
              calendar_interval: request.groupBy === 'day' ? 'day' : request.groupBy === 'week' ? 'week' : 'month',
            },
            aggs: {
              amount_sum: {
                sum: {
                  field: 'amount',
                },
              },
            },
          } : undefined,
          by_category: request.groupBy === 'category' ? {
            terms: {
              field: 'categoryId',
              size: 100,
            },
            aggs: {
              category_name: {
                terms: {
                  field: 'categoryName',
                  size: 1,
                },
              },
              amount_sum: {
                sum: {
                  field: 'amount',
                },
              },
            },
          } : undefined,
        },
        size: 0,
      },
    });

    const total = (response.aggregations?.total_amount as any)?.value || 0;
    const count = response.hits.total ? (typeof response.hits.total === 'number' ? response.hits.total : response.hits.total.value) : 0;

    const result: IReportResponse = {
      total,
      count,
      period: {
        start: request.startDate,
        end: request.endDate,
      },
    };

    if (response.aggregations?.by_period) {
      const buckets = (response.aggregations.by_period as any).buckets || [];
      result.breakdown = buckets.map((bucket: any) => ({
        period: bucket.key_as_string || bucket.key,
        amount: bucket.amount_sum?.value || 0,
        count: bucket.doc_count || 0,
      }));
    }

    if (response.aggregations?.by_category) {
      const buckets = (response.aggregations.by_category as any).buckets || [];
      result.byCategory = buckets.map((bucket: any) => ({
        categoryId: bucket.key,
        categoryName: bucket.category_name?.buckets?.[0]?.key || 'Unknown',
        amount: bucket.amount_sum?.value || 0,
        count: bucket.doc_count || 0,
      }));
    }

    // Cache for 10 minutes
    await setCache(cacheKey, result, 600);

    return result;
  } catch (error) {
    logger.error('Report generation error', { error });
    throw error;
  }
};
