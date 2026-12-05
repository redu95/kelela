// SYNTHETIC service directory for the public "Get help" section. All names and numbers are fictional.
import type { Lang } from "@/lib/types";

export type Need = "medical" | "legal" | "shelter" | "counselling";

export interface DirectoryEntry {
  id: string;
  name: string;
  needs: Need[];
  regionId: string; // matches data/regions.json
  languages: Lang[];
  phone: string;
  hours: string;
  free: boolean;
}

export const DIRECTORY: DirectoryEntry[] = [
  { id: "d1", name: "Test One-Stop Centre – Kirkos (SYNTHETIC)", needs: ["medical", "counselling", "legal"], regionId: "kirkos", languages: ["am", "en"], phone: "0900000004", hours: "24/7", free: true },
  { id: "d2", name: "Test One-Stop Centre – Yeka (SYNTHETIC)", needs: ["medical", "counselling"], regionId: "yeka", languages: ["am", "om"], phone: "0900000005", hours: "24/7", free: true },
  { id: "d3", name: "Test One-Stop Centre – Nifas Silk (SYNTHETIC)", needs: ["medical", "counselling", "legal"], regionId: "nifas-silk", languages: ["am", "om", "en"], phone: "0900000009", hours: "24/7", free: true },
  { id: "d4", name: "Sample Free Legal Aid Clinic – Lideta (SYNTHETIC)", needs: ["legal"], regionId: "lideta", languages: ["am", "en"], phone: "0900000006", hours: "Mon–Fri 8:30–17:00", free: true },
  { id: "d5", name: "Sample Free Legal Aid Clinic – Bole (SYNTHETIC)", needs: ["legal"], regionId: "bole", languages: ["am", "om"], phone: "0900000007", hours: "Mon–Sat 9:00–16:00", free: true },
  { id: "d6", name: "Test Safe House (via 7711 only) (SYNTHETIC)", needs: ["shelter", "counselling"], regionId: "gulele", languages: ["am", "om", "en"], phone: "7711", hours: "24/7", free: true },
  { id: "d7", name: "Sample Women's Counselling Centre – Arada (SYNTHETIC)", needs: ["counselling"], regionId: "arada", languages: ["am"], phone: "0900000011", hours: "Mon–Fri 9:00–18:00", free: true },
  { id: "d8", name: "Sample Health Centre – Akaky (SYNTHETIC)", needs: ["medical"], regionId: "akaky", languages: ["am", "om"], phone: "0900000012", hours: "Daily 8:00–20:00", free: true },
];
