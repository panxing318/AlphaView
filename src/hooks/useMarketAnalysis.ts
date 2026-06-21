import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/lib/supabase";

export interface ScoreItem {
  label: string;
  value: string;
  score: number;
}

export interface SignalItem {
  label: string;
  type: "positive" | "warning";
  desc: string;
}

export interface SupportResistance {
  support: number;
  resistance: number;
  current: number;
  supportLabel: string;
  resistanceLabel: string;
}

export interface AnalysisData {
  summary: string;
  scores: {
    shortTerm: ScoreItem;
    midTerm: ScoreItem;
    longTerm: ScoreItem;
    overall: number;
  };
  signals: SignalItem[];
  supportResistance: SupportResistance;
  riskWarning: string;
  updateTime: string;
}

export function useMarketAnalysis(symbolCode: string | undefined) {
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastCodeRef = useRef<string>("");

  const fetchAnalysis = useCallback(async (code: string) => {
    if (!code || code === lastCodeRef.current) return;
    lastCodeRef.current = code;

    setLoading(true);
    setError(null);
    try {
      const { data, error: dbError } = await supabase
        .from("market_analysis")
        .select("analysis_data")
        .eq("symbol_code", code)
        .maybeSingle();

      if (dbError) throw dbError;

      if (data?.analysis_data) {
        setAnalysis(data.analysis_data as unknown as AnalysisData);
      } else {
        setAnalysis(null);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "获取研判数据失败");
      setAnalysis(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (symbolCode) {
      fetchAnalysis(symbolCode);
    }
  }, [symbolCode, fetchAnalysis]);

  return { analysis, loading, error, refetch: () => symbolCode && fetchAnalysis(symbolCode) };
}