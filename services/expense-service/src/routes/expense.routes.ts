import { Router, Response } from 'express';
import prisma from '../db/client';
import {
  ICreateExpenseRequest,
  IUpdateExpenseRequest,
  IExpenseQueryParams,
  IApiResponse,
  IPaginatedResponse,
  IExpense,
  IRequest,
} from '../types';
import { extractUserId } from '../middleware/auth.middleware';
import { logger } from '../utils/logger';

const router = Router();

router.use(extractUserId);

router.post('/', async (req: IRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const data: ICreateExpenseRequest = req.body;

    if (!data.amount || data.amount <= 0) {
      res.status(400).json({
        success: false,
        error: 'Amount is required and must be greater than 0',
      } as IApiResponse);
      return;
    }

    const expense = await prisma.expense.create({
      data: {
        userId,
        amount: data.amount,
        description: data.description,
        categoryId: data.categoryId || null,
        date: data.date ? new Date(data.date) : new Date(),
        receiptUrl: data.receiptUrl || null,
      },
      include: {
        category: true,
      },
    });

    const response: IApiResponse<IExpense> = {
      success: true,
      data: expense as unknown as IExpense,
    };

    res.status(201).json(response);
  } catch (error) {
    logger.error('Create expense error', { error });
    res.status(500).json({
      success: false,
      error: 'Failed to create expense',
    } as IApiResponse);
  }
});

router.get('/', async (req: IRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const query = req.query as unknown as IExpenseQueryParams;

    const page = Math.max(1, parseInt(query.page?.toString() || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(query.limit?.toString() || '20', 10)));
    const skip = (page - 1) * limit;

    const where: any = { userId };

    if (query.categoryId) {
      where.categoryId = query.categoryId;
    }

    if (query.startDate || query.endDate) {
      where.date = {};
      if (query.startDate) {
        where.date.gte = new Date(query.startDate);
      }
      if (query.endDate) {
        where.date.lte = new Date(query.endDate);
      }
    }

    if (query.minAmount !== undefined || query.maxAmount !== undefined) {
      where.amount = {};
      if (query.minAmount !== undefined) {
        where.amount.gte = query.minAmount;
      }
      if (query.maxAmount !== undefined) {
        where.amount.lte = query.maxAmount;
      }
    }

    const [expenses, total] = await Promise.all([
      prisma.expense.findMany({
        where,
        include: {
          category: true,
        },
        orderBy: {
          date: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.expense.count({ where }),
    ]);

    const response: IApiResponse<IPaginatedResponse<IExpense>> = {
      success: true,
      data: {
        items: expenses as unknown as IExpense[],
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };

    res.json(response);
  } catch (error) {
    logger.error('Get expenses error', { error });
    res.status(500).json({
      success: false,
      error: 'Failed to fetch expenses',
    } as IApiResponse);
  }
});

router.get('/:id', async (req: IRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;

    const expense = await prisma.expense.findFirst({
      where: {
        id,
        userId,
      },
      include: {
        category: true,
      },
    });

    if (!expense) {
      res.status(404).json({
        success: false,
        error: 'Expense not found',
      } as IApiResponse);
      return;
    }

    const response: IApiResponse<IExpense> = {
      success: true,
      data: expense as unknown as IExpense,
    };

    res.json(response);
  } catch (error) {
    logger.error('Get expense error', { error });
    res.status(500).json({
      success: false,
      error: 'Failed to fetch expense',
    } as IApiResponse);
  }
});

router.put('/:id', async (req: IRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;
    const data: IUpdateExpenseRequest = req.body;

    const existingExpense = await prisma.expense.findFirst({
      where: { id, userId },
    });

    if (!existingExpense) {
      res.status(404).json({
        success: false,
        error: 'Expense not found',
      } as IApiResponse);
      return;
    }

    const updateData: any = {};
    if (data.amount !== undefined) updateData.amount = data.amount;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.categoryId !== undefined) updateData.categoryId = data.categoryId || null;
    if (data.date !== undefined) updateData.date = new Date(data.date);
    if (data.receiptUrl !== undefined) updateData.receiptUrl = data.receiptUrl || null;

    const expense = await prisma.expense.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
      },
    });

    const response: IApiResponse<IExpense> = {
      success: true,
      data: expense as unknown as IExpense,
    };

    res.json(response);
  } catch (error) {
    logger.error('Update expense error', { error });
    res.status(500).json({
      success: false,
      error: 'Failed to update expense',
    } as IApiResponse);
  }
});

router.delete('/:id', async (req: IRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { id } = req.params;

    const existingExpense = await prisma.expense.findFirst({
      where: { id, userId },
    });

    if (!existingExpense) {
      res.status(404).json({
        success: false,
        error: 'Expense not found',
      } as IApiResponse);
      return;
    }

    await prisma.expense.delete({
      where: { id },
    });

    const response: IApiResponse = {
      success: true,
      message: 'Expense deleted successfully',
    };

    res.json(response);
  } catch (error) {
    logger.error('Delete expense error', { error });
    res.status(500).json({
      success: false,
      error: 'Failed to delete expense',
    } as IApiResponse);
  }
});

export default router;
