import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useAIParseInvoice() {
  return useMutation({
    mutationFn: async (prompt: string) => {
      const res = await fetch(api.ai.parseInvoice.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
        credentials: "include",
      });

      if (!res.ok) throw new Error("Failed to parse invoice request");
      return await res.json();
    },
  });
}
