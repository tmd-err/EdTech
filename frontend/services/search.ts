import { apiFetch } from "@/lib/api";
import { SearchResults } from "@/types/search";

export const searchService = {
  globalSearch: async (query: string): Promise<SearchResults> => {
    return await apiFetch(`/global/search?q=${encodeURIComponent(query)}`, {
      method: "GET",
    });
  },
};
