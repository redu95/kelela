// Shared (client + server). Labels and quick-reply templates for referrals.
import type { ConsentRoute, ReferralNeed, ReferralStatus, ReferralUrgency, ShareField } from "./types";

export const MESSAGE_TEMPLATES = [
  "Bed available – we can receive her.",
  "No space right now.",
  "Pickup arranged – call our desk for details.",
  "Please call our desk.",
  "She has arrived safely.",
  "Medical check completed.",
  "Legal aid appointment set.",
  "We need more time – will update within 2 hours.",
];

export const NEED_LABEL: Record<ReferralNeed, string> = {
  safe_accommodation: "Safe accommodation",
  medical: "Medical care",
  legal: "Legal support",
  counselling: "Counselling",
  protection: "Police protection",
};

export const URGENCY_LABEL: Record<ReferralUrgency, string> = { now: "Now", today: "Today", this_week: "This week" };

export const FIELD_LABEL: Record<ShareField, string> = {
  reference: "Reference code",
  area: "Area (sub-city)",
  abuse_type: "Type of violence",
  details: "Her written details",
  callback_phone: "Her callback number",
  location: "Live location (if not expired)",
};

export const CONSENT_LABEL: Record<ConsentRoute, string> = {
  prior_choice: "She chose this type of organisation",
  in_app: "She approved in the app",
  verbal: "Verbal consent recorded",
  break_glass: "EMERGENCY – shared without her answer",
};

export const STATUS_LABEL: Record<ReferralStatus, string> = {
  awaiting_consent: "Waiting for her consent",
  consent_declined: "She said no",
  sent: "Sent",
  accepted: "Accepted",
  declined: "Declined",
  arrived: "She arrived",
  closed: "Closed",
  withdrawn: "She withdrew consent",
};

export const DECLINE_REASONS = ["No space right now", "Not the right service", "Outside our area", "Other"];
