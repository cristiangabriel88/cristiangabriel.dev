/**
 * Sound is off until the visitor asks for it. When on: a low room tone,
 * plucked strings for Resonance, and a soft tick for the instruments.
 * Everything is synthesised; there are no audio files.
 */
class Sound {
  ctx: AudioContext | null = null;
  master: GainNode | null = null;
  room: GainNode | null = null;
  on = false;
  private verb: ConvolverNode | null = null;
  private strings = new Map<number, AudioBuffer>();

  private init() {
    if (this.ctx) return;
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);

    // a small synthetic hall: decaying noise as impulse response
    this.verb = this.ctx.createConvolver();
    const len = this.ctx.sampleRate * 3.2;
    const ir = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    this.verb.buffer = ir;
    const wet = this.ctx.createGain();
    wet.gain.value = 0.42;
    this.verb.connect(wet).connect(this.master);

    // room tone: two detuned low sines through a slow filter
    this.room = this.ctx.createGain();
    this.room.gain.value = 0.05;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 320;
    [55, 55.4, 82.5].forEach((f, i) => {
      const o = this.ctx!.createOscillator();
      o.type = i === 2 ? 'triangle' : 'sine';
      o.frequency.value = f;
      const g = this.ctx!.createGain();
      g.gain.value = i === 2 ? 0.18 : 0.5;
      o.connect(g).connect(lp);
      o.start();
    });
    const lfo = this.ctx.createOscillator();
    lfo.frequency.value = 0.05;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain).connect(lp.frequency);
    lfo.start();
    lp.connect(this.room);
    this.room.connect(this.master);
    this.room.connect(this.verb);
  }

  toggle(force?: boolean) {
    this.on = force ?? !this.on;
    if (this.on) this.init();
    if (!this.ctx || !this.master) return this.on;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(this.on ? 0.9 : 0, now, this.on ? 0.6 : 0.15);
    return this.on;
  }

  /** Karplus-Strong plucked string. */
  pluck(freq: number, vel = 0.6) {
    if (!this.on || !this.ctx || !this.master || !this.verb) return;
    const ctx = this.ctx;
    const key = Math.round(freq * 10);
    let buf = this.strings.get(key);
    if (!buf) {
      const sr = ctx.sampleRate;
      buf = ctx.createBuffer(1, Math.round(sr * 3.5), sr);
      const d = buf.getChannelData(0);
      const N = Math.round(sr / freq);
      const ring = new Float32Array(N).map(() => Math.random() * 2 - 1);
      let idx = 0;
      for (let i = 0; i < d.length; i++) {
        const next = (idx + 1) % N;
        const v = (ring[idx] + ring[next]) * 0.4985;
        d[i] = ring[idx];
        ring[idx] = v;
        idx = next;
      }
      this.strings.set(key, buf);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.value = 0.16 * vel;
    const pan = ctx.createStereoPanner();
    pan.pan.value = Math.random() * 1.2 - 0.6;
    src.connect(g).connect(pan);
    pan.connect(this.master);
    pan.connect(this.verb);
    src.start();
  }

  tick(pitch = 1) {
    if (!this.on || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.value = 2400 * pitch;
    const g = ctx.createGain();
    const now = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.06, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    o.connect(g).connect(this.master);
    o.start(now);
    o.stop(now + 0.1);
  }
}

export const sound = new Sound();
