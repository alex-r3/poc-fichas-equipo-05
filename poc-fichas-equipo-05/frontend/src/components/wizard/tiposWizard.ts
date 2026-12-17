export interface IngredienteForm {
  tempId: string;
  nombre_comun: string;
  nombre_local: string;
  nombre_cientifico: string;
  categoria: string;
  valor_energetico: string;
  parte_utilizada: string;
  unidad: string;
  cantidad: string;
  procesamiento_previo: string;
  es_indispensable: boolean;
  obtencion: string;
  disponibilidad_actual: string;
  disponibilidades: string[];
}

export interface PasoForm {
  tempId: string;
  descripcion: string;
  tecnica_culinaria: string;
  tecnica_local: string;
  utensilio: string;
  equipo: string;
  tiempo_min: string;
  responsable: string;
  gesto_ritual: string;
  ingredientes_ordenes: number[];
  evidenciaFile: File | null;
}

export interface FichaWizardState {
  usarInformanteExistente: boolean;
  informante_id: string;
  informante_codigo: string;
  rango_edad: string;
  sexo: string;
  rol_comunidad: string;
  fecha_registro: string;
  comunidad: string;
  altitud_msnm: string;
  latitud: string;
  longitud: string;
  idioma_entrevista: string;
  anios_preparando: string;
  aprendio_de: string;
  relato_aprendizaje: string;
  nombre_comun_plato: string;
  nombre_lengua_local: string;
  tipo_plato: string;
  ocasion_principal: string;
  frecuencia: string;
  frecuencia_motivo: string;
  tiempo_total_horas: string;
  quien_prepara_actual: string;
  significado_1: string;
  significado_2: string;
  significado_3: string;
  como_come: string;
  como_sirve: string;
  orden_servicio: string;
  comida_dia: string;
  ingredientes: IngredienteForm[];
  pasos: PasoForm[];
  consentimiento_informado: boolean;
}

export const ESTADO_INICIAL_WIZARD: FichaWizardState = {
  usarInformanteExistente: false,
  informante_id: '',
  informante_codigo: '',
  rango_edad: '',
  sexo: '',
  rol_comunidad: '',
  fecha_registro: new Date().toISOString().slice(0, 10),
  comunidad: '',
  altitud_msnm: '',
  latitud: '',
  longitud: '',
  idioma_entrevista: '',
  anios_preparando: '',
  aprendio_de: '',
  relato_aprendizaje: '',
  nombre_comun_plato: '',
  nombre_lengua_local: '',
  tipo_plato: '',
  ocasion_principal: '',
  frecuencia: '',
  frecuencia_motivo: '',
  tiempo_total_horas: '',
  quien_prepara_actual: '',
  significado_1: '',
  significado_2: '',
  significado_3: '',
  como_come: '',
  como_sirve: '',
  orden_servicio: '',
  comida_dia: '',
  ingredientes: [],
  pasos: [],
  consentimiento_informado: false
};

export function crearIngredienteVacio(): IngredienteForm {
  return {
    tempId: crypto.randomUUID(),
    nombre_comun: '',
    nombre_local: '',
    nombre_cientifico: '',
    categoria: '',
    valor_energetico: '',
    parte_utilizada: '',
    unidad: '',
    cantidad: '',
    procesamiento_previo: '',
    es_indispensable: true,
    obtencion: '',
    disponibilidad_actual: '',
    disponibilidades: []
  };
}

export function crearPasoVacio(): PasoForm {
  return {
    tempId: crypto.randomUUID(),
    descripcion: '',
    tecnica_culinaria: '',
    tecnica_local: '',
    utensilio: '',
    equipo: '',
    tiempo_min: '',
    responsable: '',
    gesto_ritual: '',
    ingredientes_ordenes: [],
    evidenciaFile: null
  };
}
