const prisma = require('../config/database');
const { parsePagination } = require('../utils/pagination');
const { logActivity } = require('../services/activityLog.service');
const { createNotification, notifyAdmins } = require('../services/notification.service');
const {
  sendOrderStatusEmail,
  sendOrderSubmittedEmail,
  sendNewOrderAdminEmail,
} = require('../services/email.service');
const { broadcast } = require('../utils/socket');

function generateOrderNumber() {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ORD-${ts}-${rand}`;
}

exports.getCatalog = async (req, res, next) => {
  try {
    const products = await prisma.fireExtinguisher.findMany({
      where: { isForSale: true, stockQuantity: { gt: 0 } },
      orderBy: { productName: 'asc' },
    });
    res.json({ success: true, data: products });
  } catch (error) {
    next(error);
  }
};

exports.getMyOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const { page, limit, skip, meta } = parsePagination(req.query, { defaultLimit: 10, maxLimit: 50 });
    const where = {
      ...(req.user.role === 'USER' ? { customerId: req.user.id } : {}),
      ...(status ? { status } : {}),
    };

    const include = {
      items: { include: { extinguisher: { select: { serialNumber: true, productName: true, type: true } } } },
      customer: { select: { firstName: true, lastName: true, email: true } },
    };

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.order.count({ where }),
    ]);

    res.json({ success: true, data: orders, pagination: meta(total) });
  } catch (error) {
    next(error);
  }
};

exports.getAllOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const { page, limit, skip, meta } = parsePagination(req.query, { defaultLimit: 10, maxLimit: 50 });
    const where = status ? { status } : {};

    const include = {
      items: { include: { extinguisher: true } },
      customer: { select: { firstName: true, lastName: true, email: true } },
    };

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.order.count({ where }),
    ]);

    res.json({ success: true, data: orders, pagination: meta(total) });
  } catch (error) {
    next(error);
  }
};

exports.placeOrder = async (req, res, next) => {
  try {
    const { remarks } = req.body;

    const cartItems = await prisma.cartItem.findMany({
      where: { userId: req.user.id },
      include: { extinguisher: true },
    });

    if (!cartItems.length) {
      return res.status(400).json({ success: false, error: 'Cart is empty' });
    }

    for (const item of cartItems) {
      if (!item.extinguisher.isForSale) {
        return res.status(400).json({ success: false, error: `${item.extinguisher.productName || item.extinguisher.serialNumber} is not available for sale` });
      }
      if (item.quantity > item.extinguisher.stockQuantity) {
        return res.status(400).json({
          success: false,
          error: `Insufficient stock for ${item.extinguisher.productName || item.extinguisher.serialNumber}`,
        });
      }
    }

    const totalAmount = cartItems.reduce(
      (sum, item) => sum + item.quantity * item.extinguisher.unitPrice,
      0
    );

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          customerId: req.user.id,
          status: 'PENDING',
          totalAmount,
          remarks,
          items: {
            create: cartItems.map((item) => ({
              extinguisherId: item.extinguisherId,
              quantity: item.quantity,
              unitPrice: item.extinguisher.unitPrice,
            })),
          },
        },
        include: {
          items: { include: { extinguisher: true } },
          customer: true,
        },
      });

      await tx.cartItem.deleteMany({ where: { userId: req.user.id } });
      return created;
    });

    await createNotification({
      userId: req.user.id,
      title: 'Order Submitted',
      message: `Order #${order.orderNumber} is pending approval.`,
      type: 'ORDER',
      link: '/orders',
      metadata: { orderId: order.id, status: 'PENDING' },
    });

    await notifyAdmins({
      title: 'New Order Received',
      message: `${req.user.firstName} ${req.user.lastName} placed order #${order.orderNumber}`,
      type: 'ORDER',
    });

    const admins = await prisma.user.findMany({ where: { role: 'ADMIN', isActive: true } });
    await Promise.all(
      admins.map((admin) =>
        sendNewOrderAdminEmail({
          to: admin.email,
          orderNumber: order.orderNumber,
          customerName: `${req.user.firstName} ${req.user.lastName}`,
        })
      )
    );

    await sendOrderSubmittedEmail({
      to: req.user.email,
      fullName: `${req.user.firstName} ${req.user.lastName}`,
      orderNumber: order.orderNumber,
      totalAmount,
    });

    await logActivity({
      userId: req.user.id,
      action: 'ORDER_SUBMITTED',
      entityType: 'Order',
      entityId: order.id,
      details: `Order #${order.orderNumber} submitted`,
    });

    broadcast('realtime:update', { type: 'order', data: order });

    res.status(201).json({ success: true, message: 'Order placed successfully', data: order });
  } catch (error) {
    next(error);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, adminRemarks } = req.body;

    if (!['APPROVED', 'REJECTED', 'DELIVERED'].includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status' });
    }

    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: { include: { extinguisher: true } }, customer: true },
    });

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    if (order.status !== 'PENDING' && status !== 'DELIVERED') {
      return res.status(400).json({ success: false, error: 'Order has already been processed' });
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (status === 'APPROVED') {
        for (const item of order.items) {
          if (item.extinguisher.stockQuantity < item.quantity) {
            throw new Error(`Insufficient stock for ${item.extinguisher.serialNumber}`);
          }
          await tx.fireExtinguisher.update({
            where: { id: item.extinguisherId },
            data: { stockQuantity: { decrement: item.quantity } },
          });
        }
      }

      return tx.order.update({
        where: { id },
        data: { status, adminRemarks },
        include: {
          items: { include: { extinguisher: true } },
          customer: true,
        },
      });
    });

    const notifTitle = status === 'APPROVED' ? 'Order Approved' : status === 'REJECTED' ? 'Order Rejected' : 'Order Delivered';
    await createNotification({
      userId: order.customerId,
      title: notifTitle,
      message: `Order #${order.orderNumber} — ${status}. ${adminRemarks || ''}`,
      type: 'ORDER',
      link: '/orders',
      metadata: { orderId: order.id, status },
    });

    await sendOrderStatusEmail({
      to: order.customer.email,
      fullName: `${order.customer.firstName} ${order.customer.lastName}`,
      orderNumber: order.orderNumber,
      status,
      adminRemarks,
    });

    await logActivity({
      userId: req.user.id,
      action: `ORDER_${status}`,
      entityType: 'Order',
      entityId: order.id,
      details: `Order #${order.orderNumber} ${status}`,
    });

    broadcast('realtime:update', { type: 'order_status', data: updated });

    res.json({ success: true, message: `Order ${status.toLowerCase()}`, data: updated });
  } catch (error) {
    if (error.message?.includes('Insufficient stock')) {
      return res.status(400).json({ success: false, error: error.message });
    }
    next(error);
  }
};
