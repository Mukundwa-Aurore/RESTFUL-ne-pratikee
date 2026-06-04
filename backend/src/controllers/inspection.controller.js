const prisma = require('../config/database');
const { logActivity } = require('../services/activityLog.service');
const { createNotification } = require('../services/notification.service');
const { broadcast } = require('../utils/socket');

exports.getAll = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (status) where.status = status;

    if (req.user.role === 'INSPECTOR') {
      where.inspectorId = req.user.id;
    } else if (req.user.role === 'USER') {
      where.requestedById = req.user.id;
    }

    const [inspections, total] = await Promise.all([
      prisma.inspection.findMany({
        where,
        include: {
          extinguisher: { select: { serialNumber: true, location: true, type: true } },
          inspector: { select: { firstName: true, lastName: true, email: true } },
        },
        skip,
        take: parseInt(limit),
        orderBy: { scheduledDate: 'desc' },
      }),
      prisma.inspection.count({ where }),
    ]);

    res.json({
      success: true,
      data: inspections,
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
    const inspection = await prisma.inspection.findUnique({
      where: { id: req.params.id },
      include: {
        extinguisher: true,
        inspector: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });

    if (!inspection) {
      return res.status(404).json({ success: false, error: 'Inspection not found' });
    }

    res.json({ success: true, data: inspection });
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const { extinguisherId, inspectorId, scheduledDate, scheduledTime, notes } = req.body;

    // Verify extinguisher exists
    const extinguisher = await prisma.fireExtinguisher.findUnique({ where: { id: extinguisherId } });
    if (!extinguisher) {
      return res.status(404).json({ success: false, error: 'Fire extinguisher not found' });
    }

    // Verify inspector exists and has correct role
    const inspector = await prisma.user.findUnique({ where: { id: inspectorId } });
    if (!inspector || (inspector.role !== 'INSPECTOR' && inspector.role !== 'ADMIN')) {
      return res.status(400).json({ success: false, error: 'Invalid inspector' });
    }

    const createData = {
      extinguisherId,
      inspectorId,
      scheduledDate: new Date(scheduledDate),
      scheduledTime,
      notes,
    };
    if (req.user.role === 'USER') {
      createData.requestedById = req.user.id;
    }

    const inspection = await prisma.inspection.create({
      data: createData,
      include: {
        extinguisher: { select: { serialNumber: true, location: true } },
        inspector: { select: { firstName: true, lastName: true } },
      },
    });

    await createNotification({
      userId: inspectorId,
      title: 'New Inspection Scheduled',
      message: `Inspection scheduled for ${extinguisher.serialNumber} at ${extinguisher.location} on ${scheduledDate} at ${scheduledTime}`,
      type: 'INSPECTION',
    });

    await logActivity({
      userId: req.user.id,
      action: 'INSPECTION_SCHEDULED',
      entityType: 'Inspection',
      entityId: inspection.id,
      details: `Inspection scheduled for ${extinguisher.serialNumber}`,
    });

    broadcast('realtime:update', { type: 'inspection', data: inspection });

    res.status(201).json({
      success: true,
      message: 'Inspection scheduled successfully',
      data: inspection,
    });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { scheduledDate, scheduledTime, notes, status } = req.body;

    const existing = await prisma.inspection.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Inspection not found' });
    }

    const inspection = await prisma.inspection.update({
      where: { id },
      data: {
        ...(scheduledDate && { scheduledDate: new Date(scheduledDate) }),
        ...(scheduledTime && { scheduledTime }),
        ...(notes !== undefined && { notes }),
        ...(status && { status }),
      },
    });

    res.json({ success: true, message: 'Inspection updated', data: inspection });
  } catch (error) {
    next(error);
  }
};

exports.complete = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { result, notes } = req.body;

    const existing = await prisma.inspection.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Inspection not found' });
    }

    if (
      req.user.role === 'INSPECTOR' &&
      existing.inspectorId !== req.user.id
    ) {
      return res.status(403).json({ success: false, error: 'You can only complete inspections assigned to you' });
    }

    const inspection = await prisma.inspection.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        completedDate: new Date(),
        result,
        notes,
      },
      include: {
        extinguisher: { select: { serialNumber: true } },
      },
    });

    await logActivity({
      userId: req.user.id,
      action: 'INSPECTION_COMPLETED',
      entityType: 'Inspection',
      entityId: inspection.id,
      details: `Inspection completed for ${inspection.extinguisher.serialNumber} — Result: ${result || 'N/A'}`,
    });

    broadcast('realtime:update', { type: 'inspection_completed', data: inspection });

    res.json({ success: true, message: 'Inspection completed', data: inspection });
  } catch (error) {
    next(error);
  }
};

exports.delete = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await prisma.inspection.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Inspection not found' });
    }

    await prisma.inspection.delete({ where: { id } });
    res.json({ success: true, message: 'Inspection deleted' });
  } catch (error) {
    next(error);
  }
};
