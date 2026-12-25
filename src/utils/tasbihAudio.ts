import type { TasbihTone } from '../types/wird';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => undefined);
  }
  return sharedAudioCtx;
}

/**
 * Plays a serene acoustic sound for Tasbih & Adhkar taps:
 * - 'wood': warm wooden-bead click + warm harmonic chime on milestones (33/66/100)
 * - 'soft': gentle water-drop/bell pulse
 * - 'silent': muted
 */
export function playTasbihSound(
  isMilestone = false,
  tone: TasbihTone = 'wood'
): void {
  if (tone === 'silent') return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (tone === 'soft') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(isMilestone ? 587.33 : 493.88, now);
      osc.frequency.exponentialRampToValueAtTime(
        isMilestone ? 783.99 : 440,
        now + (isMilestone ? 0.22 : 0.065)
      );
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(isMilestone ? 0.07 : 0.04, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + (isMilestone ? 0.34 : 0.09)
      );
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + (isMilestone ? 0.36 : 0.1));
      return;
    }

    // Default 'wood' acoustic wooden-bead tap
    osc.type = isMilestone ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(isMilestone ? 528 : 420, now);
    osc.frequency.exponentialRampToValueAtTime(
      isMilestone ? 660 : 210,
      now + (isMilestone ? 0.18 : 0.045)
    );

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(isMilestone ? 0.09 : 0.055, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      now + (isMilestone ? 0.28 : 0.06)
    );

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + (isMilestone ? 0.3 : 0.07));
  } catch {
    // Ignore audio context errors when browser blocks sound
  }
}
