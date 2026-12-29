"use client";

import { useEffect, useRef, useState } from "react";

// DEMO ACCESS ONLY. This is a cosmetic gate, not an authentication system: the "password" is a
// plain string compared in the browser, visible to anyone who opens devtools. There is no hash,
// no server check, and nothing behind this screen is real data. Do not treat this as security,
// and never put a real credential here — the whole point is that it only has to look serious.
const DEMO_PASSCODE = "envera-control";

function ScrambleLine({ text, speed = 22 }: { text: string; speed?: number }) {
  const [display, setDisplay] = useState(text);
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&";

  useEffect(() => {
    let frame = 0;
    const totalFrames = text.length * 2;
    const id = setInterval(() => {
      frame += 1;
      const revealed = Math.min(text.length, Math.floor((frame / totalFrames) * text.length));
      let out = text.slice(0, revealed);
      for (let i = revealed; i < text.length; i++) {
        out += text[i] === " " ? " " : chars[Math.floor(Math.random() * chars.length)];
      }
      setDisplay(out);
      if (frame >= totalFrames) clearInterval(id);
    }, speed);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <span>{display}</span>;
}

export function Gate({ onUnlock }: { onUnlock: () => void }) {
  const [value, setValue] = useState("");
  const [denied, setDenied] = useState(false);
  const [checking, setChecking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (checking) return;
    setChecking(true);
    setDenied(false);
    // A deliberate pause: it reads as a real check, not a <form> that just compares a string.
    window.setTimeout(() => {
      if (value.trim().toLowerCase() === DEMO_PASSCODE) {
        onUnlock();
      } else {
        setDenied(true);
        setChecking(false);
      }
    }, 650);
  }

  return (
    <div className="control-grid relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-[#020814] px-5 py-16">
      <div className="control-sweep" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#020814] via-transparent to-[#020814]" />

      <div className="label absolute left-4 top-4 text-ice/25 sm:left-6 sm:top-6">Demo environment · illustrative UI</div>

      <form
        onSubmit={submit}
        className={`relative w-full max-w-[420px] border border-ice/15 bg-navy-deep/80 p-7 backdrop-blur-sm sm:p-9 ${denied ? "control-shake" : ""}`}
      >
        <span className="control-corner left-0 top-0 border-l-2 border-t-2" />
        <span className="control-corner right-0 top-0 border-r-2 border-t-2" />
        <span className="control-corner bottom-0 left-0 border-b-2 border-l-2" />
        <span className="control-corner bottom-0 right-0 border-b-2 border-r-2" />

        <div className="control-mono flex items-center gap-2 text-[0.68rem] tracking-[0.14em] text-[#4ade80]">
          <span className="relative inline-block h-[7px] w-[7px] rounded-full bg-[#4ade80] control-pulse" />
          SECURE NODE · AES-256-GCM
        </div>

        <h1 className="mt-5 text-[1.5rem] font-light tracking-[-0.02em] text-ice">Trade Control</h1>
        <p className="control-mono mt-2 text-[0.72rem] leading-relaxed text-ice/45">
          <ScrambleLine text="RESTRICTED ACCESS · AUTHORISED PERSONNEL ONLY" />
        </p>

        <label className="control-mono mt-7 block text-[0.65rem] tracking-[0.1em] text-ice/50" htmlFor="control-passcode">
          ACCESS CODE
        </label>
        <div className="relative mt-2">
          <input
            ref={inputRef}
            id="control-passcode"
            type="password"
            autoComplete="off"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setDenied(false);
            }}
            className="control-mono w-full border border-ice/20 bg-black/40 px-4 py-3 text-[0.95rem] tracking-[0.2em] text-ice outline-none transition-colors duration-300 focus:border-[#4ade80]/60"
            placeholder="••••••••••••"
          />
          <span className="control-cursor control-mono pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ice/30">▍</span>
        </div>

        {denied ? (
          <p className="control-mono mt-3 text-[0.7rem] tracking-[0.08em] text-[#f87171]">ACCESS DENIED · CODE NOT RECOGNISED</p>
        ) : (
          <p className="control-mono mt-3 text-[0.7rem] tracking-[0.08em] text-ice/25">AWAITING INPUT</p>
        )}

        <button
          type="submit"
          disabled={checking}
          className="btn-sulphur mt-6 w-full px-6 py-3.5 text-[0.78rem] font-medium tracking-[0.1em] text-navy uppercase transition-opacity duration-300 disabled:opacity-60"
        >
          {checking ? "Authenticating…" : "Authenticate"}
        </button>

        <p className="control-mono mt-5 text-center text-[0.62rem] leading-relaxed text-ice/20">
          SESSION WILL BE LOGGED · TLS 1.3 · NODE BK-07
        </p>
      </form>
    </div>
  );
}
