"use client";

// Survivor app: ONE route. Screens switch by React state, never by URL,
// so browser history only ever shows "Chereka". Nothing is stored on the device.
import { useState } from "react";
import CycleTracker from "@/components/disguise/CycleTracker";
import PinPad from "@/components/disguise/PinPad";
import SurvivorApp from "@/components/survivor/SurvivorApp";
import PhoneFrame from "@/components/shared/PhoneFrame";
import type { Lang } from "@/lib/types";

type Screen = "tracker" | "pin" | "app" | "decoy";

export default function Home() {
  return (
    <PhoneFrame>
      <Survivor />
    </PhoneFrame>
  );
}

function Survivor() {
  const [screen, setScreen] = useState<Screen>("tracker");
  const [lang, setLang] = useState<Lang>("en");
  const [profileId, setProfileId] = useState<string | null>(null);

  if (screen === "pin") {
    return (
      <PinPad
        lang={lang}
        onCancel={() => setScreen("tracker")}
        onUnlocked={(id) => { setProfileId(id); setScreen("app"); }}
        onDecoy={() => setScreen("decoy")}
      />
    );
  }

  if (screen === "app" && profileId) {
    return (
      <SurvivorApp
        lang={lang}
        setLang={setLang}
        profileId={profileId}
        onLock={() => { setProfileId(null); setScreen("tracker"); }}
      />
    );
  }

  // "decoy" = same calendar, but the secret entry is disabled.
  return (
    <CycleTracker
      lang={lang}
      setLang={setLang}
      decoy={screen === "decoy"}
      onSecret={() => setScreen("pin")}
    />
  );
}
