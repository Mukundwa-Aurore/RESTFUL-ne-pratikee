const prisma = require('../config/database');
const { logActivity } = require('../services/activityLog.service');
const { broadcast } = require('../utils/socket');

exports.getAll = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, extinguisherId } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (extinguisherId) where.extinguisherId = extinguisherId;

    const [logs, total] = await Promise.all([
      prisma.maintenanceLog.findMany({
        where,
        include: {
          extinguisher: { select: { serialNumber: true, location: true, type: true } },
          performedBy: { select: { firstName: true, lastName: true } },
        },
        skip,
        take: parseInt(limit),
        orderBy: { maintenanceDate: 'desc' },
      }),
      prisma.maintenanceLog.count({ where }),
    ]);

    res.json({
      success: true,
      data: logs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const log = await prisma.maintenanceLog.findUnique({
      where: { id: req.params.id },
      include: {
        extinguisher: true,
        performedBy: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    if (!log) {
      return res.status(404).json({ success: false, error: 'Maintenance log not found' });
    }

    res.json({ success: true, data: log });
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { extinguisherId, actionTaken, maintenanceDate, issuesIdentified, notes, recommendations } = req.body;

    // Verify extinguisher exists
    const extinguisher = await prisma.fireExtinguisher.findUnique({ where: { id: extinguisherId } });
    if (!extinguisher) {
      return res.status(404).json({ success: false, error: 'Fire extinguisher not found' });
    }

    const log = await prisma.maintenanceLog.create({
      data: {
        extinguisherId,
        performedById: req.user.id,
        actionTaken,
        maintenanceDate: new Date(maintenanceDate),
        issuesIdentified,
        notes,
        recommendations,
      },
      include: {
        extinguisher: { select: { serialNumber: true, location: true } },
        performedBy: { select: { firstName: true, lastName: true } },
      },
    });

    if (issuesIdentified) {
      await prisma.fireExtinguisher.update({
        where: { id: extinguisherId },
        data: { status: 'MAINTENANCE' },
      });
    }

    await logActivity({
      userId: req.user.id,
      action: 'MAINTENANCE_LOGGED',
      entityType: 'MaintenanceLog',
      entityId: log.id,
      details: `Maintenance logged for ${log.extinguisher.serialNumber}: ${actionTaken}`,
    });

    broadcast('realtime:update', { type: 'maintenance', data: log });

    res.status(201).json({
      success: true,
      message: 'Maintenance activity logged successfully',
      data: log,
    });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { actionTaken, maintenanceDate, issuesIdentified, notes, recommendations } = req.body;

    const existing = await prisma.maintenanceLog.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Maintenance log not found' });
    }

    const log = await prisma.maintenanceLog.update({
      where: { id },
      data: {
        ...(actionTaken && { actionTaken }),
        ...(maintenanceDate && { maintenanceDate: new Date(maintenanceDate) }),
        ...(issuesIdentified !== undefined && { issuesIdentified }),
        ...(notes !== undefined && { notes }),
        ...(recommendations !== undefined && { recommendations }),
      },
    });

    res.json({ success: true, message: 'Maintenance log updated', data: log });
  } catch (error) {
    next(error);
  }
};

exports.delete = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await prisma.maintenanceLog.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Maintenance log not found' });
    }

    await prisma.maintenanceLog.delete({ where: { id } });
    res.json({ success: true, message: 'Maintenance log deleted' });
  } catch (error) {
    next(error);
  }
};
