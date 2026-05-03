import { Server, Socket } from 'socket.io';

export function initSocket(server: any) {
  const io = new Server(server, { 
    cors: { origin: "*" } 
  });

  // Fix 1: Added ': Socket' type to the socket parameter
  io.on('connection', (socket: Socket) => {
    console.log('User connected:', socket.id);

    // Fix 2: Added ': any' type to the data parameter
    socket.on('user_export_product', (data: any) => {
      // Broadcast to all admins
      io.emit('export_alert', {
        message: `Standard user ${data.user} just exported ${data.qty} units of ${data.productName}`,
        time: new Date()
      });
    });

    // Fix 3: Added ': any' type to the data parameter
    socket.on('low_stock_report', (data: any) => {
      io.emit('admin_chat_receive', data);
    });

    socket.on('disconnect', () => console.log('User disconnected'));
  });
}