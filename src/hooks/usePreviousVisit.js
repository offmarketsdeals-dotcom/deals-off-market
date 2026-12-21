import { useQuery } from '@tanstack/react-query';
import ApiService from '../api/api_service';

// Real previous-visit timestamp from the backend (null on a first visit).
export default function usePreviousVisit() {
  const { data, isLoading } = useQuery({
    queryKey: ['visit'],
    queryFn: () => ApiService.recordVisit(),
    staleTime: Infinity,
    gcTime: Infinity,
    refetchOnWindowFocus: false,
    retry: false,
  });
  const iso = data?.data?.previousVisitAt;
  return { previousVisit: iso ? new Date(iso) : null, isLoading };
}
