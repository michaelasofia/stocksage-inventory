import { Server, Socket } from 'socket.io';

export function initSocket(server: any) {
  const io = new Server(server, {
    cors: { origin: '*' }
  });

  io.on('connection', (socket: Socket) => {
    console.log('User connected:', socket.id);

    // ─── LEGACY (keep for backward compatibility) ───────────────────
    socket.on('user_export_product', (data: any) => {
      io.emit('export_alert', {
        message: `User ${data.user} exported ${data.qty} units of ${data.productName}`,
        time: new Date()
      });
    });

    socket.on('low_stock_report', (data: any) => {
      io.emit('admin_chat_receive', data);
    });

    // ─── PRODUCT EVENTS ─────────────────────────────────────────────
    socket.on('user_product_created', (data: any) => {
      const notification = {
        message: `${data.addedBy} (${data.role}) added a new product: "${data.productName}"`,
        createdAt: new Date(),
        type: 'product_created'
      };
      io.emit('productCreated', data);
      io.emit('productChanged', data);
      io.emit('notificationCreated', notification);
    });

    socket.on('user_product_updated', (data: any) => {
      const notification = {
        message: `${data.addedBy} (${data.role}) updated product: "${data.productName}"`,
        createdAt: new Date(),
        type: 'product_updated'
      };
      io.emit('productUpdated', data);
      io.emit('productChanged', data);
      io.emit('notificationCreated', notification);
    });

    socket.on('user_product_deleted', (data: any) => {
      const notification = {
        message: `${data.addedBy} (${data.role}) deleted product: "${data.productName}"`,
        createdAt: new Date(),
        type: 'product_deleted'
      };
      io.emit('productDeleted', data);
      io.emit('productChanged', data);
      io.emit('notificationCreated', notification);
    });

    // ─── STOCK MOVEMENT EVENTS ───────────────────────────────────────
    socket.on('user_stock_imported', (data: any) => {
      const notification = {
        message: `${data.userName} (${data.role}) imported ${data.quantity} units of "${data.productName}"`,
        createdAt: new Date(),
        type: 'stock_imported'
      };
      io.emit('stockImported', data);
      io.emit('stockChanged', data);
      io.emit('stockHistoryCreated', data);
      io.emit('notificationCreated', notification);
    });

    socket.on('user_stock_exported', (data: any) => {
      const notification = {
        message: `${data.userName} (${data.role}) exported ${data.quantity} units of "${data.productName}"`,
        createdAt: new Date(),
        type: 'stock_exported'
      };
      io.emit('stockExported', data);
      io.emit('stockChanged', data);
      io.emit('stockHistoryCreated', data);
      io.emit('notificationCreated', notification);
    });

    socket.on('disconnect', () => console.log('User disconnected:', socket.id));
  });

  return io;
}