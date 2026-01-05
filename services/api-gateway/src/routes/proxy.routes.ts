import { Router } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

const EXPENSE_SERVICE_URL = process.env.EXPENSE_SERVICE_URL || 'http://expense-service:3001';
const OCR_SERVICE_URL = process.env.OCR_SERVICE_URL || 'http://ocr-service:3002';
const SEARCH_SERVICE_URL = process.env.SEARCH_SERVICE_URL || 'http://search-service:3003';

// Proxy to Expense Service
router.use(
  '/expenses',
  authenticateToken,
  createProxyMiddleware({
    target: EXPENSE_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
      '^/api/expenses': '/expenses',
    },
    onProxyReq: (proxyReq, req) => {
      // Forward user ID to downstream service
      if (req.user) {
        proxyReq.setHeader('X-User-Id', req.user.userId);
      }
    },
  })
);

router.use(
  '/categories',
  authenticateToken,
  createProxyMiddleware({
    target: EXPENSE_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
      '^/api/categories': '/categories',
    },
    onProxyReq: (proxyReq, req) => {
      if (req.user) {
        proxyReq.setHeader('X-User-Id', req.user.userId);
      }
    },
  })
);

// Proxy to OCR Service
router.use(
  '/ocr',
  authenticateToken,
  createProxyMiddleware({
    target: OCR_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
      '^/api/ocr': '/ocr',
    },
    onProxyReq: (proxyReq, req) => {
      if (req.user) {
        proxyReq.setHeader('X-User-Id', req.user.userId);
      }
    },
  })
);

// Proxy to Search Service
router.use(
  '/search',
  authenticateToken,
  createProxyMiddleware({
    target: SEARCH_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
      '^/api/search': '/search',
    },
    onProxyReq: (proxyReq, req) => {
      if (req.user) {
        proxyReq.setHeader('X-User-Id', req.user.userId);
      }
    },
  })
);

router.use(
  '/reports',
  authenticateToken,
  createProxyMiddleware({
    target: SEARCH_SERVICE_URL,
    changeOrigin: true,
    pathRewrite: {
      '^/api/reports': '/reports',
    },
    onProxyReq: (proxyReq, req) => {
      if (req.user) {
        proxyReq.setHeader('X-User-Id', req.user.userId);
      }
    },
  })
);

export default router;
