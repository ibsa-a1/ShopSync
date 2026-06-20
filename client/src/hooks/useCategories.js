import { useState, useEffect } from 'react';
import { getCategories } from '@/services/categories.api.js';

let cachedCategories = null;
let fetchPromise = null;

async function loadCategories() {
  if (cachedCategories) return cachedCategories;
  if (fetchPromise) return fetchPromise;

  fetchPromise = getCategories()
    .then(({ data }) => {
      cachedCategories = data.data.categories || [];
      return cachedCategories;
    })
    .finally(() => {
      fetchPromise = null;
    });

  return fetchPromise;
}

export function invalidateCategoriesCache() {
  cachedCategories = null;
}

export function useCategories() {
  const [categories, setCategories] = useState(cachedCategories || []);
  const [loading, setLoading] = useState(!cachedCategories);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    loadCategories()
      .then((cats) => {
        if (!cancelled) {
          setCategories(cats);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.data?.message || err.message || 'Failed to load categories');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  const refresh = () => {
    invalidateCategoriesCache();
    setRefreshKey((k) => k + 1);
  };

  return { categories, loading, error, refresh };
}
