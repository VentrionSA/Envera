"use client";

import { useState } from "react";
import { Gate } from "./Gate";
import { Dashboard } from "./Dashboard";

export function ControlApp() {
  const [unlocked, setUnlocked] = useState(false);
  return unlocked ? <Dashboard onLock={() => setUnlocked(false)} /> : <Gate onUnlock={() => setUnlocked(true)} />;
}
