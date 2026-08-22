import { useEffect, useRef, useState, useCallback } from 'react';

// Procedural Web Audio Synthesizer Hook
export function useSoundFX() {
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [masterVolume, setMasterVolume] = useState<number>(0.7);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);

  // Noise generator nodes for continuous rain simulation
  const rainSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const rainFilterRef = useRef<BiquadFilterNode | null>(null);
  const rainGainRef = useRef<GainNode | null>(null);

  // Alarm Klaxon interval ref
  const klaxonIntervalRef = useRef<number | null>(null);
  const isAlarmPlayingRef = useRef<boolean>(false);

  // Initialize or get AudioContext
  const getAudioContext = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(masterVolume, ctx.currentTime);
      masterGain.connect(ctx.destination);

      audioCtxRef.current = ctx;
      masterGainRef.current = masterGain;

      // Create pink/white noise buffer for rain engine
      initRainEngine(ctx, masterGain);
    }

    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }

    return audioCtxRef.current;
  }, [masterVolume]);

  // Create infinite looped procedural pink/white noise buffer
  const initRainEngine = (ctx: AudioContext, destination: GainNode) => {
    try {
      const bufferSize = ctx.sampleRate * 2; // 2 seconds loop
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        // Pink noise filter algorithm (Paul Kellet's method)
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
      }

      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(400, ctx.currentTime);
      filter.Q.setValueAtTime(1.5, ctx.currentTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, ctx.currentTime);

      noiseSource.connect(filter);
      filter.connect(gain);
      gain.connect(destination);

      noiseSource.start(0);
      rainSourceRef.current = noiseSource;
      rainFilterRef.current = filter;
      rainGainRef.current = gain;
    } catch {
      // Ignore audio initialization errors if browser restricts autoplay
    }
  };

  // Keep master gain in sync
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current) {
      const targetGain = isMuted ? 0 : masterVolume;
      masterGainRef.current.gain.setTargetAtTime(targetGain, audioCtxRef.current.currentTime, 0.05);
    }
  }, [isMuted, masterVolume]);

  // 1. Futuristic UI Button Click / Hover Blip
  const playBlip = useCallback((freq = 1100, type: OscillatorType = 'sine', duration = 0.04) => {
    if (isMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx || !masterGainRef.current) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.3, ctx.currentTime + duration * 0.4);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.7, ctx.currentTime + duration);

      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(masterGainRef.current);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
    } catch {
      // Audio context might be restricted
    }
  }, [isMuted, getAudioContext]);

  // 2. Resonant Filter Sweep (for drawer / modal transitions)
  const playSweep = useCallback((direction: 'open' | 'close' = 'open') => {
    if (isMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx || !masterGainRef.current) return;

      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      const startFreq = direction === 'open' ? 240 : 800;
      const endFreq = direction === 'open' ? 800 : 240;

      osc.frequency.setValueAtTime(direction === 'open' ? 140 : 200, ctx.currentTime);

      filter.type = 'bandpass';
      filter.Q.setValueAtTime(4.0, ctx.currentTime);
      filter.frequency.setValueAtTime(startFreq, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + 0.18);

      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.2);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGainRef.current);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.2);
    } catch {
      // Ignore
    }
  }, [isMuted, getAudioContext]);

  // 3. Ascending/Descending Theme Switch Chime
  const playThemeChime = useCallback((ascending = true) => {
    if (isMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx || !masterGainRef.current) return;

      const notes = ascending ? [440, 659.25, 880, 1318.5] : [1318.5, 880, 659.25, 440];
      notes.forEach((freq, idx) => {
        const startTime = ctx.currentTime + idx * 0.055;
        const osc = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);
        
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(freq * 1.5, startTime);

        gain.gain.setValueAtTime(0.15, startTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.28);

        osc.connect(gain);
        osc2.connect(gain);
        gain.connect(masterGainRef.current!);

        osc.start(startTime);
        osc2.start(startTime);
        osc.stop(startTime + 0.3);
        osc2.stop(startTime + 0.3);
      });
    } catch {
      // Ignore
    }
  }, [isMuted, getAudioContext]);

  // 4. Sub-bass Thunder or Seismic Tremor Rumble
  const playThunder = useCallback((intensity = 1.0) => {
    if (isMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx || !masterGainRef.current) return;

      // Low frequency oscillator
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(75, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(32, ctx.currentTime + 1.2);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(140, ctx.currentTime);

      const duration = 1.4 * intensity;
      gain.gain.setValueAtTime(0.35 * Math.min(intensity, 1.5), ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGainRef.current);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);

      // Add a crack noise burst at start
      const crackBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.08, ctx.sampleRate);
      const data = crackBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.02));
      }
      const crackSource = ctx.createBufferSource();
      crackSource.buffer = crackBuffer;
      const crackGain = ctx.createGain();
      crackGain.gain.setValueAtTime(0.4 * intensity, ctx.currentTime);
      crackSource.connect(crackGain);
      crackGain.connect(masterGainRef.current);
      crackSource.start(ctx.currentTime);
    } catch {
      // Ignore
    }
  }, [isMuted, getAudioContext]);

  // 5. Seismic Vibration Drone
  const playSeismicPulse = useCallback((richter = 5.0) => {
    if (isMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx || !masterGainRef.current) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(42 + (richter * 3.5), ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(35, ctx.currentTime + 0.8);

      const volume = Math.min(0.4, (richter / 10) * 0.35);
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.9);

      osc.connect(gain);
      gain.connect(masterGainRef.current);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.9);
    } catch {
      // Ignore
    }
  }, [isMuted, getAudioContext]);

  // 6. Dynamic Rain / Storm Modulation (0 to 200 mm/h)
  const setRainIntensity = useCallback((rainRate: number) => {
    if (!rainGainRef.current || !rainFilterRef.current || !audioCtxRef.current) return;
    try {
      const ctx = audioCtxRef.current;
      const normalized = Math.min(Math.max(rainRate / 200, 0), 1);
      
      // Modulate lowpass cutoff from 300Hz up to 3200Hz
      const targetFreq = 300 + normalized * 2900;
      rainFilterRef.current.frequency.setTargetAtTime(targetFreq, ctx.currentTime, 0.1);

      // Modulate volume from 0 to 0.25
      const targetVol = isMuted ? 0 : normalized * 0.22;
      rainGainRef.current.gain.setTargetAtTime(targetVol, ctx.currentTime, 0.1);
    } catch {
      // Ignore
    }
  }, [isMuted]);

  // 7. Tactical Pulsing Klaxon Warning Alarm (Alternating 440Hz / 880Hz with stereo pan)
  const setAlarmActive = useCallback((active: boolean) => {
    if (active === isAlarmPlayingRef.current) return;
    isAlarmPlayingRef.current = active;

    if (!active) {
      if (klaxonIntervalRef.current) {
        clearInterval(klaxonIntervalRef.current);
        klaxonIntervalRef.current = null;
      }
      return;
    }

    if (isMuted) return;

    let toggle = false;
    const triggerTone = () => {
      try {
        const ctx = getAudioContext();
        if (!ctx || !masterGainRef.current) return;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

        osc.type = 'sawtooth';
        const freq = toggle ? 880 : 554.37; // Alternating tones
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        if (panner) {
          panner.pan.setValueAtTime(toggle ? 0.6 : -0.6, ctx.currentTime);
        }

        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);

        if (panner) {
          osc.connect(panner);
          panner.connect(gain);
        } else {
          osc.connect(gain);
        }
        gain.connect(masterGainRef.current);

        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.23);
        toggle = !toggle;
      } catch {
        // Ignore
      }
    };

    triggerTone();
    klaxonIntervalRef.current = window.setInterval(triggerTone, 280);
  }, [isMuted, getAudioContext]);

  // 8. Futuristic Startup Confirmation Audio Ping
  const playStartupChime = useCallback(() => {
    if (isMuted) return;
    try {
      const ctx = getAudioContext();
      if (!ctx || !masterGainRef.current) return;

      const chords = [523.25, 659.25, 783.99, 1046.50, 1318.51]; // C Major Sci-Fi Arp
      chords.forEach((freq, idx) => {
        const startTime = ctx.currentTime + idx * 0.08;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0.2, startTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.6);

        osc.connect(gain);
        gain.connect(masterGainRef.current!);

        osc.start(startTime);
        osc.stop(startTime + 0.65);
      });
    } catch {
      // Ignore
    }
  }, [isMuted, getAudioContext]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (klaxonIntervalRef.current) {
        clearInterval(klaxonIntervalRef.current);
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return {
    isMuted,
    toggleMute: () => setIsMuted(prev => !prev),
    masterVolume,
    setMasterVolume,
    playBlip,
    playSweep,
    playThemeChime,
    playThunder,
    playSeismicPulse,
    setRainIntensity,
    setAlarmActive,
    playStartupChime,
    unlockAudio: getAudioContext
  };
}
