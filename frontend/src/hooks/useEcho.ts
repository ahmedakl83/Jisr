import { useEffect } from 'react';
import { getEcho } from '../services/echo.service';
import { useAuth } from './useAuth';
import type { Message, Notification } from '../types';

export function useChatChannel(
  otherUserId: number,
  onMessage: (msg: Message) => void
) {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const ids = [user.id, otherUserId].sort();
    const roomId = ids.join('_');
    const echo = getEcho();

    const channel = echo.private(`chat.${roomId}`);
    channel.listen('.message.sent', (data: { message: Message }) => {
      onMessage(data.message);
    });

    return () => {
      echo.leave(`chat.${roomId}`);
    };
  }, [user, otherUserId]);
}

export function useNotificationChannel(
  onNotification: (notification: Notification) => void
) {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const echo = getEcho();
    const channel = echo.private(`notifications.${user.id}`);
    channel.listen('.notification.created', (data: { notification: Notification }) => {
      onNotification(data.notification);
    });

    return () => {
      echo.leave(`notifications.${user.id}`);
    };
  }, [user]);
}
