import { useState, useEffect, useCallback } from 'react';
import { getLogs } from '@/services/admin.api.js';

export function useSyncLog(pageParam = 1) {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await getLogs(pageParam);
      const payload = data.data;
      setLogs(payload.logs || []);
      setTotal(payload.total || 0);
      setPage(payload.page || 1);
      setPages(payload.pages || 0);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load logs');
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [pageParam]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { logs, total, page, pages, loading, error, refresh };
}
