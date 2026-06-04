const prisma = require('../config/database');
const { emitToAdmins, broadcast } = require('../utils/socket');

async function logActivity({
  userId = null,
  action,
  entityType = null,
  entityId = null,
  details = null,
  metadata = null,
}) {
  const log = await prisma.activityLog.create({
    data: {
      userId,
      action,
      entityType,
      entityId,
      details,
      metadata: metadata || undefined,
    },
    include: {
      user: {
        select: { id: true, firstName: true, lastName: true, email: true, role: true },
      },
    },
  });

  const payload = { type: 'activity', data: log };
  emitToAdmins('realtime:update', payload);
  broadcast('realtime:update', payload);

  return log;
}

module.exports = { logActivity };
