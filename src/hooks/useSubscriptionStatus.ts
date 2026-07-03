import { useState, useEffect, useRef } from 'react';
import apiClient from '@/api/client';

export type SubscriptionStatus = 'loading' | 'active' | 'none';

// Module-level cache so we don't re-fetch on every navigation
let _cachedStatus: SubscriptionStatus | null = null;
let _cacheTs = 0;
const CACHE_TTL = 60_000; // 1 minute

export function useSubscriptionStatus(isHotelRole: boolean) {
  const [status, setStatus] = useState<SubscriptionStatus>(
    isHotelRole ? (_cachedStatus ?? 'loading') : 'active'
  );

  useEffect(() => {
    if (!isHotelRole) {
      setStatus('active');
      return;
    }

    const now = Date.now();
    if (_cachedStatus && now - _cacheTs < CACHE_TTL) {
      setStatus(_cachedStatus);
      return;
    }

    let cancelled = false;
    apiClient.get('/subscriptions/active/')
      .then(() => {
        if (!cancelled) {
          _cachedStatus = 'active';
          _cacheTs = Date.now();
          setStatus('active');
        }
      })
      .catch((err: any) => {
        if (!cancelled) {
          // 404 = no active subscription, anything else treat as no plan
          _cachedStatus = 'none';
          _cacheTs = Date.now();
          setStatus('none');
        }
      });

    return () => { cancelled = true; };
  }, [isHotelRole]);

  return status;
}

/** Call this to force re-check (e.g. after purchasing a plan) */
export function invalidateSubscriptionCache() {
  _cachedStatus = null;
  _cacheTs = 0;
}
