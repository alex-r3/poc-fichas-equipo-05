export interface CatalogoItem {
  id: number;
  nombre: string;
  orden: number;
  es_otro: boolean;
  ambito?: 'ANIMAL' | 'VEGETAL';
  tipo?: 'TODO_ANIO' | 'PERIODO' | 'MES' | 'OTRO';
}

export type CatalogosMap = Record<string, CatalogoItem[]>;

export interface ApiResponse<T> {
  ok: boolean;
  mensaje?: string;
  total?: number;
  total_catalogos?: number;
  codigo_error?: string;
  requiere_confirmacion?: boolean;
  data: T;
}

export interface Informante {
  id: number;
  codigo: string;
  rango_edad: string;
  sexo: string;
  rol_comunidad: string;
  fichas?: Array<{
    id: number;
    codigo: string;
    nombre_comun_plato: string;
    comunidad: string;
    fecha_registro: string;
  }>;
}

export interface FichaSignificado {
  ficha_id: number;
  orden: number;
  significado: string;
}

export interface DisponibilidadItem {
  ficha_ingrediente_id: number;
  periodo: string;
}

export interface Ingrediente {
  id: number;
  ficha_id: number;
  orden: number;
  nombre_comun: string;
  nombre_local?: string | null;
  nombre_cientifico?: string | null;
  categoria: string;
  valor_energetico?: string | null;
  parte_utilizada: string;
  unidad: string;
  cantidad: string;
  procesamiento_previo: string;
  es_indispensable: boolean;
  obtencion: string;
  disponibilidad_actual: string;
  disponibilidades?: DisponibilidadItem[];
}

export interface Paso {
  id: number;
  ficha_id: number;
  orden: number;
  descripcion: string;
  tecnica_culinaria: string;
  tecnica_local?: string | null;
  utensilio: string;
  equipo: string;
  tiempo_min: number;
  responsable: string;
  gesto_ritual?: string | null;
  evidencia_nombre_archivo?: string | null;
  evidencia_tipo_mime?: string | null;
  tiene_evidencia?: boolean;
  url_evidencia?: string | null;
  ingredientes_usados?: Array<{
    id: number;
    orden: number;
    nombre_comun: string;
  }>;
}

export interface Ficha {
  id: number;
  codigo: string;
  informante_id: number;
  consentimiento_informado: boolean;
  fecha_registro: string;
  comunidad: string;
  latitud?: string | number | null;
  longitud?: string | number | null;
  altitud_msnm: number;
  idioma_entrevista: string;
  anios_preparando: number;
  aprendio_de: string;
  relato_aprendizaje?: string | null;
  nombre_comun_plato: string;
  nombre_lengua_local: string;
  tipo_plato: string;
  ocasion_principal: string;
  frecuencia: string;
  frecuencia_motivo?: string | null;
  tiempo_total_horas: string | number;
  quien_prepara_actual: string;
  como_come?: string | null;
  como_sirve?: string | null;
  orden_servicio?: string | null;
  comida_dia?: string | null;
  informante?: Informante;
  significados?: FichaSignificado[];
  ingredientes?: Ingrediente[];
  pasos?: Paso[];
}

export interface FichaResumen {
  ficha_id: number;
  codigo: string;
  fecha_registro: string;
  plato: string;
  comunidad: string;
  significado_principal: string;
  total_ingredientes: number;
  ingredientes_indispensables: number;
  disp_abundante: number;
  disp_suficiente: number;
  disp_escasa: number;
  disp_muy_escasa_en_riesgo: number;
  disp_ya_no_se_encuentra: number;
  pasos_registrados: number;
  tiempo_total_pasos_min: number;
  tiempo_total_pasos_horas: string | number;
  tiempo_total_declarado_horas: string | number;
  coincide_tiempo_declarado: boolean;
  aviso_tiempo?: string | null;
}
