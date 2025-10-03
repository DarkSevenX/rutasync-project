import { Server, Socket } from 'socket.io';
import { supabase } from '../config/database';
import { SocketUser } from '../types';

export const setupSocketHandlers = (io: Server) => {
  io.on('connection', (socket: Socket) => {
    const user = socket.data.user as SocketUser;

    console.log(`Usuario conectado: ${user.full_name} (${user.role})`);

    socket.join('public');

    socket.emit('connected', {
      message: 'Conectado al servidor',
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
      },
    });

    socket.on('send_message', async (data: { content: string; channel?: string }) => {
      try {
        const channel = data.channel || 'public';

        const { data: message, error } = await supabase
          .from('messages')
          .insert([
            {
              user_id: user.id,
              channel,
              content: data.content,
            },
          ])
          .select('*, users:user_id(id, email, full_name, role)')
          .single();

        if (error) {
          socket.emit('error', { message: 'Error al enviar mensaje' });
          return;
        }

        const messageWithUser = {
          id: message.id,
          content: message.content,
          channel: message.channel,
          created_at: message.created_at,
          user: Array.isArray(message.users) ? message.users[0] : message.users,
        };

        io.to(channel).emit('new_message', messageWithUser);
      } catch (error) {
        console.error('Error al guardar mensaje:', error);
        socket.emit('error', { message: 'Error al enviar mensaje' });
      }
    });

    socket.on('get_messages', async (data: { channel?: string; limit?: number }) => {
      try {
        const channel = data.channel || 'public';
        const limit = data.limit || 50;

        const { data: messages, error } = await supabase
          .from('messages')
          .select('*, users:user_id(id, email, full_name, role)')
          .eq('channel', channel)
          .order('created_at', { ascending: false })
          .limit(limit);

        if (error) {
          socket.emit('error', { message: 'Error al cargar mensajes' });
          return;
        }

        const formattedMessages = messages.map((msg) => ({
          id: msg.id,
          content: msg.content,
          channel: msg.channel,
          created_at: msg.created_at,
          user: Array.isArray(msg.users) ? msg.users[0] : msg.users,
        }));

        socket.emit('messages_loaded', formattedMessages.reverse());
      } catch (error) {
        console.error('Error al cargar mensajes:', error);
        socket.emit('error', { message: 'Error al cargar mensajes' });
      }
    });

    socket.on('typing', (data: { channel?: string }) => {
      const channel = data.channel || 'public';
      socket.to(channel).emit('user_typing', {
        user: {
          id: user.id,
          full_name: user.full_name,
        },
      });
    });

    socket.on('disconnect', () => {
      console.log(`Usuario desconectado: ${user.full_name}`);
    });
  });
};
