"use client";

// Survivor app: ONE route. Screens switch by React state, never by URL,
// so browser history only ever shows "Chereka". The only thing kept on the
// device is one random key under a calendar-looking name (see lib/device.ts).
import { useState } from "react";
import CycleTracker from "@/components/disguise/CycleTracker";
import PinPad from "@/components/disguise/PinPad";
import SurvivorApp from "@/components/survivor/SurvivorApp";
import Setup from "@/components/survivor/Setup";
import PhoneFrame from "@/components/shared/PhoneFrame";
import InstallMeta from "@/components/disguise/InstallMeta";
import { getDeviceKey } from "@/lib/device";
import type { Lang } from "@/lib/types";

type Screen = "tracker" | "pin" | "setup" | "app" | "decoy";

export default function Home() {
  return (
    <PhoneFrame>
      <InstallMeta />
      <Survivor />
    </PhoneFrame>
  );
}

function Survivor() {
  const [screen, setScreen] = useState<Screen>("tracker");
  const [lang, setLang] = useState<Lang>("en");
  const [profileId, setProfileId] = useState<string | null>(null);
  const [deviceKey, setKey] = useState<string | null>(null);

  // Secret entry: first time on this device → setup; otherwise → PIN.
  function openSecret() {
    const k = getDeviceKey();
    setKey(k);
    setScreen(k ? "pin" : "setup");
  }

  if (screen === "setup") {
    return (
      <Setup
        lang={lang}
        setLang={setLang}
        onCancel={() => setScreen("tracker")}
        onReady={(id) => {
          if (id) { setProfileId(id); setScreen("app"); }
          else openSecret(); // demo profile → ask for its PIN
        }}
      />
    );
  }

  if (screen === "pin" && deviceKey) {
    return (
      <PinPad
        lang={lang}
        deviceKey={deviceKey}
        onCancel={() => setScreen("tracker")}
        onUnlocked={(id) => { setProfileId(id); setScreen("app"); }}
        onDecoy={() => setScreen("decoy")}
        onUnknownDevice={() => setScreen("setup")}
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
      onSecret={openSecret}
    />
  );
}
