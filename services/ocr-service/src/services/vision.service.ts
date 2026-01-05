import { ImageAnnotatorClient } from '@google-cloud/vision';
import { IOcrResult } from '../types';
import { logger } from '../utils/logger';

const visionClient = new ImageAnnotatorClient({
  keyFilename: process.env.GOOGLE_CLOUD_KEYFILE,
  projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
});

export const processReceipt = async (imageBuffer: Buffer): Promise<IOcrResult> => {
  try {
    const [result] = await visionClient.textDetection({
      image: { content: imageBuffer },
    });

    const detections = result.textAnnotations;
    if (!detections || detections.length === 0) {
      throw new Error('No text detected in image');
    }

    const fullText = detections[0].description || '';
    const confidence = detections[0].confidence || 0;

    // Parse receipt data
    const parsedData = parseReceiptText(fullText);

    return {
      text: fullText,
      amount: parsedData.amount,
      date: parsedData.date,
      merchant: parsedData.merchant,
      items: parsedData.items,
      confidence,
    };
  } catch (error) {
    logger.error('Vision API error', { error });
    throw error;
  }
};

const parseReceiptText = (text: string): {
  amount?: number;
  date?: string;
  merchant?: string;
  items?: Array<{ description: string; amount: number }>;
} => {
  const lines = text.split('\n').map((line) => line.trim()).filter((line) => line.length > 0);

  let merchant: string | undefined;
  let amount: number | undefined;
  let date: string | undefined;
  const items: Array<{ description: string; amount: number }> = [];

  // Find merchant (usually first line or contains common patterns)
  if (lines.length > 0) {
    merchant = lines[0];
  }

  // Find amount (look for patterns like $XX.XX, TOTAL, etc.)
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i].toUpperCase();
    const amountMatch = line.match(/\$?(\d+\.\d{2})/);
    if (amountMatch && (line.includes('TOTAL') || line.includes('AMOUNT') || i === lines.length - 1)) {
      amount = parseFloat(amountMatch[1]);
      break;
    }
  }

  // Find date (look for date patterns)
  const datePattern = /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/;
  for (const line of lines) {
    const match = line.match(datePattern);
    if (match) {
      date = match[1];
      break;
    }
  }

  // Simple item extraction (can be improved)
  for (const line of lines) {
    const itemAmountMatch = line.match(/\$?(\d+\.\d{2})$/);
    if (itemAmountMatch && !line.toUpperCase().includes('TOTAL')) {
      const itemAmount = parseFloat(itemAmountMatch[1]);
      const description = line.replace(/\$?\d+\.\d{2}$/, '').trim();
      if (description) {
        items.push({ description, amount: itemAmount });
      }
    }
  }

  return { amount, date, merchant, items: items.length > 0 ? items : undefined };
};
