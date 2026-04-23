"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { db } from '@/lib/firebase';
import type { Notification } from '@/types';
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';

const LAST_SEEN_KEY = 'notificationsLastSeen';

interface NotificationsContextType {
  notifications: Notification[];
  loading: boolean;
  hasUnread: boolean;
  markAsSeen: () => void;
}

const NotificationsContext = createContext<NotificationsContextType | undefined>(undefined);

export const NotificationsProvider = ({ children }: { children: ReactNode }) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasUnread, setHasUnread] = useState(false);
  const [lastSeenTimestamp, setLastSeenTimestamp] = useState<number | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(LAST_SEEN_KEY);
    if (stored) setLastSeenTimestamp(parseInt(stored, 10));
  }, []);

  const mapRow = (d: any): Notification => {
    const row = d.data();
    return {
      id: d.id,
      title: row.title,
      message: row.message,
      read: row.read ?? false,
      createdAt: row.created_at ? new Date(row.created_at) : new Date(),
      userId: row.user_id,
      readBy: row.read_by,
      cta: row.cta,
    };
  };

  useEffect(() => {
    setLoading(true);

    const q = query(
      collection(db, 'sent_notifications'),
      orderBy('created_at', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const mapped = snapshot.docs.map(mapRow);
      setNotifications(mapped);
      setLoading(false);
    }, (error) => {
      console.error('Error fetching notifications:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (notifications.length > 0 && lastSeenTimestamp !== null) {
      const latestTs = new Date(notifications[0].createdAt).getTime();
      setHasUnread(latestTs > lastSeenTimestamp);
    } else if (notifications.length > 0 && lastSeenTimestamp === null) {
      setHasUnread(true);
    }
  }, [notifications, lastSeenTimestamp]);

  const markAsSeen = useCallback(() => {
    if (notifications.length > 0) {
      const newTs = new Date(notifications[0].createdAt).getTime();
      localStorage.setItem(LAST_SEEN_KEY, newTs.toString());
      setLastSeenTimestamp(newTs);
      setHasUnread(false);
    }
  }, [notifications]);

  return (
    <NotificationsContext.Provider value={{ notifications, loading, hasUnread, markAsSeen }}>
      {children}
    </NotificationsContext.Provider>
  );
};

export const useNotifications = (): NotificationsContextType => {
  const context = useContext(NotificationsContext);
  if (context === undefined) throw new Error('useNotifications must be used within a NotificationsProvider');
  return context;
};
