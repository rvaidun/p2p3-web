'use client';

import { useEffect, useRef, useState } from 'react';
import { WSClient } from '@/lib/ws/client';
import type { ProtocolMessage } from '@/lib/protocol/types';

export function useWebSocket(playerId: string, gameId: string) {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const clientRef = useRef<WSClient | null>(null);

  useEffect(() => {
    const client = new WSClient(playerId, gameId);
    clientRef.current = client;

    client
      .connect()
      .then(() => {
        setIsConnected(true);
        setError(null);
      })
      .catch((err) => {
        setError(err);
        setIsConnected(false);
      });

    client.onError((err) => {
      setError(err);
      setIsConnected(false);
    });

    client.onClose(() => {
      setIsConnected(false);
    });

    return () => {
      client.disconnect();
    };
  }, [playerId, gameId]);

  const sendMessage = (message: ProtocolMessage) => {
    if (clientRef.current && isConnected) {
      clientRef.current.send(message);
    } else {
      throw new Error('WebSocket is not connected');
    }
  };

  const onMessage = (handler: (message: ProtocolMessage) => void) => {
    if (clientRef.current) {
      return clientRef.current.onMessage(handler);
    }
    return () => {};
  };

  return {
    isConnected,
    error,
    sendMessage,
    onMessage,
  };
}

