import { Client } from '@elastic/elasticsearch';
import { logger } from '../utils/logger';

const ELASTICSEARCH_URL = process.env.ELASTICSEARCH_URL || 'http://localhost:9200';

export const esClient = new Client({
  node: ELASTICSEARCH_URL,
});

export const INDEX_NAME = 'expenses';

export const initializeIndex = async (): Promise<void> => {
  try {
    const exists = await esClient.indices.exists({ index: INDEX_NAME });

    if (!exists) {
      await esClient.indices.create({
        index: INDEX_NAME,
        body: {
          mappings: {
            properties: {
              id: { type: 'keyword' },
              userId: { type: 'keyword' },
              amount: { type: 'double' },
              description: { type: 'text' },
              categoryId: { type: 'keyword' },
              categoryName: { type: 'keyword' },
              date: { type: 'date' },
              receiptUrl: { type: 'keyword' },
              createdAt: { type: 'date' },
              updatedAt: { type: 'date' },
            },
          },
        },
      });
      logger.info('Elasticsearch index created', { index: INDEX_NAME });
    }
  } catch (error) {
    logger.error('Error initializing Elasticsearch index', { error });
    throw error;
  }
};
