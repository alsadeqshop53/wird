export type KhushuChannelId = 'rain' | 'breeze' | 'stream' | 'night';

export interface KhushuChannelMeta {
  id: KhushuChannelId;
  titleAr: string;
  subtitleAr: string;
}

export const KHUSHU_CHANNELS: KhushuChannelMeta[] = [
  {
    id: 'rain',
    titleAr: 'مطر ليلي هادئ',
    subtitleAr: 'زخّات ناعمة تبعث السكينة أثناء التلاوة',
  },
  {
    id: 'breeze',
    titleAr: 'نسيم السَّحَر',
    subtitleAr: 'هواء فجرٍ لطيف للخلوة وقيام الليل',
  },
  {
    id: 'stream',
    titleAr: 'خرير نهر صافٍ',
    subtitleAr: 'جريان ماء هادئ يصفّي الذهن للتدبّر',
  },
  {
    id: 'night',
    titleAr: 'سكون الليل الدافئ',
    subtitleAr: 'طبقة صوتية خافتة تحجب ضوضاء المحيط',
  },
];

export interface KhushuPreset {
  id: string;
  labelAr: string;
  levels: Record<KhushuChannelId, number>;
}

export const KHUSHU_PRESETS: KhushuPreset[] = [
  {
    id: 'tilawah',
    labelAr: 'تلاوة وتدبّر',
    levels: { rain: 45, breeze: 15, stream: 0, night: 25 },
  },
  {
    id: 'qiyam',
    labelAr: 'خلوة وقيام ليل',
    levels: { rain: 15, breeze: 45, stream: 0, night: 35 },
  },
  {
    id: 'study',
    labelAr: 'طلب علم وتركيز',
    levels: { rain: 25, breeze: 0, stream: 45, night: 15 },
  },
  {
    id: 'sleep',
    labelAr: 'أذكار النوم',
    levels: { rain: 35, breeze: 25, stream: 0, night: 45 },
  },
];

interface ActiveChannelNodes {
  source: AudioBufferSourceNode;
  gain: GainNode;
  lfo?: OscillatorNode;
}

/**
 * 100% Offline procedural Web Audio API soundscape synthesizer.
 * Zero network requests, zero broken MP3 streams, ultra-low CPU footprint.
 */
class KhushuAmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private channels = new Map<KhushuChannelId, ActiveChannelNodes>();
  private running = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.7;
      this.masterGain.connect(this.ctx.destination);
    }
    return this.ctx;
  }

  private createNoiseBuffer(
    ctx: AudioContext,
    type: 'pink' | 'brown',
    seconds = 4
  ): AudioBuffer {
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    if (type === 'brown') {
      let lastOut = 0;
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.8;
      }
      return buffer;
    }

    // Pink noise (Paul Kellet's refined filter)
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.153852;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
      b6 = white * 0.115926;
    }
    return buffer;
  }

  private buildChannel(
    ctx: AudioContext,
    id: KhushuChannelId,
    levelPct: number
  ): ActiveChannelNodes {
    const source = ctx.createBufferSource();
    source.loop = true;

    const gain = ctx.createGain();
    const targetGain = Math.max(0, Math.min(1, levelPct / 100)) * 0.35;
    gain.gain.setValueAtTime(targetGain, ctx.currentTime);

    let lfo: OscillatorNode | undefined;

    if (id === 'rain') {
      source.buffer = this.createNoiseBuffer(ctx, 'pink', 4);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1150;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 220;
      source.connect(hp);
      hp.connect(lp);
      lp.connect(gain);
    } else if (id === 'breeze') {
      source.buffer = this.createNoiseBuffer(ctx, 'pink', 5);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 340;
      bp.Q.value = 2.4;

      lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.11;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 110;
      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);
      lfo.start();

      source.connect(bp);
      bp.connect(gain);
    } else if (id === 'stream') {
      source.buffer = this.createNoiseBuffer(ctx, 'pink', 4);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 780;
      bp.Q.value = 1.4;

      lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.32;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 190;
      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);
      lfo.start();

      source.connect(bp);
      bp.connect(gain);
    } else {
      source.buffer = this.createNoiseBuffer(ctx, 'brown', 5);
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 210;
      source.connect(lp);
      lp.connect(gain);
    }

    if (this.masterGain) {
      gain.connect(this.masterGain);
    }
    source.start();
    return { source, gain, lfo };
  }

  public start(levels: Record<KhushuChannelId, number>): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    if (this.running) {
      this.updateLevels(levels);
      return true;
    }

    for (const ch of KHUSHU_CHANNELS) {
      const nodes = this.buildChannel(ctx, ch.id, levels[ch.id] ?? 0);
      this.channels.set(ch.id, nodes);
    }
    this.running = true;
    return true;
  }

  public updateLevels(levels: Record<KhushuChannelId, number>): void {
    if (!this.ctx || !this.running) return;
    const now = this.ctx.currentTime;
    for (const [id, nodes] of this.channels.entries()) {
      const target = Math.max(0, Math.min(1, (levels[id] ?? 0) / 100)) * 0.35;
      nodes.gain.gain.setTargetAtTime(target, now, 0.08);
    }
  }

  public stop(): void {
    for (const nodes of this.channels.values()) {
      try {
        nodes.source.stop();
        nodes.source.disconnect();
      } catch {
        // Ignore already stopped sources
      }
      if (nodes.lfo) {
        try {
          nodes.lfo.stop();
          nodes.lfo.disconnect();
        } catch {
          // Ignore
        }
      }
      try {
        nodes.gain.disconnect();
      } catch {
        // Ignore
      }
    }
    this.channels.clear();
    this.running = false;
  }
}

export const khushuAudioEngine = new KhushuAmbientAudioEngine();
