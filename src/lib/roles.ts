// Shared (client + server safe). Labels for partner-portal roles.
import type { IconName } from "@/components/shared/Icon";
import type { OrgRole } from "./types";

export const ROLE_LABEL: Record<OrgRole, string> = {
  admin: "Kelela Admin",
  police: "Police",
  one_stop_centre: "One-Stop Centre",
  legal_aid: "Legal aid",
  shelter: "Shelter / safe house",
};

export const ROLE_ICON: Record<OrgRole, IconName> = {
  admin: "shieldUser",
  police: "police",
  one_stop_centre: "hospital",
  legal_aid: "justice",
  shelter: "shelter",
};
