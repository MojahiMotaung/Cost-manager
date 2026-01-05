import { Router, Request, Response } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { ILoginRequest, IRegisterRequest, IAuthResponse, IApiResponse } from '../types';
import { logger } from '../utils/logger';
import { authRateLimiter } from '../middleware/rateLimit.middleware';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'default-secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

// In-memory user store (replace with database in production)
const users: Array<{ id: string; email: string; password: string }> = [];

router.post('/register', authRateLimiter, async (req: Request, res: Response) => {
  try {
    const { email, password }: IRegisterRequest = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        error: 'Email and password are required',
      } as IApiResponse);
      return;
    }

    // Check if user exists
    if (users.find((u) => u.email === email)) {
      res.status(409).json({
        success: false,
        error: 'User already exists',
      } as IApiResponse);
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    users.push({
      id: userId,
      email,
      password: hashedPassword,
    });

    // Generate tokens
    const accessToken = jwt.sign({ userId, email }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });
    const refreshToken = jwt.sign({ userId, email }, JWT_SECRET, {
      expiresIn: JWT_REFRESH_EXPIRES_IN,
    });

    logger.info('User registered', { userId, email });

    const response: IApiResponse<IAuthResponse> = {
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: {
          id: userId,
          email,
        },
      },
    };

    res.status(201).json(response);
  } catch (error) {
    logger.error('Registration error', { error });
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    } as IApiResponse);
  }
});

router.post('/login', authRateLimiter, async (req: Request, res: Response) => {
  try {
    const { email, password }: ILoginRequest = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        error: 'Email and password are required',
      } as IApiResponse);
      return;
    }

    const user = users.find((u) => u.email === email);
    if (!user) {
      res.status(401).json({
        success: false,
        error: 'Invalid credentials',
      } as IApiResponse);
      return;
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      res.status(401).json({
        success: false,
        error: 'Invalid credentials',
      } as IApiResponse);
      return;
    }

    // Generate tokens
    const accessToken = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });
    const refreshToken = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: JWT_REFRESH_EXPIRES_IN,
    });

    logger.info('User logged in', { userId: user.id, email });

    const response: IApiResponse<IAuthResponse> = {
      success: true,
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          email: user.email,
        },
      },
    };

    res.json(response);
  } catch (error) {
    logger.error('Login error', { error });
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    } as IApiResponse);
  }
});

router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      res.status(400).json({
        success: false,
        error: 'Refresh token required',
      } as IApiResponse);
      return;
    }

    try {
      const decoded = jwt.verify(refreshToken, JWT_SECRET) as { userId: string; email: string };

      const accessToken = jwt.sign({ userId: decoded.userId, email: decoded.email }, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN,
      });

      const response: IApiResponse<{ accessToken: string }> = {
        success: true,
        data: { accessToken },
      };

      res.json(response);
    } catch (error) {
      res.status(403).json({
        success: false,
        error: 'Invalid or expired refresh token',
      } as IApiResponse);
    }
  } catch (error) {
    logger.error('Token refresh error', { error });
    res.status(500).json({
      success: false,
      error: 'Internal server error',
    } as IApiResponse);
  }
});

export default router;
