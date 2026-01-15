import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import type { InsertBank } from "@shared/schema";

export function useBanks() {
  return useQuery({
    queryKey: [api.banks.list.path],
    queryFn: async () => {
      const res = await fetch(api.banks.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch banks");
      return api.banks.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateBank() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertBank) => {
      const res = await fetch(api.banks.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to add bank");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.banks.list.path] });
      toast({
        title: "Success",
        description: "Bank details added successfully",
      });
    },
  });
}

export function useDeleteBank() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.banks.delete.path, { id });
      const res = await fetch(url, { 
        method: "DELETE",
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to delete bank");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.banks.list.path] });
      toast({
        title: "Deleted",
        description: "Bank details removed",
      });
    },
  });
}
