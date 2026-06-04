const prisma = require('../config/database');

exports.getCart = async (req, res, next) => {
  try {
    const items = await prisma.cartItem.findMany({
      where: { userId: req.user.id },
      include: { extinguisher: true },
    });
    const total = items.reduce((sum, i) => sum + i.quantity * i.extinguisher.unitPrice, 0);
    res.json({ success: true, data: { items, total } });
  } catch (error) {
    next(error);
  }
};

exports.addToCart = async (req, res, next) => {
  try {
    const { extinguisherId, quantity = 1 } = req.body;

    const product = await prisma.fireExtinguisher.findUnique({ where: { id: extinguisherId } });
    if (!product?.isForSale) {
      return res.status(400).json({ success: false, error: 'Product not available' });
    }
    if (product.stockQuantity < quantity) {
      return res.status(400).json({ success: false, error: 'Insufficient stock' });
    }

    const item = await prisma.cartItem.upsert({
      where: { userId_extinguisherId: { userId: req.user.id, extinguisherId } },
      update: { quantity: { increment: quantity } },
      create: { userId: req.user.id, extinguisherId, quantity },
      include: { extinguisher: true },
    });

    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

exports.updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const item = await prisma.cartItem.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { extinguisher: true },
    });
    if (!item) return res.status(404).json({ success: false, error: 'Cart item not found' });
    if (quantity > item.extinguisher.stockQuantity) {
      return res.status(400).json({ success: false, error: 'Insufficient stock' });
    }

    const updated = await prisma.cartItem.update({
      where: { id: req.params.id },
      data: { quantity },
      include: { extinguisher: true },
    });
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

exports.removeFromCart = async (req, res, next) => {
  try {
    await prisma.cartItem.deleteMany({ where: { id: req.params.id, userId: req.user.id } });
    res.json({ success: true, message: 'Item removed' });
  } catch (error) {
    next(error);
  }
};

exports.clearCart = async (req, res, next) => {
  try {
    await prisma.cartItem.deleteMany({ where: { userId: req.user.id } });
    res.json({ success: true, message: 'Cart cleared' });
  } catch (error) {
    next(error);
  }
};
