import { Router, Response } from 'express';
import prisma from '../db/client';
import {
  ICreateCategoryRequest,
  IUpdateCategoryRequest,
  IApiResponse,
  ICategory,
  IRequest,
} from '../types';
import { extractUserId } from '../middleware/auth.middleware';
import { logger } from '../utils/logger';

const router = Router();

router.use(extractUserId);

router.post('/', async (req: IRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const data: ICreateCategoryRequest = req.body;

    if (!data.name || data.name.trim() === '') {
      res.status(400).json({
        success: false,
        error: 'Category name is required',
      } as IApiResponse);
      return;
    }

    const category = await prisma.category.create({
      data: {
        userId,
        name: data.name.trim(),
        color: data.color || null,
        icon: data.icon || null,
      },
    });

    const response: IApiResponse<ICategory> = {
      success: true,
      data: category as unknown as ICategory,
    };

    res.status(201).json(response);
  } catch (error: any) {
    if (error.code === 'P2002') {
      res.status(409).json({
        success: false,
        error: 'Category with this name already exists',
      } as IApiResponse);
      return;
    }
    logger.error('Create category error', { error });
    res.status(500).json({
      success: false,
      error: 'Failed to create category',
    } as IApiResponse);
  }
});

router.get('/', async (req: IRequest, res: Response) => {
  try {
    const userId = req.userId!;

    const categories = await prisma.category.findMany({
      where: { userId },
      orderBy: {
        name: 'asc',
      },
    });

    const response: IApiResponse<ICategory[]> = {
      success: true,
      data: categories as unknown as ICategory[],
    };

    res.json(response);
  } catch (error) {
    logger.error('Get categories error', { error });
    res.status(500).json({
      success: false,
      error: 'Failed to fetch categories',
    } as IApiResponse);
  }
});

router.get('/:id', async (req: IRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;

    const category = await prisma.category.findFirst({
      where: {
        id,
        userId,
      },
    });

    if (!category) {
      res.status(404).json({
        success: false,
        error: 'Category not found',
      } as IApiResponse);
      return;
    }

    const response: IApiResponse<ICategory> = {
      success: true,
      data: category as unknown as ICategory,
    };

    res.json(response);
  } catch (error) {
    logger.error('Get category error', { error });
    res.status(500).json({
      success: false,
      error: 'Failed to fetch category',
    } as IApiResponse);
  }
});

router.put('/:id', async (req: IRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const data: IUpdateCategoryRequest = req.body;

    const existingCategory = await prisma.category.findFirst({
      where: { id, userId },
    });

    if (!existingCategory) {
      res.status(404).json({
        success: false,
        error: 'Category not found',
      } as IApiResponse);
      return;
    }

    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name.trim();
    if (data.color !== undefined) updateData.color = data.color || null;
    if (data.icon !== undefined) updateData.icon = data.icon || null;

    const category = await prisma.category.update({
      where: { id },
      data: updateData,
    });

    const response: IApiResponse<ICategory> = {
      success: true,
      data: category as unknown as ICategory,
    };

    res.json(response);
  } catch (error: any) {
    if (error.code === 'P2002') {
      res.status(409).json({
        success: false,
        error: 'Category with this name already exists',
      } as IApiResponse);
      return;
    }
    logger.error('Update category error', { error });
    res.status(500).json({
      success: false,
      error: 'Failed to update category',
    } as IApiResponse);
  }
});

router.delete('/:id', async (req: IRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;

    const existingCategory = await prisma.category.findFirst({
      where: { id, userId },
    });

    if (!existingCategory) {
      res.status(404).json({
        success: false,
        error: 'Category not found',
      } as IApiResponse);
      return;
    }

    await prisma.category.delete({
      where: { id },
    });

    const response: IApiResponse = {
      success: true,
      message: 'Category deleted successfully',
    };

    res.json(response);
  } catch (error) {
    logger.error('Delete category error', { error });
    res.status(500).json({
      success: false,
      error: 'Failed to delete category',
    } as IApiResponse);
  }
});

export default router;
