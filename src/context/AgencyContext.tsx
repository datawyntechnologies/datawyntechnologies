import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { PublicBootstrapPayload } from '../types/agency';

interface AgencyContextValue {
  data: PublicBootstrapPayload | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

const AgencyContext = createContext<AgencyContextValue>({
  data: null,
  loading: true,
  error: null,
  refresh: async () => {},
});

export function AgencyProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PublicBootstrapPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) {
        throw new Error('Unable to load agency content.');
      }
      const payload = (await res.json()) as PublicBootstrapPayload;
      setData(payload);
      setError(null);
    } catch (err) {
      setError((err as Error).message || 'Network error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <AgencyContext.Provider value={{ data, loading, error, refresh }}>
      {children}
    </AgencyContext.Provider>
  );
}

export function useAgency() {
  return useContext(AgencyContext);
}
