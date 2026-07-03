import { useState, useEffect, useRef } from 'react';
import api from '@/api/client';

interface PollResult {
  status: 'waiting' | 'approved' | 'denied' | 'error';
  data?: any;
  error?: string;
}

export const useLoginStatusPolling = (
  pendingToken: string | null,
  email: string | null,
  enabled: boolean = false
) => {
  const [result, setResult] = useState<PollResult>({ status: 'waiting' });
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const stoppedRef = useRef(false);

  useEffect(() => {
    // Reset when inputs change
    stoppedRef.current = false;
    setResult({ status: 'waiting' });

    if (!enabled || !pendingToken || !email) {
      return;
    }

    const stopPolling = () => {
      stoppedRef.current = true;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };

    const pollStatus = async () => {
      if (stoppedRef.current) return;
      try {
        const response = await api.post('/accounts/poll-login-status/', {
          pending_token: pendingToken,
          email: email,
        });

        if (stoppedRef.current) return;

        const { status: pollStatus } = response.data;

        if (pollStatus === 'approved') {
          setResult({ status: 'approved', data: response.data });
          stopPolling();
        } else if (pollStatus === 'denied') {
          setResult({ status: 'denied', error: response.data.message });
          stopPolling();
        } else {
          setResult({ status: 'waiting' });
        }
      } catch (error: any) {
        if (stoppedRef.current) return;
        console.error('Polling error:', error);
        // Don't set error state for transient network issues — keep waiting
        // Only stop on persistent errors (e.g. user not found)
        const errMsg = error.response?.data?.error || error.response?.data?.message;
        if (error.response?.status === 404) {
          setResult({ status: 'error', error: errMsg || 'User not found' });
          stopPolling();
        }
        // Otherwise silently retry on next interval
      }
    };

    // Initial poll immediately
    pollStatus();

    // Poll every 3 seconds
    intervalRef.current = setInterval(pollStatus, 3000);

    return () => {
      stopPolling();
    };
  }, [pendingToken, email, enabled]);

  return result;
};
