let io = null;

function setIO(socketIO) {
  io = socketIO;
}

function getIO() {
  return io;
}

function emitToUser(userId, event, payload) {
  if (io) io.to(`user:${userId}`).emit(event, payload);
}

function emitToRole(role, event, payload) {
  if (io) io.to(`role:${role}`).emit(event, payload);
}

function emitToAdmins(event, payload) {
  emitToRole('ADMIN', event, payload);
}

function broadcast(event, payload) {
  if (io) io.emit(event, payload);
}

module.exports = { setIO, getIO, emitToUser, emitToRole, emitToAdmins, broadcast };
