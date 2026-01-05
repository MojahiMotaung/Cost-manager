import { Router, Response } from 'express';
import multer from 'multer';
import { processReceipt } from '../services/vision.service';
import { receiptsProcessedTotal } from '../utils/metrics';
import { extractUserId, IRequest } from '../middleware/auth.middleware';
import { IOcrResponse, IApiResponse } from '../types';
import { logger } from '../utils/logger';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (_req, file, cb) => {
    const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.'));
    }
  },
});

router.use(extractUserId);

router.post('/process', upload.single('image'), async (req: IRequest, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({
        success: false,
        error: 'Image file is required',
      } as IApiResponse);
      return;
    }

    const result = await processReceipt(req.file.buffer);

    receiptsProcessedTotal.inc({ status: 'success' });

    const response: IApiResponse<IOcrResponse> = {
      success: true,
      data: {
        success: true,
        data: result,
      },
    };

    res.json(response);
  } catch (error: any) {
    receiptsProcessedTotal.inc({ status: 'error' });
    logger.error('OCR processing error', { error: error.message });

    const response: IApiResponse<IOcrResponse> = {
      success: false,
      error: error.message || 'Failed to process receipt',
      data: {
        success: false,
        error: error.message || 'Failed to process receipt',
      },
    };

    res.status(500).json(response);
  }
});

export default router;
