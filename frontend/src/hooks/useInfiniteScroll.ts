import { useEffect, useRef } from "react";

type Options = {
  hasMore: boolean;
  isLoading: boolean;
  onLoadMore: () => void;
  threshold?: number | number[];
  root?: Element | null;
  rootMargin?: string;
  disabled?: boolean;
};

export function useInfiniteScroll({
  hasMore,
  isLoading,
  onLoadMore,
  threshold = 0.1,
  root = null,
  rootMargin = "0px",
  disabled = false,
}: Options) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const onLoadMoreRef = useRef(onLoadMore);
  onLoadMoreRef.current = onLoadMore;

  useEffect(() => {
    if (disabled) return;
    const target = sentinelRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        // Gate på state *inne* i callback
        if (first?.isIntersecting && hasMore && !isLoading) {
          onLoadMoreRef.current();
        }
      },
      { threshold, root, rootMargin },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [hasMore, isLoading, threshold, root, rootMargin, disabled]);

  return { sentinelRef };
}
