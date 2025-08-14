import { useQuery } from '@tanstack/react-query';

export function useLandingData() {
  return useQuery({
    queryKey: ['landing','data'],
    queryFn: async () => ({ partners: [], stats: [] }),
  });
}
