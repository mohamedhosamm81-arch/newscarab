import { getRouteApi } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { getPublicData } from "./public.functions";
import { loadWithFallback } from "./public-data";
import { LIMITS } from "./schemas";
import { useEffect } from "react";
import { saveLastPublicData } from "./public-cache";

export function usePublicData() {
  const { locale, dict, data } = getRouteApi("/$lang").useLoaderData();
  const result = useQuery({
    queryKey: ["public-data", locale],
    queryFn: () =>
      loadWithFallback(() => getPublicData({ data: { locale } }), dict, LIMITS.dataTimeoutMs),
    initialData: data,
    staleTime: LIMITS.publicCacheMs,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  }).data;
  useEffect(() => saveLastPublicData(locale, result), [locale, result]);
  return result;
}
