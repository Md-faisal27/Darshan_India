import type { City, OrderRecord } from "@/types/domain";

export type AdminTab = "cities" | "landmarks" | "reports" | "orders" | "analytics" | "cms";

export interface AdminCity extends City {
  landmark_count: number;
  total_landmarks: number;
}

export interface IndiaStateOption {
  code: string;
  name: string;
  type: "state" | "ut";
  lat: number | null;
  lng: number | null;
}

export interface IndiaCityOption {
  name: string;
  lat: number | null;
  lng: number | null;
}

export interface EnrichedOrder extends OrderRecord {
  customer_name: string;
  customer_contact: string;
  passes_count: number;
}
