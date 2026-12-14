import { useState, useCallback } from 'react';
import { processCommand, AIResponse } from '../utils/localAI';

export function useLocalAI() {
  const [history, setHistory] = useState<AIResponse[]>([]);
  const [loading, setLoading] = useState(false);

  const processVoiceCommand = useCallback(async (transcript: string, context?: string) => {
    setLoading(true);
    try {
      const result = processCommand(transcript, context);
      setHistory(prev => [result, ...prev].slice(0, 100));
      return result;
    } finally { setLoading(false); }
  }, []);

  return { history, loading, processVoiceCommand };
}
