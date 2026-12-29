import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { keepPreviousData, useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import ApiService from '../api/api_service';

export const WATCHLIST_FEED = 'watchlist-feed';
const BATCH = 20;
const feedKey = (view) => [WATCHLIST_FEED, view];

// The server only needs the settings that differ from the defaults.
export const viewParams = ({ q, filter, sort, onlyChanges, since }) => ({
  ...(q && { q }),
  ...(filter !== 'all' && { filter }),
  ...(sort !== 'updated' && { sort }),
  ...(onlyChanges && { onlyChanges: 1 }),
  ...(since && { since }),
});

// Infinite list of saved deals: one cache entry per search/filter/sort, kept for
// 30 minutes, shown straight away on return and then refreshed in the background.
export default function useWatchlistFeed(view, enabled) {
  const queryClient = useQueryClient();
  const query = useInfiniteQuery({
    queryKey: feedKey(view),
    queryFn: ({ pageParam, signal }) => ApiService.getWatchlistFeed(
      { ...viewParams(view), limit: BATCH, ...(pageParam && { cursor: pageParam }) }, signal,
    ),
    initialPageParam: null,
    getNextPageParam: (last) => last?.meta?.nextCursor || undefined,
    // Keeps the counts on screen while another filter loads.
    placeholderData: keepPreviousData,
    staleTime: 0,
    gcTime: 30 * 60 * 1000,
    retry: 1,
    enabled,
  });

  const { data, hasNextPage, isFetching, isFetchNextPageError, isPlaceholderData, fetchNextPage } = query;

  const items = useMemo(() => {
    const seen = new Set();
    return (data?.pages || []).flatMap((page) => page.data || []).filter((i) => {
      if (!i.property || seen.has(i.property._id)) return false;
      seen.add(i.property._id);
      return true;
    });
  }, [data]);

  // Load the next batch shortly before the end of the list comes into view. The
  // observer is rebuilt after every request, so a tall screen keeps filling up,
  // and nothing starts while another request is running or has just failed.
  const [sentinel, setSentinel] = useState(null);
  const canLoad = !!hasNextPage && !isFetching && !isFetchNextPageError && !isPlaceholderData;
  useEffect(() => {
    if (!sentinel || !canLoad) return undefined;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      fetchNextPage({ cancelRefetch: false });
    }, { rootMargin: '600px 0px' });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [sentinel, canLoad, fetchNextPage, items.length]);

  // A newly chosen view starts again from its first batch.
  const restart = useCallback((next) => {
    queryClient.setQueryData(feedKey(next), (old) => old && { pages: old.pages.slice(0, 1), pageParams: old.pageParams.slice(0, 1) });
  }, [queryClient]);

  // Take a deal off every cached list at once; the server's answer follows.
  const drop = useCallback(async (propertyId, was) => {
    await queryClient.cancelQueries({ queryKey: [WATCHLIST_FEED] });
    const less = (n, yes) => (yes ? Math.max(0, n - 1) : n);
    queryClient.setQueriesData({ queryKey: [WATCHLIST_FEED] }, (old) => old && {
      ...old,
      pages: old.pages.map((page) => ({
        ...page,
        data: (page.data || []).filter((i) => i.property?._id !== propertyId),
        meta: page.meta && {
          ...page.meta,
          total: less(page.meta.total, true),
          counts: {
            all: less(page.meta.counts.all, true),
            drops: less(page.meta.counts.drops, was.drop),
            contract: less(page.meta.counts.contract, was.status === 'under_contract'),
            active: less(page.meta.counts.active, was.status === 'active'),
          },
        },
      })),
    });
  }, [queryClient]);

  const meta = data?.pages?.[data.pages.length - 1]?.meta;
  // The totals cover the whole watchlist, so the last ones received still hold
  // when another filter fails to load.
  const lastMeta = useRef(null);
  if (meta) lastMeta.current = meta;
  return { ...query, items, meta, totals: meta || lastMeta.current, sentinelRef: setSentinel, restart, drop };
}
