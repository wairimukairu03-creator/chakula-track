import { useEffect, useState } from 'react';
import { db } from '../db/offlineDb';
import api from '../api/axios';

export function useOfflineSync() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncing, setSyncing] = useState(false);

  const syncPendingRecords = async () => {
    if (!navigator.onLine) return;
    const pending = await db.households.where('synced').equals(0).toArray();
    if (pending.length === 0) return;

    setSyncing(true);
    try {
      await api.post('/relief/households/sync', { records: pending });
      await db.households.where('synced').equals(0).modify({ synced: 1 });
    } catch (err) {
      console.error('Background sync failed:', err);
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      syncPendingRecords();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    syncPendingRecords();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return { isOnline, syncing, syncPendingRecords };
}
