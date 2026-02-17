export interface Manufacturer {
  ID: number;
  name: string;
}

export interface CircuitBreakerType {
  ID: number;
  curve: string;
  phases: number;
  In: number;
  Ik: number;
}

export interface ContactorType {
  ID: number;
  In_ac1?: number;
  In_ac3?: number;
  p_ac1?: number;
  p_ac3?: number;
  nc_aux_count?: number;
  no_aux_count?: number;
  control_voltage?: string;
}

export interface PartsBase {
  ID: number;
  part_type: 'circuit_breaker' | 'contactor' | 'wire' | 'relay';
  manufacturer_id: number;
  order_number?: string;
  sahkonumero?: string;
  price?: number;
  description?: string;
  created_date: string;
  is_active: number;
  type_id?: number;
}

export interface PackageTemplate {
  ID: number;
  name: string;
  description?: string;
  category?: string;
  is_active?: number;
}

export interface PackageItem {
  ID: number;
  package_id: number;
  item_id: number;
  quantity: number;
  markup_percent?: number;
}
