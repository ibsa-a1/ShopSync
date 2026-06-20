import { useState, useEffect, useCallback, useMemo } from 'react';
import { getProducts } from '@/services/products.api.js';

export function useProducts(params = {}) {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const paramKey = useMemo(() => JSON.stringify(params), [params]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const parsed = JSON.parse(paramKey);
      const { data } = await getProducts(parsed);
      const payload = data.data;
      setProducts(payload.products || []);
      setTotal(payload.total || 0);
      setPage(payload.page || 1);
      setPages(payload.pages || 0);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load products');
      setProducts([]);
      setTotal(0);
      setPages(0);
    } finally {
      setLoading(false);
    }
  }, [paramKey]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return { products, total, page, pages, loading, error, fetchProducts };
}
