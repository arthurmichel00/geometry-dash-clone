/**
 * AUDIOMANAGER.TS - The DJ of Our Game!
 * =====================================
 *
 * This class handles:
 * - Loading music files
 * - Playing and pausing music
 * - Sound effects (jump, death, etc.)
 *
 * WEB AUDIO API:
 * -------------
 * Browsers have a built-in audio system called the "Web Audio API"
 * It's like having a tiny recording studio in your browser!
 *
 * IMPORTANT: Browsers require a user interaction (click/tap) before
 * playing audio. This is to prevent annoying auto-playing sounds!
 */

export class AudioManager {
  // The AudioContext is the main controller for all audio
  private audioContext: AudioContext | null = null;

  // Currently playing music
  private musicSource: AudioBufferSourceNode | null = null;
  private musicBuffer: AudioBuffer | null = null;

  // When did the music start? (for syncing gameplay)
  private musicStartTime: number = 0;

  // Volume controls (0 = silent, 1 = full volume)
  private musicVolume: number = 0.4;
  private sfxVolume: number = 0.7;

  // Sound effect buffers
  private jumpSound: AudioBuffer | null = null;
  private deathSound: AudioBuffer | null = null;
  private portalSound: AudioBuffer | null = null;

  // Music loop control
  private musicPlaying: boolean = false;
  private musicNodes: AudioNode[] = []; // Track all nodes so we can stop them

  /**
   * Initialize the audio system
   * Must be called after a user interaction (click/tap)!
   */
  async init(): Promise<void> {
    // Create the audio context
    this.audioContext = new AudioContext();

    // Create simple sound effects (we generate them with code!)
    this.jumpSound = this.createJumpSound();
    this.deathSound = this.createDeathSound();
    this.portalSound = this.createPortalSound();

    // Start the background music!
    this.startProceduralMusic();

    console.log('🔊 Audio system initialized!');
  }

  /**
   * START PROCEDURAL MUSIC - Making music with math! 🎵
   * ===================================================
   *
   * Instead of loading an MP3 file, we CREATE music using code!
   * This is how old video games made their music (NES, Game Boy, etc.)
   *
   * MUSIC THEORY BASICS:
   * - BPM = "Beats Per Minute" - how fast the song is
   * - Stereo Madness is 160 BPM (pretty fast!)
   * - Notes are just sound waves vibrating at different speeds (frequencies)
   * - A4 = 440 Hz means the string vibrates 440 times per second
   *
   * We use OSCILLATORS - electronic circuits that make waves.
   * Different wave shapes make different sounds:
   * - "sine" = smooth, pure tone (like a flute)
   * - "square" = buzzy, electronic (like old video games!)
   * - "sawtooth" = harsh, bright (like a synth lead)
   * - "triangle" = softer than square (like a music box)
   */
  startProceduralMusic(): void {
    if (!this.audioContext) return;

    this.musicPlaying = true;

    // Stereo Madness tempo
    const BPM = 160;
    const beatDuration = 60 / BPM; // How long one beat lasts (in seconds)

    // Musical notes as frequencies (Hz)
    // This is the C minor scale - it sounds dark and energetic!
    const notes = {
      C3: 130.81,
      Eb3: 155.56,
      G3: 196.00,
      C4: 261.63,
      Eb4: 311.13,
      G4: 392.00,
      C5: 523.25,
    };

    // The melody pattern (which notes to play)
    // Each number is which beat to play on (0, 1, 2, 3 in a 4-beat measure)
    const bassPattern = [
      { beat: 0, note: notes.C3, duration: 0.2 },
      { beat: 1, note: notes.C3, duration: 0.1 },
      { beat: 2, note: notes.Eb3, duration: 0.2 },
      { beat: 3, note: notes.G3, duration: 0.1 },
    ];

    const melodyPattern = [
      { beat: 0, note: notes.C5, duration: 0.15 },
      { beat: 0.5, note: notes.G4, duration: 0.1 },
      { beat: 2, note: notes.Eb4, duration: 0.15 },
      { beat: 2.5, note: notes.C4, duration: 0.1 },
    ];

    // Schedule the music to play in a loop
    const loopLength = 4 * beatDuration; // 4 beats per loop
    let loopCount = 0;

    const scheduleLoop = () => {
      if (!this.musicPlaying || !this.audioContext) return;

      const currentTime = this.audioContext.currentTime;
      const loopStartTime = currentTime + 0.1; // Small buffer to prevent glitches

      // Schedule bass notes (low, thumpy sounds)
      for (const note of bassPattern) {
        const noteTime = loopStartTime + note.beat * beatDuration;
        this.scheduleNote(noteTime, note.note, note.duration, 'square', 0.15);
      }

      // Schedule melody notes (higher, catchier sounds)
      for (const note of melodyPattern) {
        const noteTime = loopStartTime + note.beat * beatDuration;
        this.scheduleNote(noteTime, note.note, note.duration, 'sawtooth', 0.08);
      }

      // Schedule kick drum on beats 0 and 2 (the "boom boom")
      this.scheduleKick(loopStartTime);
      this.scheduleKick(loopStartTime + 2 * beatDuration);

      // Schedule hi-hat on every half beat (the "tss tss tss")
      for (let i = 0; i < 8; i++) {
        this.scheduleHiHat(loopStartTime + i * beatDuration * 0.5);
      }

      loopCount++;

      // Schedule next loop
      setTimeout(scheduleLoop, loopLength * 1000 * 0.9);
    };

    // Start the loop!
    scheduleLoop();
    console.log('🎵 Procedural music started!');
  }

  /**
   * Schedule a musical note to play at a specific time
   *
   * @param time - When to play (in AudioContext time)
   * @param frequency - The pitch (higher number = higher sound)
   * @param duration - How long the note lasts
   * @param waveType - The shape of the sound wave
   * @param volume - How loud (0 to 1)
   */
  private scheduleNote(
    time: number,
    frequency: number,
    duration: number,
    waveType: OscillatorType,
    volume: number
  ): void {
    if (!this.audioContext) return;

    // Create an oscillator (the thing that makes the sound)
    const osc = this.audioContext.createOscillator();
    osc.type = waveType;
    osc.frequency.value = frequency;

    // Create a gain node (volume control)
    const gain = this.audioContext.createGain();
    gain.gain.value = 0;

    // Connect: oscillator -> volume -> speakers
    osc.connect(gain);
    gain.connect(this.audioContext.destination);

    // Schedule the volume envelope (how the note fades in and out)
    // This makes it sound more musical instead of just "beep"
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume * this.musicVolume, time + 0.01); // Quick fade in
    gain.gain.linearRampToValueAtTime(0, time + duration); // Fade out

    // Start and stop the oscillator
    osc.start(time);
    osc.stop(time + duration + 0.1);
  }

  /**
   * Schedule a kick drum sound (the low "boom")
   * We make this by starting at a high frequency and quickly sliding down
   */
  private scheduleKick(time: number): void {
    if (!this.audioContext) return;

    const osc = this.audioContext.createOscillator();
    osc.type = 'sine';

    const gain = this.audioContext.createGain();

    osc.connect(gain);
    gain.connect(this.audioContext.destination);

    // Start at 150Hz and slide down to 40Hz (makes a "boom" sound)
    osc.frequency.setValueAtTime(150, time);
    osc.frequency.exponentialRampToValueAtTime(40, time + 0.1);

    // Quick fade out
    gain.gain.setValueAtTime(0.3 * this.musicVolume, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + 0.2);

    osc.start(time);
    osc.stop(time + 0.2);
  }

  /**
   * Schedule a hi-hat sound (the high "tss")
   * We make this using noise (random values)
   */
  private scheduleHiHat(time: number): void {
    if (!this.audioContext) return;

    // For hi-hat, we use a very short noise burst
    // Create a buffer with random noise
    const duration = 0.05;
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
    const data = buffer.getChannelData(0);

    // Fill with random noise (white noise)
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() - 0.5) * 2;
    }

    // Create a buffer source
    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;

    // High-pass filter to make it sound more like a hi-hat (remove low frequencies)
    const filter = this.audioContext.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 7000; // Only let high frequencies through

    const gain = this.audioContext.createGain();
    gain.gain.setValueAtTime(0.1 * this.musicVolume, time);
    gain.gain.exponentialRampToValueAtTime(0.01, time + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.audioContext.destination);

    source.start(time);
  }

  /**
   * Stop the procedural music
   */
  stopProceduralMusic(): void {
    this.musicPlaying = false;
  }

  /**
   * Create a simple jump sound using code!
   * This is called "synthesizing" a sound
   */
  private createJumpSound(): AudioBuffer | null {
    if (!this.audioContext) return null;

    // Create a short buffer (0.1 seconds)
    const duration = 0.1;
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
    const data = buffer.getChannelData(0);

    // Generate a quick "blip" sound
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Frequency that goes up quickly (like a video game jump)
      const frequency = 400 + (t * 2000);
      // Amplitude that fades out
      const amplitude = Math.max(0, 1 - t * 10);
      // Sine wave at that frequency
      data[i] = Math.sin(2 * Math.PI * frequency * t) * amplitude;
    }

    return buffer;
  }

  /**
   * Create a death/crash sound
   */
  private createDeathSound(): AudioBuffer | null {
    if (!this.audioContext) return null;

    const duration = 0.3;
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
    const data = buffer.getChannelData(0);

    // Generate a "crunch" noise
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Descending frequency (going down = sad sound)
      const frequency = 200 - (t * 150);
      const amplitude = Math.max(0, 1 - t * 3);
      // Mix sine wave with noise for that "crash" feeling
      const noise = (Math.random() - 0.5) * 0.3;
      data[i] = (Math.sin(2 * Math.PI * frequency * t) + noise) * amplitude;
    }

    return buffer;
  }

  /**
   * Create a portal transition sound
   */
  private createPortalSound(): AudioBuffer | null {
    if (!this.audioContext) return null;

    const duration = 0.2;
    const sampleRate = this.audioContext.sampleRate;
    const buffer = this.audioContext.createBuffer(1, duration * sampleRate, sampleRate);
    const data = buffer.getChannelData(0);

    // Generate a "whoosh" effect
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate;
      // Sweeping frequency
      const frequency = 300 + Math.sin(t * 20) * 200;
      const amplitude = Math.max(0, 1 - t * 5);
      data[i] = Math.sin(2 * Math.PI * frequency * t) * amplitude * 0.5;
    }

    return buffer;
  }

  /**
   * Play the jump sound
   */
  playJump(): void {
    this.playSound(this.jumpSound);
  }

  /**
   * Play the death sound
   */
  playDeath(): void {
    this.playSound(this.deathSound);
  }

  /**
   * Play the portal sound
   */
  playPortal(): void {
    this.playSound(this.portalSound);
  }

  /**
   * Helper to play a sound buffer
   */
  private playSound(buffer: AudioBuffer | null): void {
    if (!this.audioContext || !buffer) return;

    // Create a source node (like a CD player)
    const source = this.audioContext.createBufferSource();
    source.buffer = buffer;

    // Create a volume control
    const gainNode = this.audioContext.createGain();
    gainNode.gain.value = this.sfxVolume;

    // Connect: source -> volume -> speakers
    source.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    // Play!
    source.start();
  }

  /**
   * Load a music file from URL
   */
  async loadMusic(url: string): Promise<void> {
    if (!this.audioContext) {
      console.warn('Audio not initialized yet!');
      return;
    }

    try {
      // Fetch the audio file
      const response = await fetch(url);
      const arrayBuffer = await response.arrayBuffer();

      // Decode it into an AudioBuffer
      this.musicBuffer = await this.audioContext.decodeAudioData(arrayBuffer);

      console.log('🎵 Music loaded successfully!');
    } catch (error) {
      console.error('Failed to load music:', error);
    }
  }

  /**
   * Start playing the music
   */
  playMusic(): void {
    if (!this.audioContext || !this.musicBuffer) {
      console.warn('Cannot play music - not loaded yet!');
      return;
    }

    // Stop any currently playing music
    this.stopMusic();

    // Create a new source
    this.musicSource = this.audioContext.createBufferSource();
    this.musicSource.buffer = this.musicBuffer;

    // Create volume control
    const gainNode = this.audioContext.createGain();
    gainNode.gain.value = this.musicVolume;

    // Connect: source -> volume -> speakers
    this.musicSource.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    // Remember when we started (for syncing!)
    this.musicStartTime = this.audioContext.currentTime;

    // Play!
    this.musicSource.start();

    console.log('▶️ Music playing!');
  }

  /**
   * Stop the music
   */
  stopMusic(): void {
    if (this.musicSource) {
      try {
        this.musicSource.stop();
      } catch (e) {
        // Ignore errors if already stopped
      }
      this.musicSource = null;
    }
  }

  /**
   * Get current playback time (for syncing level to music)
   */
  getCurrentTime(): number {
    if (!this.audioContext) return 0;
    return this.audioContext.currentTime - this.musicStartTime;
  }

  /**
   * Restart music from the beginning
   */
  restartMusic(): void {
    this.stopMusic();
    if (this.musicBuffer) {
      this.playMusic();
    }
  }
}
