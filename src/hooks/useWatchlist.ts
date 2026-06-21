import { useState, useEffect, useCallback, useMemo } from "react";
import { supabase } from "@/lib/supabase";
import type { MarketPrice } from "@/hooks/useMarketPrices";

export interface WatchlistItemDB {
  id: number;
  code: string;
  name: string;
  category: string;
  sort_order: number;
  mini_data: number[];
  created_at: string;
}

export interface WatchlistItem {
  code: string;
  name: string;
  price: number;
  prevClose: number;
  change: number;
  changePercent: number;
  category: "stock" | "etf" | "index";
  miniData: number[];
  high: number;
  low: number;
}

export interface AlertRule {
  id: number;
  label: string;
  enabled: boolean;
  condition_text: string;
  symbol_code: string;
}

// Fallback mock data for when realtime prices aren't available
const fallbackPriceMap: Record<string, { price: number; prevClose: number; change: number; changePercent: number; high: number; low: number }> = {
  "600519": { price: 1588.20, prevClose: 1568.48, change: 19.72, changePercent: 1.26, high: 1592.50, low: 1572.10 },
  "000001": { price: 11.42, prevClose: 11.51, change: -0.09, changePercent: -0.78, high: 11.58, low: 11.35 },
  "510300": { price: 3.842, prevClose: 3.825, change: 0.017, changePercent: 0.45, high: 3.868, low: 3.81 },
  "159915": { price: 1.893, prevClose: 1.915, change: -0.022, changePercent: -1.15, high: 1.925, low: 1.882 },
  "513100": { price: 1.426, prevClose: 1.396, change: 0.030, changePercent: 2.18, high: 1.435, low: 1.418 },
  "000300": { price: 3568.42, prevClose: 3555.60, change: 12.82, changePercent: 0.36, high: 3575.60, low: 3550.20 },
  "399006": { price: 1826.77, prevClose: 1843.69, change: -16.92, changePercent: -0.92, high: 1852.30, low: 1820.50 },
  "000858": { price: 128.50, prevClose: 125.65, change: 2.85, changePercent: 2.27, high: 129.80, low: 126.00 },
  "002594": { price: 258.30, prevClose: 262.50, change: -4.20, changePercent: -1.60, high: 264.20, low: 256.50 },
  "510500": { price: 5.682, prevClose: 5.640, change: 0.042, changePercent: 0.75, high: 5.72, low: 5.65 },
};

function enrichWithPrice(
  row: WatchlistItemDB,
  marketPrices: Record<string, MarketPrice> | undefined
): WatchlistItem {
  const live = marketPrices?.[row.code];
  const fallback = fallbackPriceMap[row.code];

  if (live) {
    return {
      code: row.code,
      name: row.name,
      price: live.price,
      prevClose: live.prevClose,
      change: live.change,
      changePercent: live.changePercent,
      category: row.category as "stock" | "etf" | "index",
      miniData: row.mini_data || [],
      high: live.high,
      low: live.low,
    };
  }

  return {
    code: row.code,
    name: row.name,
    category: row.category as "stock" | "etf" | "index",
    miniData: row.mini_data || [],
    price: fallback?.price ?? 0,
    prevClose: fallback?.prevClose ?? 0,
    change: fallback?.change ?? 0,
    changePercent: fallback?.changePercent ?? 0,
    high: fallback?.high ?? 0,
    low: fallback?.low ?? 0,
  };
}

export function useWatchlist(marketPrices?: Record<string, MarketPrice>) {
  const [itemsRaw, setItemsRaw] = useState<WatchlistItemDB[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWatchlist = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: dbError } = await supabase
        .from("user_watchlist")
        .select("*")
        .order("sort_order", { ascending: true });

      if (dbError) throw dbError;

      setItemsRaw((data || []) as WatchlistItemDB[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "获取自选列表失败");
      setItemsRaw([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWatchlist();
  }, [fetchWatchlist]);

  // Enrich with realtime prices whenever marketPrices changes
  const items = useMemo(
    () => itemsRaw.map((row) => enrichWithPrice(row, marketPrices)),
    [itemsRaw, marketPrices]
  );

  const addItem = useCallback(async (code: string, name: string, category: string, miniData: number[] = []) => {
    const { error: dbError } = await supabase
      .from("user_watchlist")
      .insert({ code, name, category, mini_data: miniData, sort_order: 99 });

    if (dbError) throw dbError;
    await fetchWatchlist();
  }, [fetchWatchlist]);

  const removeItem = useCallback(async (code: string) => {
    const { error: dbError } = await supabase
      .from("user_watchlist")
      .delete()
      .eq("code", code);

    if (dbError) throw dbError;
    await fetchWatchlist();
  }, [fetchWatchlist]);

  const reorderItems = useCallback(async (orderedCodes: string[]) => {
    // Update sort_order for each item based on array position
    const updates = orderedCodes.map((code, index) => ({
      code,
      sort_order: index,
    }));

    // Use upsert-like batch update via individual updates
    for (const update of updates) {
      const { error: dbError } = await supabase
        .from("user_watchlist")
        .update({ sort_order: update.sort_order })
        .eq("code", update.code);
      if (dbError) throw dbError;
    }

    await fetchWatchlist();
  }, [fetchWatchlist]);

  return { items, loading, error, refetch: fetchWatchlist, addItem, removeItem, reorderItems };
}

export function useAlerts() {
  const [alerts, setAlerts] = useState<AlertRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: dbError } = await supabase
        .from("user_alerts")
        .select("*")
        .order("id", { ascending: true });

      if (dbError) throw dbError;

      setAlerts((data || []) as AlertRule[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "获取预警规则失败");
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const toggleAlert = useCallback(async (id: number, enabled: boolean) => {
    const { error: dbError } = await supabase
      .from("user_alerts")
      .update({ enabled })
      .eq("id", id);

    if (dbError) throw dbError;
    await fetchAlerts();
  }, [fetchAlerts]);

  const addAlert = useCallback(async (label: string, conditionText: string, symbolCode: string = "510300") => {
    const { error: dbError } = await supabase
      .from("user_alerts")
      .insert({ label, condition_text: conditionText, symbol_code: symbolCode, enabled: true });

    if (dbError) throw dbError;
    await fetchAlerts();
  }, [fetchAlerts]);

  const deleteAlert = useCallback(async (id: number) => {
    const { error: dbError } = await supabase
      .from("user_alerts")
      .delete()
      .eq("id", id);

    if (dbError) throw dbError;
    await fetchAlerts();
  }, [fetchAlerts]);

  return { alerts, loading, error, refetch: fetchAlerts, toggleAlert, addAlert, deleteAlert };
}