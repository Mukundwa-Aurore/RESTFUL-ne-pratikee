const prisma = require('../config/database');
const { parsePagination } = require('../utils/pagination');

exports.getAll = async (req, res, next) => {
  try {
    const { action } = req.query;
    const { page, limit, skip, meta } = parsePagination(req.query, { defaultLimit: 15, maxLimit: 100 });
    const where = action ? { action: { contains: action, mode: 'insensitive' } } : {};

    const [logs, total] = await Promise.all([
      prisma.activityLog.findMany({
        where,
        include: {
          user: {
            select: { id: true, firstName: true, lastName: true, email: true, role: true },
          },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.activityLog.count({ where }),
    ]);

    res.json({
      success: true,
      data: logs,
      pagination: meta(total),
    });
  } catch (error) {
    next(error);
  }
};
