import { apiClient } from './client';
import type { ApiResponse, CatalogoItem, CatalogosMap, Ficha, FichaResumen, Informante } from '../types/api';

export async function fetchCatalogos(): Promise<CatalogosMap> {
  const { data } = await apiClient.get<ApiResponse<CatalogosMap>>('/catalogos');
  return data.data;
}

export async function fetchPartesPorCategoria(categoria: string): Promise<CatalogoItem[]> {
  const encoded = encodeURIComponent(categoria);
  const { data } = await apiClient.get<ApiResponse<CatalogoItem[]>>(`/catalogos/partes-por-categoria/${encoded}`);
  return data.data;
}

export async function fetchInformantes(): Promise<Informante[]> {
  const { data } = await apiClient.get<ApiResponse<Informante[]>>('/informantes');
  return data.data;
}

export async function fetchFichas(params?: { comunidad?: string; plato?: string }): Promise<Ficha[]> {
  const { data } = await apiClient.get<ApiResponse<Ficha[]>>('/fichas', { params });
  return data.data;
}

export async function fetchFichaById(idOrCodigo: string | number): Promise<Ficha> {
  const { data } = await apiClient.get<ApiResponse<Ficha>>(`/fichas/${idOrCodigo}`);
  return data.data;
}

export async function fetchResumenFicha(fichaId: number): Promise<FichaResumen> {
  const { data } = await apiClient.get<ApiResponse<FichaResumen>>(`/fichas/${fichaId}/resumen`);
  return data.data;
}

export async function crearFicha(payload: Record<string, unknown>): Promise<Ficha> {
  const { data } = await apiClient.post<ApiResponse<Ficha>>('/fichas', payload);
  return data.data;
}

export async function actualizarFicha(fichaId: number, payload: Record<string, unknown>): Promise<Ficha> {
  const { data } = await apiClient.put<ApiResponse<Ficha>>(`/fichas/${fichaId}`, payload);
  return data.data;
}

export async function eliminarFicha(fichaId: number): Promise<void> {
  await apiClient.delete(`/fichas/${fichaId}?confirmar=true`);
}

export async function subirEvidenciaPaso(fichaId: number, pasoId: number, file: File): Promise<void> {
  const formData = new FormData();
  formData.append('evidencia', file);
  await apiClient.post(`/fichas/${fichaId}/pasos/${pasoId}/evidencia`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
}

export async function eliminarIngrediente(fichaId: number, ingredienteId: number, forzar = false): Promise<void> {
  const suffix = forzar ? '?forzar=true' : '';
  await apiClient.delete(`/fichas/${fichaId}/ingredientes/${ingredienteId}${suffix}`);
}

export async function descargarExcelFicha(fichaId: number, codigo: string): Promise<void> {
  const response = await apiClient.get(`/fichas/${fichaId}/exportar-excel`, {
    responseType: 'blob'
  });
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `Ficha_${codigo}.xlsx`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
