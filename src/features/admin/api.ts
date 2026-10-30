import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const db = supabase;

export function useBranches() {
  return useQuery({
    queryKey: ["admin", "branches"],
    queryFn: async () => {
      const { data, error } = await db.from("branches").select("*").order("sort_order");
      if (error) throw error;
      return data;
    },
  });
}

export function useAdminMutation<T>(
  fn: (v: T) => Promise<{ error: { message: string } | null }>,
  keys: string[][],
  okMsg = "Saved",
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: T) => {
      const { error } = await fn(v);
      if (error) throw new Error(error.message);
    },
    onSuccess: () => {
      keys.forEach((k) => void qc.invalidateQueries({ queryKey: k }));
      void qc.invalidateQueries({ queryKey: ["public-data"] });
      toast.success(okMsg);
    },
    onError: () => toast.error("Could not save. Please check the values."),
  });
}
