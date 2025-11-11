import { useEffect, useMemo, useState } from 'react';
import { openSocket, closeSocket, getSocket } from '../lib/socket';

type UseRealtimeOptions = {
  enabledDefault?: boolean;
  storageKey?: string; // persist user choice
  handlers?: Record<string, (...args: any[]) => void>; // event name -> handler
};

export function useRealtime(opts: UseRealtimeOptions = {}) {
  const {
    enabledDefault = false,
    storageKey = 'realtime.enabled',
    handlers = {},
  } = opts;

  const [enabled, setEnabled] = useState<boolean>(() => {
    const raw = localStorage.getItem(storageKey);
    return raw == null ? enabledDefault : raw === 'true';
  });

  const [connected, setConnected] = useState(false);

  // persist toggle
  useEffect(() => {
    localStorage.setItem(storageKey, String(enabled));
  }, [enabled, storageKey]);

  // manage socket lifecycle + handlers
  useEffect(() => {
    if (!enabled) {
      setConnected(false);
      closeSocket();
      return;
    }

    const s = openSocket();
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    s.on('connect', onConnect);
    s.on('disconnect', onDisconnect);

    // attach custom handlers
    for (const [evt, fn] of Object.entries(handlers)) {
      s.on(evt, fn);
    }

    // report initial state
    setConnected(s.connected);

    return () => {
      if (!getSocket()) return;
      s.off('connect', onConnect);
      s.off('disconnect', onDisconnect);
      for (const [evt, fn] of Object.entries(handlers)) {
        s.off(evt, fn as any);
      }
      // do not close here; only close when user disables
    };
  }, [enabled, handlers]);

  return useMemo(
    () => ({ enabled, setEnabled, connected }),
    [enabled, setEnabled, connected]
  );
}
