const prisma = require('../config/database');
const { emitToUser } = require('../utils/socket');

async function createNotification({ userId, title, message, type = 'INFO', link = null, metadata = null }) {
  const notification = await prisma.notification.create({
    data: { userId, title, message, type, link, metadata: metadata || undefined },
  });

  emitToUser(userId, 'realtime:notification', { notification });

  return notification;
}

async function notifyAdmins({ title, message, type = 'INFO' }) {
  const admins = await prisma.user.findMany({
    where: { role: 'ADMIN', isActive: true },
    select: { id: true },
  });

  return Promise.all(
    admins.map((admin) => createNotification({ userId: admin.id, title, message, type }))
  );
}

module.exports = { createNotification, notifyAdmins };
