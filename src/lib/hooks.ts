import { useInfiniteQuery } from '@tanstack/react-query';
import { api } from './api';
import type { Paginated } from './types';

/** Infinite, page-by-page list for a Laravel paginated endpoint. */
export function usePaged<T>(key: string, path: string, query: Record<string, string | undefined> = {}) {
  const result = useInfiniteQuery({
    queryKey: [key, query],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => api<Paginated<T>>(path, { query: { ...query, page: pageParam } }),
    getNextPageParam: (last) => (last.meta.current_page < last.meta.last_page ? last.meta.current_page + 1 : undefined),
  });

  return { ...result, items: result.data?.pages.flatMap((page) => page.data) ?? [] };
}
