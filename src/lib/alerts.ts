// SERVER ONLY. Silent alerts raised by the code word or the duress PIN.
// Uses her chosen home region (no GPS prompt that could give her away).
import { audit, db, locationExpiry, newId, newReferenceCode } from "./store";
import { nearestServices, regionCenter } from "./geo";
import type { Alert, AlertTrigger, Profile } from "./types";

export function raiseSilentAlert(profile: Profile, trigger: Exclude<AlertTrigger, "sos_button">): Alert {
  const center = regionCenter(profile.homeRegionId);
  const alert: Alert = {
    id: newId(),
    referenceCode: newReferenceCode(),
    createdAt: new Date().toISOString(),
    trigger,
    regionId: profile.homeRegionId,
    location: { ...center, precision: "region" },
    expiresAt: locationExpiry(),
    recipients: profile.defaultRecipients,
    assignedServiceId: nearestServices(center, profile.defaultRecipients, 1)[0]?.id,
    status: "new",
    ownerProfileId: profile.id,
  };
  db.alerts.unshift(alert);
  audit("System", `silent alert (${trigger === "code_word" ? "code word" : "duress PIN"})`, alert.referenceCode);
  return alert;
}
