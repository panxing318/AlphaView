import { useState, useEffect, useRef, useCallback } from "react";
import { supabase } from "@/lib/supabase";

export interface MarketPrice {
  code: string;
  name: string;
  price: number;
  prevClose: number;
  change: number;
  changePercent: number;
  category: "stock" | "etf" | "index";
  high: number;
  low: number;
  volume: string;
  turnover: string;
  updatedAt: string;
}

interface MarketPriceRow {
  code: string;
  name: string;
  price: number;
  prev_close: number;
  change_val: number;
  change_pct: number;
  category: string;
  high_val: number | null;
  low_val: number | null;
  volume: string;
  turnover: string;
  updated_at: string;
}

const TICK_INTERVAL = 2500; // 2.5s between ticks

export function useMarketPrices() {
  const [prices, setPrices] = useState<Record<string, MarketPrice>>({});
  const [isConnected, setIsConnected] = useState(false);
  const [lastTick, setLastTick] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tickCount, setTickCount] = useState(0);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Fetch initial prices
  const fetchPrices = useCallback(async () => {
    try {
      const { data, error: dbError } = await supabase
        .from("market_prices")
        .select("*")
        .order("code");

      if (dbError) throw dbError;

      if (data) {
        const map: Record<string, MarketPrice> = {};
        (data as MarketPriceRow[]).forEach((row) => {
          map[row.code] = {
            code: row.code,
            name: row.name,
            price: Number(row.price),
            prevClose: Number(row.prev_close),
            change: Number(row.change_val),
            changePercent: Number(row.change_pct),
            category: row.category as "stock" | "etf" | "index",
            high: Number(row.high_val ?? row.price),
            low: Number(row.low_val ?? row.price),
            volume: row.volume || "0",
            turnover: row.turnover || "0",
            updatedAt: row.updated_at,
          };
        });
        setPrices(map);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "获取行情失败");
    }
  }, []);

  // Call market-tick edge function
  const triggerTick = useCallback(async () => {
    try {
      const { data, error: fnError } = await supabase.functions.invoke("market-tick", {
        body: {},
      });

      if (fnError) throw fnError;

      if (data?.success) {
        setLastTick(new Date());
        setTickCount((c) => c + 1);
      }
    } catch {
      // Silent - tick failures are non-critical
    }
  }, []);

  // Initialize: fetch prices, subscribe to Realtime, start tick loop
  useEffect(() => {
    let mounted = true;

    // 1. Fetch initial prices
    fetchPrices();

    // 2. Subscribe to Supabase Realtime
    const channel = supabase
      .channel("market-prices-realtime")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "market_prices",
        },
        (payload) => {
          if (!mounted) return;
          const row = payload.new as MarketPriceRow;
          if (!row) return;

          setPrices((prev) => ({
            ...prev,
            [row.code]: {
              code: row.code,
              name: row.name,
              price: Number(row.price),
              prevClose: Number(row.prev_close),
              change: Number(row.change_val),
              changePercent: Number(row.change_pct),
              category: row.category as "stock" | "etf" | "index",
              high: Number(row.high_val ?? row.price),
              low: Number(row.low_val ?? row.price),
              volume: row.volume || "0",
              turnover: row.turnover || "0",
              updatedAt: row.updated_at,
            },
          }));
        }
      )
      .subscribe((status) => {
        if (!mounted) return;
        if (status === "SUBSCRIBED") {
          setIsConnected(true);
          setError(null);
        } else if (status === "CHANNEL_ERROR" || status === "CLOSED") {
          setIsConnected(false);
        }
      });

    channelRef.current = channel;

    // 3. Kick off first tick then start interval
    triggerTick();
    intervalRef.current = setInterval(triggerTick, TICK_INTERVAL);

    return () => {
      mounted = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
      supabase.removeChannel(channel);
    };
  }, [fetchPrices, triggerTick]);

  return {
    prices,
    isConnected,
    lastTick,
    error,
    tickCount,
    refetch: fetchPrices,
    refreshNow: async () => {
      await fetchPrices();
      await triggerTick();
    },
  };
}