'use client';

import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { getApiErrorMessage, getDashboard, type DashboardResponse } from '@/lib/api';

export function useLedgerflowDashboard() {
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (silent = false) => {
    try {
      if (silent) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError(null);
      const dashboard = await getDashboard();
      setData(dashboard);
      return dashboard;
    } catch (err) {
      if (
        axios.isAxiosError(err) &&
        err.response?.status === 404 &&
        /No running lot found/i.test(String(err.response?.data?.error ?? err.message))
      ) {
        setData(null);
        setError(null);
        return null;
      }

      const message = getApiErrorMessage(err);
      setError(message);
      throw err;
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    refresh().catch(() => undefined);
  }, [refresh]);

  return {
    data,
    loading,
    refreshing,
    error,
    refresh,
    setData,
  };
}
