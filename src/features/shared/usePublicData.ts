import { getRouteApi } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { getPublicData } from "./public.functions";
import { loadWithFallback } from "./public-data";
import { LIMITS } from "./schemas";

export function usePublicData() {
  const { locale, dict, data } = getRouteApi("/$lang").useLoaderData();
  return useQuery({
    queryKey: ["public-data", locale],
    queryFn: () =>
      loadWithFallback(() => getPublicData({ data: { locale } }), dict, LIMITS.dataTimeoutMs),
    initialData: data,
    staleTime: LIMITS.publicCacheMs,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  }).data;
}
