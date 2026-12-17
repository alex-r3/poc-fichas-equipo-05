import { useQuery } from '@tanstack/react-query';
import { fetchCatalogos } from '../api/services';

export function useCatalogos() {
  return useQuery({
    queryKey: ['catalogos'],
    queryFn: fetchCatalogos,
    staleTime: Infinity
  });
}
