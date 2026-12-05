// SERVER ONLY. Silent alerts raised by the code word or the duress PIN.
// Uses her chosen home region (no GPS prompt that could give her away).
import { db, locationExpiry, newId } from "./store";
import { nearestServices, regionCenter } from "./geo";
import type { Alert, AlertTrigger, Profile } from "./types";

export function raiseSilentAlert(profile: Profile, trigger: Exclude<AlertTrigger, "sos_button">): Alert {
  const center = regionCenter(profile.homeRegionId);
  const alert: Alert = {
    id: newId(),
    createdAt: new Date().toISOString(),
    trigger,
    regionId: profile.homeRegionId,
    location: { ...center, precision: "region" },
    expiresAt: locationExpiry(),
    recipients: profile.defaultRecipients,
    assignedServiceId: nearestServices(center, profile.defaultRecipients, 1)[0]?.id,
    status: "new",
  };
  db.alerts.unshift(alert);
  console.info(JSON.stringify({ event: "alert_created", alert_id: alert.id, trigger }));
  return alert;
}
