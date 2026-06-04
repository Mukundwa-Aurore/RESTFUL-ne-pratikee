const prisma = require('../config/database');
const { logActivity } = require('../services/activityLog.service');
const { broadcast } = require('../utils/socket');

exports.getAll = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, type, search } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (status) where.status = status;
    if (type) where.type = type;
    if (search) {
      where.OR = [
        { serialNumber: { contains: search, mode: 'insensitive' } },
        { location: { contains: search, mode: 'insensitive' } },
        { building: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [extinguishers, total] = await Promise.all([
      prisma.fireExtinguisher.findMany({
        where,
        skip,
        take: parseInt(limit),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.fireExtinguisher.count({ where }),
    ]);

    res.json({
      success: true,
      data: extinguishers,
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
    const extinguisher = await prisma.fireExtinguisher.findUnique({
      where: { id: req.params.id },
      include: {
        inspections: {
          orderBy: { scheduledDate: 'desc' },
          take: 5,
          include: { inspector: { select: { firstName: true, lastName: true } } },
        },
        maintenanceLogs: {
          orderBy: { maintenanceDate: 'desc' },
          take: 5,
          include: { performedBy: { select: { firstName: true, lastName: true } } },
        },
      },
    });

    if (!extinguisher) {
      return res.status(404).json({ success: false, error: 'Fire extinguisher not found' });
    }

    res.json({ success: true, data: extinguisher });
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  try {
    const {
      serialNumber, location, type, size, installationDate, expiryDate, status,
      building, floor, description, productName, stockQuantity, unitPrice, isForSale, lowStockThreshold,
    } = req.body;

    const existing = await prisma.fireExtinguisher.findUnique({ where: { serialNumber } });
    if (existing) {
      return res.status(400).json({ success: false, error: 'Serial number already exists' });
    }

    const extinguisher = await prisma.fireExtinguisher.create({
      data: {
        serialNumber,
        location,
        type,
        size,
        installationDate: new Date(installationDate),
        expiryDate: new Date(expiryDate),
        status: status || 'ACTIVE',
        building,
        floor,
        description,
        productName,
        stockQuantity: stockQuantity ?? 0,
        unitPrice: unitPrice ?? 0,
        isForSale: isForSale ?? false,
        lowStockThreshold: lowStockThreshold ?? 5,
      },
    });

    await logActivity({
      userId: req.user.id,
      action: 'EXTINGUISHER_CREATED',
      entityType: 'FireExtinguisher',
      entityId: extinguisher.id,
      details: `Registered extinguisher ${extinguisher.serialNumber}`,
    });

    broadcast('realtime:update', { type: 'extinguisher', data: extinguisher });

    res.status(201).json({
      success: true,
      message: 'Fire extinguisher registered successfully',
      data: extinguisher,
    });
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      serialNumber, location, type, size, installationDate, expiryDate, status,
      building, floor, description, productName, stockQuantity, unitPrice, isForSale, lowStockThreshold,
    } = req.body;

    const existing = await prisma.fireExtinguisher.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Fire extinguisher not found' });
    }

    const extinguisher = await prisma.fireExtinguisher.update({
      where: { id },
      data: {
        ...(serialNumber && { serialNumber }),
        ...(location && { location }),
        ...(type && { type }),
        ...(size && { size }),
        ...(installationDate && { installationDate: new Date(installationDate) }),
        ...(expiryDate && { expiryDate: new Date(expiryDate) }),
        ...(status && { status }),
        ...(building !== undefined && { building }),
        ...(floor !== undefined && { floor }),
        ...(description !== undefined && { description }),
        ...(productName !== undefined && { productName }),
        ...(stockQuantity !== undefined && { stockQuantity }),
        ...(unitPrice !== undefined && { unitPrice }),
        ...(isForSale !== undefined && { isForSale }),
        ...(lowStockThreshold !== undefined && { lowStockThreshold }),
      },
    });

    const statusChanged = status && status !== existing.status;

    await logActivity({
      userId: req.user.id,
      action: statusChanged ? 'STATUS_UPDATED' : 'EXTINGUISHER_UPDATED',
      entityType: 'FireExtinguisher',
      entityId: extinguisher.id,
      details: statusChanged
        ? `Status changed from ${existing.status} to ${status} for ${extinguisher.serialNumber}`
        : `Updated extinguisher ${extinguisher.serialNumber}`,
    });

    broadcast('realtime:update', { type: 'extinguisher_updated', data: extinguisher });

    res.json({ success: true, message: 'Fire extinguisher updated', data: extinguisher });
  } catch (error) {
    next(error);
  }
};

exports.delete = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await prisma.fireExtinguisher.findUnique({ where: { id } });
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Fire extinguisher not found' });
    }

    await prisma.fireExtinguisher.delete({ where: { id } });
    res.json({ success: true, message: 'Fire extinguisher deleted' });
  } catch (error) {
    next(error);
  }
};
