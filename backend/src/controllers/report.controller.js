const prisma = require('../config/database');
const { createObjectCsvStringifier } = require('csv-writer');
const { logActivity } = require('../services/activityLog.service');
const {
  generateInventoryPdf,
  generateInspectionsPdf,
  generateCompliancePdf,
  generateMaintenancePdf,
} = require('../services/pdf.service');

const VALID_REPORT_TYPES = ['inventory', 'inspections', 'compliance', 'maintenance'];

function parseReportType(type) {
  if (!type || !VALID_REPORT_TYPES.includes(type)) {
    const err = new Error('Valid report type is required');
    err.statusCode = 400;
    throw err;
  }
  return type;
}

async function buildPdfForType(type, generatedBy) {
  if (type === 'inventory') {
    const extinguishers = await prisma.fireExtinguisher.findMany({ orderBy: { serialNumber: 'asc' } });
    return generateInventoryPdf(extinguishers, generatedBy);
  }
  if (type === 'inspections') {
    const inspections = await prisma.inspection.findMany({
      include: {
        extinguisher: { select: { serialNumber: true } },
        inspector: { select: { firstName: true, lastName: true } },
      },
      orderBy: { scheduledDate: 'desc' },
    });
    return generateInspectionsPdf(inspections, generatedBy);
  }
  if (type === 'compliance') {
    const now = new Date();
    const expired = await prisma.fireExtinguisher.findMany({
      where: { expiryDate: { lt: now } },
      orderBy: { expiryDate: 'asc' },
    });
    const active = await prisma.fireExtinguisher.findMany({
      where: { status: 'ACTIVE', expiryDate: { gt: now } },
    });
    return generateCompliancePdf({ expired, active, generatedBy });
  }
  const logs = await prisma.maintenanceLog.findMany({
    include: {
      extinguisher: { select: { serialNumber: true } },
      performedBy: { select: { firstName: true, lastName: true } },
    },
    orderBy: { maintenanceDate: 'desc' },
  });
  return generateMaintenancePdf(logs, generatedBy);
}

async function buildCsvForType(type) {
  let csvContent = '';

  if (type === 'inventory') {
    const extinguishers = await prisma.fireExtinguisher.findMany();
    const csvStringifier = createObjectCsvStringifier({
      header: [
        { id: 'serialNumber', title: 'Serial Number' },
        { id: 'location', title: 'Location' },
        { id: 'type', title: 'Type' },
        { id: 'size', title: 'Size' },
        { id: 'status', title: 'Status' },
        { id: 'installationDate', title: 'Installation Date' },
        { id: 'expiryDate', title: 'Expiry Date' },
      ],
    });
    csvContent = csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(
      extinguishers.map((e) => ({
        ...e,
        installationDate: e.installationDate.toLocaleDateString(),
        expiryDate: e.expiryDate.toLocaleDateString(),
      }))
    );
  } else if (type === 'inspections') {
    const inspections = await prisma.inspection.findMany({
      include: {
        extinguisher: { select: { serialNumber: true } },
        inspector: { select: { firstName: true, lastName: true } },
      },
    });
    const csvStringifier = createObjectCsvStringifier({
      header: [
        { id: 'serialNumber', title: 'Extinguisher' },
        { id: 'inspector', title: 'Inspector' },
        { id: 'scheduledDate', title: 'Scheduled Date' },
        { id: 'status', title: 'Status' },
        { id: 'result', title: 'Result' },
      ],
    });
    csvContent = csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(
      inspections.map((i) => ({
        serialNumber: i.extinguisher.serialNumber,
        inspector: `${i.inspector.firstName} ${i.inspector.lastName}`,
        scheduledDate: i.scheduledDate.toLocaleDateString(),
        status: i.status,
        result: i.result || 'N/A',
      }))
    );
  } else if (type === 'maintenance') {
    const logs = await prisma.maintenanceLog.findMany({
      include: {
        extinguisher: { select: { serialNumber: true } },
        performedBy: { select: { firstName: true, lastName: true } },
      },
    });
    const csvStringifier = createObjectCsvStringifier({
      header: [
        { id: 'serialNumber', title: 'Extinguisher' },
        { id: 'actionTaken', title: 'Action Taken' },
        { id: 'maintenanceDate', title: 'Date' },
        { id: 'performedBy', title: 'Performed By' },
        { id: 'issues', title: 'Issues' },
      ],
    });
    csvContent = csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(
      logs.map((l) => ({
        serialNumber: l.extinguisher.serialNumber,
        actionTaken: l.actionTaken,
        maintenanceDate: l.maintenanceDate.toLocaleDateString(),
        performedBy: `${l.performedBy.firstName} ${l.performedBy.lastName}`,
        issues: l.issuesIdentified || 'None',
      }))
    );
  } else if (type === 'compliance') {
    const now = new Date();
    const expired = await prisma.fireExtinguisher.findMany({
      where: { expiryDate: { lt: now } },
      orderBy: { expiryDate: 'asc' },
    });
    const active = await prisma.fireExtinguisher.findMany({
      where: { status: 'ACTIVE', expiryDate: { gt: now } },
      orderBy: { serialNumber: 'asc' },
    });
    const csvStringifier = createObjectCsvStringifier({
      header: [
        { id: 'serialNumber', title: 'Serial Number' },
        { id: 'location', title: 'Location' },
        { id: 'status', title: 'Status' },
        { id: 'expiryDate', title: 'Expiry Date' },
        { id: 'compliance', title: 'Compliance' },
      ],
    });
    const rows = [
      ...expired.map((e) => ({
        serialNumber: e.serialNumber,
        location: e.location,
        status: e.status,
        expiryDate: e.expiryDate.toLocaleDateString(),
        compliance: 'NON_COMPLIANT',
      })),
      ...active.map((e) => ({
        serialNumber: e.serialNumber,
        location: e.location,
        status: e.status,
        expiryDate: e.expiryDate.toLocaleDateString(),
        compliance: 'COMPLIANT',
      })),
    ];
    csvContent = csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(rows);
  }

  if (!csvContent || csvContent.trim().length === 0) {
    const fallback = createObjectCsvStringifier({
      header: [{ id: 'message', title: 'Message' }],
    });
    csvContent = fallback.getHeaderString() + fallback.stringifyRecords([
      { message: 'No records found for this report' },
    ]);
  }

  return `\uFEFF${csvContent}`;
}

async function getAdminDashboard(now) {
  const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const [
    totalExtinguishers,
    activeExtinguishers,
    expiredExtinguishers,
    maintenanceExtinguishers,
    pendingInspections,
    completedInspections,
    overdueInspections,
    totalMaintenanceLogs,
    recentMaintenance,
    upcomingInspections,
    recentActivity,
    totalCustomers,
    pendingOrders,
    approvedOrders,
    rejectedOrders,
    deliveredOrders,
    expiringSoon,
    orderStatusGroups,
    inspectionGroups,
    lowStock,
  ] = await Promise.all([
    prisma.fireExtinguisher.count(),
    prisma.fireExtinguisher.count({ where: { status: 'ACTIVE' } }),
    prisma.fireExtinguisher.count({ where: { status: 'EXPIRED' } }),
    prisma.fireExtinguisher.count({ where: { status: 'MAINTENANCE' } }),
    prisma.inspection.count({ where: { status: 'PENDING' } }),
    prisma.inspection.count({ where: { status: 'COMPLETED' } }),
    prisma.inspection.count({ where: { status: 'PENDING', scheduledDate: { lt: now } } }),
    prisma.maintenanceLog.count(),
    prisma.maintenanceLog.findMany({
      take: 5,
      orderBy: { maintenanceDate: 'desc' },
      include: {
        extinguisher: { select: { serialNumber: true, location: true } },
        performedBy: { select: { firstName: true, lastName: true } },
      },
    }),
    prisma.inspection.findMany({
      where: { status: 'PENDING', scheduledDate: { gte: now } },
      take: 5,
      orderBy: { scheduledDate: 'asc' },
      include: {
        extinguisher: { select: { serialNumber: true, location: true } },
        inspector: { select: { firstName: true, lastName: true } },
      },
    }),
    prisma.activityLog.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { firstName: true, lastName: true, email: true, role: true } },
      },
    }),
    prisma.user.count({ where: { role: 'USER' } }),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.order.count({ where: { status: 'APPROVED' } }),
    prisma.order.count({ where: { status: 'REJECTED' } }),
    prisma.order.count({ where: { status: 'DELIVERED' } }),
    prisma.fireExtinguisher.count({
      where: { expiryDate: { gte: now, lte: thirtyDays } },
    }),
    prisma.order.groupBy({ by: ['status'], _count: true }),
    prisma.inspection.groupBy({ by: ['status'], _count: true }),
    prisma.fireExtinguisher.findMany({
      where: { isForSale: true, stockQuantity: { lte: 5 } },
      take: 5,
      select: { productName: true, serialNumber: true, stockQuantity: true },
    }),
  ]);

  return {
    role: 'ADMIN',
    summary: {
      totalExtinguishers,
      activeExtinguishers,
      expiredExtinguishers,
      maintenanceExtinguishers,
      pendingInspections,
      completedInspections,
      overdueInspections,
      totalMaintenanceLogs,
      totalCustomers,
      pendingOrders,
      approvedOrders,
      rejectedOrders,
      deliveredOrders,
      expiringSoon,
    },
    charts: {
      orders: orderStatusGroups.map((g) => ({ name: g.status, value: g._count })),
      inspections: inspectionGroups.map((g) => ({ name: g.status, value: g._count })),
      inventory: [
        { name: 'Active', value: activeExtinguishers },
        { name: 'Expired', value: expiredExtinguishers },
        { name: 'Maintenance', value: maintenanceExtinguishers },
      ],
    },
    lowStock,
    recentMaintenance,
    upcomingInspections,
    recentActivity,
  };
}

async function getInspectorDashboard(userId, now) {
  const inspectorFilter = { inspectorId: userId };

  const [
    pendingInspections,
    completedInspections,
    overdueInspections,
    upcomingInspections,
    recentMaintenance,
    totalExtinguishers,
    activeExtinguishers,
  ] = await Promise.all([
    prisma.inspection.count({ where: { ...inspectorFilter, status: 'PENDING' } }),
    prisma.inspection.count({ where: { ...inspectorFilter, status: 'COMPLETED' } }),
    prisma.inspection.count({
      where: { ...inspectorFilter, status: 'PENDING', scheduledDate: { lt: now } },
    }),
    prisma.inspection.findMany({
      where: { ...inspectorFilter, status: 'PENDING', scheduledDate: { gte: now } },
      take: 5,
      orderBy: { scheduledDate: 'asc' },
      include: {
        extinguisher: { select: { serialNumber: true, location: true } },
      },
    }),
    prisma.maintenanceLog.findMany({
      where: { performedById: userId },
      take: 5,
      orderBy: { maintenanceDate: 'desc' },
      include: {
        extinguisher: { select: { serialNumber: true, location: true } },
      },
    }),
    prisma.fireExtinguisher.count(),
    prisma.fireExtinguisher.count({ where: { status: 'ACTIVE' } }),
  ]);

  const inspectionChart = [
    { name: 'Pending', value: pendingInspections },
    { name: 'Completed', value: completedInspections },
    { name: 'Overdue', value: overdueInspections },
  ];

  return {
    role: 'INSPECTOR',
    summary: {
      pendingInspections,
      completedInspections,
      overdueInspections,
      totalExtinguishers,
      activeExtinguishers,
    },
    charts: { inspections: inspectionChart },
    upcomingInspections,
    recentMaintenance,
  };
}

async function getUserDashboard(userId, now) {
  const thirtyDays = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const [
    myOrders,
    pendingOrders,
    approvedOrders,
    deliveredOrders,
    myNotifications,
    expiringPurchases,
    orderChart,
  ] = await Promise.all([
    prisma.order.findMany({
      where: { customerId: userId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { items: { include: { extinguisher: true } } },
    }),
    prisma.order.count({ where: { customerId: userId, status: 'PENDING' } }),
    prisma.order.count({ where: { customerId: userId, status: 'APPROVED' } }),
    prisma.order.count({ where: { customerId: userId, status: 'DELIVERED' } }),
    prisma.notification.findMany({
      where: { userId },
      take: 5,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.order.findMany({
      where: { customerId: userId, status: { in: ['APPROVED', 'DELIVERED'] } },
      take: 5,
      include: { items: { include: { extinguisher: true } } },
    }),
    prisma.order.groupBy({
      by: ['status'],
      where: { customerId: userId },
      _count: true,
    }),
  ]);

  const myExtinguisherCount = expiringPurchases.reduce(
    (sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0),
    0
  );

  return {
    role: 'USER',
    summary: {
      myExtinguishers: myExtinguisherCount,
      pendingOrders,
      approvedOrders,
      deliveredOrders,
      totalOrders: myOrders.length,
    },
    charts: {
      orders: orderChart.map((g) => ({ name: g.status, value: g._count })),
    },
    myOrders,
    myNotifications,
    expiringReminders: expiringPurchases,
  };
}

exports.getDashboard = async (req, res, next) => {
  try {
    const now = new Date();
    const { role, id: userId } = req.user;

    let data;
    if (role === 'ADMIN') {
      data = await getAdminDashboard(now);
    } else if (role === 'INSPECTOR') {
      data = await getInspectorDashboard(userId, now);
    } else {
      data = await getUserDashboard(userId, now);
    }

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

exports.getInventoryReport = async (req, res, next) => {
  try {
    const { period } = req.query;
    let dateFilter = {};

    const now = new Date();
    if (period === 'daily') {
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      dateFilter = { createdAt: { gte: startOfDay } };
    } else if (period === 'monthly') {
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      dateFilter = { createdAt: { gte: startOfMonth } };
    } else if (period === 'yearly') {
      const startOfYear = new Date(now.getFullYear(), 0, 1);
      dateFilter = { createdAt: { gte: startOfYear } };
    }

    const [total, byType, byStatus, bySize, items] = await Promise.all([
      prisma.fireExtinguisher.count({ where: dateFilter }),
      prisma.fireExtinguisher.groupBy({
        by: ['type'],
        where: dateFilter,
        _count: true,
      }),
      prisma.fireExtinguisher.groupBy({
        by: ['status'],
        where: dateFilter,
        _count: true,
      }),
      prisma.fireExtinguisher.groupBy({
        by: ['size'],
        where: dateFilter,
        _count: true,
      }),
      prisma.fireExtinguisher.findMany({
        where: dateFilter,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    res.json({
      success: true,
      data: { total, byType, byStatus, bySize, items },
    });
  } catch (error) {
    next(error);
  }
};

exports.getInspectionReport = async (req, res, next) => {
  try {
    const now = new Date();

    const [pending, completed, overdue, inspections] = await Promise.all([
      prisma.inspection.count({ where: { status: 'PENDING' } }),
      prisma.inspection.count({ where: { status: 'COMPLETED' } }),
      prisma.inspection.count({
        where: { status: 'PENDING', scheduledDate: { lt: now } },
      }),
      prisma.inspection.findMany({
        include: {
          extinguisher: { select: { serialNumber: true, location: true } },
          inspector: { select: { firstName: true, lastName: true } },
        },
        orderBy: { scheduledDate: 'desc' },
        take: 50,
      }),
    ]);

    res.json({
      success: true,
      data: { pending, completed, overdue, inspections },
    });
  } catch (error) {
    next(error);
  }
};

exports.getComplianceReport = async (req, res, next) => {
  try {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

    const [expired, upcomingExpirations, compliant, nonCompliant] = await Promise.all([
      prisma.fireExtinguisher.findMany({
        where: { expiryDate: { lt: now } },
        orderBy: { expiryDate: 'asc' },
      }),
      prisma.fireExtinguisher.findMany({
        where: { expiryDate: { gte: now, lte: thirtyDaysFromNow } },
        orderBy: { expiryDate: 'asc' },
      }),
      prisma.fireExtinguisher.count({
        where: { status: 'ACTIVE', expiryDate: { gt: now } },
      }),
      prisma.fireExtinguisher.count({
        where: { OR: [{ status: 'EXPIRED' }, { expiryDate: { lt: now } }] },
      }),
    ]);

    res.json({
      success: true,
      data: {
        expired,
        upcomingExpirations,
        compliant,
        nonCompliant,
        complianceRate: compliant + nonCompliant > 0
          ? ((compliant / (compliant + nonCompliant)) * 100).toFixed(1)
          : 100,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getMaintenanceReport = async (req, res, next) => {
  try {
    const [total, recentActivities, frequency] = await Promise.all([
      prisma.maintenanceLog.count(),
      prisma.maintenanceLog.findMany({
        take: 20,
        orderBy: { maintenanceDate: 'desc' },
        include: {
          extinguisher: { select: { serialNumber: true, location: true } },
          performedBy: { select: { firstName: true, lastName: true } },
        },
      }),
      prisma.maintenanceLog.groupBy({
        by: ['extinguisherId'],
        _count: true,
        orderBy: { _count: { extinguisherId: 'desc' } },
        take: 10,
      }),
    ]);

    res.json({
      success: true,
      data: { total, recentActivities, frequency },
    });
  } catch (error) {
    next(error);
  }
};

exports.exportPdf = async (req, res, next) => {
  try {
    const type = parseReportType(req.query.type);
    const generatedBy = `${req.user.firstName} ${req.user.lastName}`;
    const pdfBuffer = await buildPdfForType(type, generatedBy);

    if (!pdfBuffer || !Buffer.isBuffer(pdfBuffer) || pdfBuffer.length < 100) {
      return res.status(500).json({ success: false, error: 'Failed to generate PDF report' });
    }
    if (pdfBuffer.slice(0, 5).toString() !== '%PDF-') {
      return res.status(500).json({ success: false, error: 'PDF generation returned invalid data' });
    }

    const filename = `tzw-${type}-report-${Date.now()}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Cache-Control', 'no-store');
    res.send(pdfBuffer);

    logActivity({
      userId: req.user.id,
      action: 'PDF_EXPORTED',
      entityType: 'Report',
      details: `${type} report exported as PDF`,
      metadata: { reportType: type },
    }).catch((err) => console.error('[PDF export] activity log failed:', err.message));
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, error: error.message });
    }
    next(error);
  }
};

/** JSON + base64 export — reliable for browser downloads through dev proxy */
exports.exportDownload = async (req, res, next) => {
  try {
    const { format } = req.query;
    const type = parseReportType(req.query.type);

    if (!format || !['pdf', 'csv'].includes(format)) {
      return res.status(400).json({ success: false, error: 'Format must be pdf or csv' });
    }

    const generatedBy = `${req.user.firstName} ${req.user.lastName}`;
    let buffer;
    let mimeType;
    let extension;

    if (format === 'pdf') {
      buffer = await buildPdfForType(type, generatedBy);
      if (!buffer?.length || buffer.slice(0, 5).toString() !== '%PDF-') {
        return res.status(500).json({ success: false, error: 'Failed to generate PDF report' });
      }
      mimeType = 'application/pdf';
      extension = 'pdf';
    } else {
      buffer = Buffer.from(await buildCsvForType(type), 'utf8');
      mimeType = 'text/csv;charset=utf-8';
      extension = 'csv';
    }

    const filename = `tzw-${type}-report-${Date.now()}.${extension}`;

    await logActivity({
      userId: req.user.id,
      action: format === 'pdf' ? 'PDF_EXPORTED' : 'CSV_EXPORTED',
      entityType: 'Report',
      details: `${type} report exported as ${format.toUpperCase()}`,
      metadata: { reportType: type, format },
    }).catch((err) => console.error('[Export] activity log failed:', err.message));

    res.json({
      success: true,
      data: {
        filename,
        mimeType,
        size: buffer.length,
        contentBase64: buffer.toString('base64'),
      },
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, error: error.message });
    }
    next(error);
  }
};

exports.exportCsv = async (req, res, next) => {
  try {
    const type = parseReportType(req.query.type);
    const csvContent = await buildCsvForType(type);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename=tzw-${type}-report.csv`);
    res.setHeader('Cache-Control', 'no-store');
    res.send(csvContent);
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, error: error.message });
    }
    next(error);
  }
};
