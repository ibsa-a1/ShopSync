import { useState, useEffect, useCallback } from 'react';
import { getDuplicates, resolveFlag as resolveFlagApi } from '@/services/admin.api.js';

export function useDuplicates() {
  const [flags, setFlags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchFlags = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await getDuplicates();
      setFlags(data.data.flags || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load duplicates');
      setFlags([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFlags();
  }, [fetchFlags]);

  const resolveFlag = useCallback(
    async (id, action) => {
      await resolveFlagApi(id, action);
      await fetchFlags();
    },
    [fetchFlags]
  );

  return { flags, loading, error, resolveFlag };
}
