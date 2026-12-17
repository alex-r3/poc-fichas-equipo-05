import axios from 'axios';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

export function extraerMensajeError(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { mensaje?: string } | undefined;
    return data?.mensaje || err.message || 'Error al comunicarse con el servidor.';
  }
  return err instanceof Error ? err.message : 'Ocurrió un error inesperado.';
}

export function resolverUrlEvidencia(urlRelativa?: string | null): string | null {
  if (!urlRelativa) return null;
  const origin = API_BASE_URL.replace(/\/api\/?$/, '');
  return `${origin}${urlRelativa}`;
}
