// Soft emergency notification sound using the Web Audio API.
let ctx = null;
let current = null;

let muted = localStorage.getItem("erescue_alarm_muted") === "1";

function getContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

export async function unlockAudio() {
  const c = getContext();
  if (!c) return false;

  if (c.state === "suspended") {
    try {
      await c.resume();
    } catch {
      // Needs a user gesture
    }
  }

  return c.state === "running";
}

export const audioReady = () =>
  Boolean(ctx && ctx.state === "running");

export const isMuted = () => muted;

export function setMuted(value) {
  muted = value;
  localStorage.setItem("erescue_alarm_muted", value ? "1" : "0");

  if (value) stopAlarm();
}

export function stopAlarm() {
  if (current) {
    try {
      current.stop();
    } catch {
      // Already stopped
    }
    current = null;
  }
}

// Soft double-beep for new SOS alerts on the admin dashboard.
export function playAlarm(seconds = 0.8) {
  if (muted) return false;

  const c = getContext();
  if (!c || c.state !== "running") return false;

  stopAlarm();

  const osc = c.createOscillator();
  const gain = c.createGain();

  const start = c.currentTime;

  osc.type = "sine";

  // Gentle two-tone notification
  osc.frequency.setValueAtTime(660, start);
  osc.frequency.setValueAtTime(740, start + 0.30);

  gain.gain.setValueAtTime(0.0001, start);

  // First beep
  gain.gain.exponentialRampToValueAtTime(0.07, start + 0.03);
  gain.gain.setValueAtTime(0.07, start + 0.15);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.20);

  // Second beep
  gain.gain.setValueAtTime(0.0001, start + 0.30);
  gain.gain.exponentialRampToValueAtTime(0.07, start + 0.33);
  gain.gain.setValueAtTime(0.07, start + 0.45);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);

  osc.connect(gain).connect(c.destination);

  osc.start(start);
  osc.stop(start + 0.60);

  current = osc;

  osc.onended = () => {
    if (current === osc) current = null;
  };

  return true;
}

// Short soft double beep for user-side notifications.
export function playBeep() {
  const c = getContext();
  if (!c || c.state !== "running") return false;

  [0, 0.3].forEach((delay) => {
    const osc = c.createOscillator();
    const gain = c.createGain();

    osc.type = "sine";
    osc.frequency.value = 880;

    gain.gain.setValueAtTime(0.0001, c.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(
      0.25,
      c.currentTime + delay + 0.03
    );
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      c.currentTime + delay + 0.22
    );

    osc.connect(gain).connect(c.destination);

    osc.start(c.currentTime + delay);
    osc.stop(c.currentTime + delay + 0.25);
  });

  return true;
}

// Unlock audio on first click or key press.
const unlockOnce = () => {
  unlockAudio().then((ok) => {
    if (ok) {
      window.removeEventListener("pointerdown", unlockOnce);
      window.removeEventListener("keydown", unlockOnce);
    }
  });
};

window.addEventListener("pointerdown", unlockOnce);
window.addEventListener("keydown", unlockOnce);