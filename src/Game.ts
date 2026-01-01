/**
 * GAME.TS - The Brain of Our Game!
 * =================================
 *
 * A "class" is like a blueprint for creating something.
 * Just like how a cookie cutter makes cookies, this class
 * creates our game object.
 *
 * THE GAME LOOP - The Heartbeat!
 * ------------------------------
 * Games work by doing the same things over and over, really fast:
 *   1. UPDATE - Move things, check collisions, handle input
 *   2. RENDER - Draw everything on screen
 *   3. REPEAT - Do it again! (60 times per second!)
 *
 * This is called a "game loop" - it's like a heartbeat that
 * keeps the game alive!
 */

import { Player } from './Player';
import { Level } from './Level';
import { InputHandler } from './InputHandler';
import { AudioManager } from './AudioManager';

// These are our game settings - like the "rules" of our world
export const GAME_CONFIG = {
  // How big one block is (in pixels)
  BLOCK_SIZE: 30,

  // Where the ground is (from the bottom) - will be set dynamically for fullscreen
  GROUND_Y: 350,

  // How fast the level scrolls (blocks per second)
  // This matches the real Geometry Dash!
  SCROLL_SPEED: 311, // pixels per second (about 10.4 blocks/sec)

  // Gravity - how fast things fall
  // LOWERED from 0.9 to 0.5 to make the game EASIER!
  // Lower number = slower falling = more time to react
  GRAVITY: 0.5,

  // Jump power - how high the player jumps
  // Made slightly stronger to compensate for lower gravity
  JUMP_FORCE: -12,

  // Colors - NOW SUPER VIBRANT! 🌈
  // These colors "pop" more and look more like the real game
  COLORS: {
    BACKGROUND: '#1a0a3e',      // Deep purple-blue (more vibrant!)
    GROUND: '#2a1a6e',          // Rich purple
    GROUND_LINE: '#00ffff',     // Bright cyan line (electric!)
    PLAYER: '#44ff44',          // Bright lime green
    PLAYER_SECONDARY: '#00ffff', // Cyan glow
    SPIKE: '#ff4444',           // Red spikes (danger color!)
    BLOCK: '#4444ff',           // Blue blocks
    BLOCK_HIGHLIGHT: '#6666ff', // Lighter blue highlight
  },
};

// Different states the game can be in
type GameState = 'title' | 'playing' | 'dead' | 'won';

/**
 * The main Game class
 * This holds everything together!
 */
export class Game {
  // The canvas and its "context" (the paintbrush we draw with)
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  // Game objects
  private player: Player;
  private level: Level;
  private input: InputHandler;
  private audio: AudioManager;

  // Game state
  private state: GameState = 'title';
  private isRunning: boolean = false;
  private gameTime: number = 0;         // How long we've been playing
  private lastFrameTime: number = 0;    // When the last frame happened
  private attempts: number = 1;         // How many tries

  // Camera position (how far we've scrolled)
  private cameraX: number = 0;

  // For title screen animation
  private titlePulse: number = 0;

  // Death animation
  private deathTimer: number = 0;
  private deathParticles: { x: number; y: number; vx: number; vy: number; life: number }[] = [];

  /**
   * Constructor - runs when we create a new Game
   * The "constructor" is like the setup instructions
   */
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;

    // Get the 2D drawing context - this is our "paintbrush"!
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not get 2D context');
    }
    this.ctx = ctx;

    // Create our game objects
    this.player = new Player();
    this.level = new Level();
    this.input = new InputHandler();
    this.audio = new AudioManager();

    // Listen for clicks on title screen
    canvas.addEventListener('click', () => this.handleClick());
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.handleClick();
    });

    console.log('🎮 Game created!');
  }

  /**
   * Handle clicks/taps
   */
  private async handleClick(): Promise<void> {
    // If on title screen, start the game!
    if (this.state === 'title') {
      // Initialize audio (must happen after user interaction!)
      await this.audio.init();
      this.state = 'playing';
      console.log('▶️ Game started!');
    }
    // If won, restart
    else if (this.state === 'won') {
      this.restartGame();
    }
  }

  /**
   * Start the game!
   */
  start(): void {
    this.isRunning = true;
    this.lastFrameTime = performance.now();

    // Start the game loop
    this.gameLoop();
  }

  /**
   * THE GAME LOOP - The heart of our game!
   * This runs over and over, about 60 times per second
   */
  private gameLoop = (): void => {
    // Only run if the game is active
    if (!this.isRunning) return;

    // Calculate "delta time" - how much time passed since last frame
    // This helps keep the game speed consistent even on slow computers!
    const currentTime = performance.now();
    const deltaTime = Math.min(0.05, (currentTime - this.lastFrameTime) / 1000); // Cap at 50ms
    this.lastFrameTime = currentTime;

    // Update based on state
    switch (this.state) {
      case 'title':
        this.updateTitle(deltaTime);
        break;
      case 'playing':
        this.update(deltaTime);
        break;
      case 'dead':
        this.updateDeath(deltaTime);
        break;
      case 'won':
        // Just render, no update
        break;
    }

    // Render!
    this.render();

    // Repeat
    requestAnimationFrame(this.gameLoop);
  };

  /**
   * Update title screen animation
   */
  private updateTitle(deltaTime: number): void {
    this.titlePulse += deltaTime * 3;
  }

  /**
   * UPDATE - Move everything and check collisions
   */
  private update(deltaTime: number): void {
    // Add to our total game time
    this.gameTime += deltaTime;

    // Move the camera (scroll the level)
    this.cameraX += GAME_CONFIG.SCROLL_SPEED * deltaTime;

    // *** THE FIX! ***
    // Keep the player's X position synced with the camera!
    // In Geometry Dash, the player stays at a fixed SCREEN position
    // (about 100 pixels from the left edge) while the world scrolls.
    //
    // Since we draw using world coordinates and then translate by -cameraX,
    // the player's world X must be: cameraX + (desired screen position)
    // This way: screenX = worldX - cameraX = (cameraX + 100) - cameraX = 100 ✓
    this.player.x = this.cameraX + 100;

    // Check if player is trying to jump
    const isJumping = this.input.isJumping();

    // Play jump sound
    if (isJumping && !this.player.isShipMode()) {
      this.audio.playJump();
    }

    // Update the player
    this.player.update(deltaTime, isJumping);

    // Check for collisions with obstacles
    const collision = this.level.checkCollision(this.player, this.cameraX);
    if (collision) {
      this.die();
    }

    // Check if player fell off the screen
    if (this.player.y > this.canvas.height + 50) {
      this.die();
    }

    // Check if we beat the level!
    if (this.cameraX >= this.level.getLength()) {
      this.win();
    }
  }

  /**
   * Update death animation
   */
  private updateDeath(deltaTime: number): void {
    this.deathTimer += deltaTime;

    // Update death particles
    for (const particle of this.deathParticles) {
      particle.x += particle.vx * deltaTime;
      particle.y += particle.vy * deltaTime;
      particle.vy += 500 * deltaTime; // Gravity
      particle.life -= deltaTime;
    }

    // Remove dead particles
    this.deathParticles = this.deathParticles.filter(p => p.life > 0);

    // After death animation, restart
    if (this.deathTimer > 0.8) {
      this.respawn();
    }
  }

  /**
   * RENDER - Draw everything on the canvas
   */
  private render(): void {
    const ctx = this.ctx;

    // Clear the canvas
    ctx.fillStyle = GAME_CONFIG.COLORS.BACKGROUND;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Render based on state
    switch (this.state) {
      case 'title':
        this.renderTitle();
        break;
      case 'playing':
      case 'dead':
        this.renderGame();
        break;
      case 'won':
        this.renderGame();
        this.renderWin();
        break;
    }
  }

  /**
   * Render the title screen
   */
  private renderTitle(): void {
    const ctx = this.ctx;
    const centerX = this.canvas.width / 2;
    const centerY = this.canvas.height / 2;

    // Pulsing background
    const pulse = Math.sin(this.titlePulse) * 0.3 + 0.7;

    // Draw decorative ground
    ctx.fillStyle = GAME_CONFIG.COLORS.GROUND;
    ctx.fillRect(0, GAME_CONFIG.GROUND_Y, this.canvas.width, 100);

    // Draw ground line with glow
    ctx.strokeStyle = GAME_CONFIG.COLORS.GROUND_LINE;
    ctx.lineWidth = 3;
    ctx.shadowColor = GAME_CONFIG.COLORS.GROUND_LINE;
    ctx.shadowBlur = 15 * pulse;
    ctx.beginPath();
    ctx.moveTo(0, GAME_CONFIG.GROUND_Y);
    ctx.lineTo(this.canvas.width, GAME_CONFIG.GROUND_Y);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Title text with glow
    ctx.shadowColor = '#00ffff';
    ctx.shadowBlur = 20 * pulse;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GEOMETRY DASH', centerX, centerY - 60);

    // Subtitle
    ctx.shadowBlur = 10;
    ctx.font = 'bold 24px Arial';
    ctx.fillStyle = '#00ff00';
    ctx.fillText('STEREO MADNESS', centerX, centerY - 10);

    // Play instruction (pulsing)
    ctx.shadowBlur = 15 * pulse;
    ctx.fillStyle = `rgba(255, 255, 255, ${pulse})`;
    ctx.font = '20px Arial';
    ctx.fillText('CLICK OR TAP TO PLAY', centerX, centerY + 60);

    // Controls info
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.font = '14px Arial';
    ctx.fillText('SPACE, CLICK, or TAP to JUMP', centerX, centerY + 120);

    // Draw a preview cube
    ctx.save();
    ctx.translate(centerX, GAME_CONFIG.GROUND_Y - 30);
    ctx.rotate(this.titlePulse * 0.5);
    ctx.fillStyle = GAME_CONFIG.COLORS.PLAYER;
    ctx.shadowColor = GAME_CONFIG.COLORS.PLAYER_SECONDARY;
    ctx.shadowBlur = 15;
    ctx.fillRect(-15, -15, 30, 30);
    ctx.restore();
  }

  /**
   * Render the game
   */
  private renderGame(): void {
    const ctx = this.ctx;

    // Save state
    ctx.save();

    // Move camera
    ctx.translate(-this.cameraX, 0);

    // Draw level
    this.level.render(ctx, this.cameraX, this.canvas.width);

    // Draw player (if not dead)
    if (this.state !== 'dead') {
      this.player.render(ctx, this.cameraX);
    }

    // Draw death particles
    for (const particle of this.deathParticles) {
      const alpha = particle.life;
      ctx.fillStyle = `rgba(0, 255, 0, ${alpha})`;
      ctx.fillRect(particle.x - 5, particle.y - 5, 10, 10);
    }

    // Restore state
    ctx.restore();

    // Draw UI (doesn't scroll)
    this.renderUI();
  }

  /**
   * Draw the user interface
   */
  private renderUI(): void {
    const ctx = this.ctx;

    // Calculate progress
    const progress = Math.min(100, (this.cameraX / this.level.getLength()) * 100);

    // Progress bar background
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(50, 15, 200, 10);

    // Progress bar fill (gradient!)
    const gradient = ctx.createLinearGradient(50, 0, 250, 0);
    gradient.addColorStop(0, '#00ff00');
    gradient.addColorStop(1, '#00ffff');
    ctx.fillStyle = gradient;
    ctx.fillRect(50, 15, progress * 2, 10);

    // Progress bar border
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.strokeRect(50, 15, 200, 10);

    // Percentage text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'left';
    ctx.fillText(`${Math.floor(progress)}%`, 260, 24);

    // Attempt counter
    ctx.textAlign = 'right';
    ctx.font = '14px Arial';
    ctx.fillText(`Attempt ${this.attempts}`, this.canvas.width - 20, 24);
  }

  /**
   * Render win screen
   */
  private renderWin(): void {
    const ctx = this.ctx;
    const centerX = this.canvas.width / 2;
    const centerY = this.canvas.height / 2;

    // Dark overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Victory text
    ctx.shadowColor = '#00ff00';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#00ff00';
    ctx.font = 'bold 48px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('LEVEL COMPLETE!', centerX, centerY - 30);

    // Stats
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.font = '24px Arial';
    ctx.fillText(`Attempts: ${this.attempts}`, centerX, centerY + 30);

    // Restart instruction
    ctx.font = '18px Arial';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fillText('Click to play again', centerX, centerY + 80);
  }

  /**
   * Player died!
   */
  private die(): void {
    if (this.state !== 'playing') return;

    console.log('💀 You crashed!');
    this.state = 'dead';
    this.deathTimer = 0;
    this.audio.playDeath();

    // Stop the music when we die!
    this.audio.stopProceduralMusic();

    // Create death particles (explosion effect!)
    const playerX = this.player.x + 15;
    const playerY = this.player.y + 15;

    for (let i = 0; i < 20; i++) {
      const angle = (Math.PI * 2 * i) / 20;
      const speed = 200 + Math.random() * 200;
      this.deathParticles.push({
        x: playerX,
        y: playerY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 200,
        life: 0.8,
      });
    }
  }

  /**
   * Respawn after death
   */
  private respawn(): void {
    this.attempts++;
    this.cameraX = 0;
    this.gameTime = 0;
    this.player.reset();
    this.deathParticles = [];
    this.state = 'playing';

    // Restart the music!
    this.audio.startProceduralMusic();
  }

  /**
   * Player won!
   */
  private win(): void {
    console.log('🎉 Level Complete!');
    this.state = 'won';
  }

  /**
   * Restart the whole game
   */
  private restartGame(): void {
    this.attempts = 1;
    this.cameraX = 0;
    this.gameTime = 0;
    this.player.reset();
    this.state = 'playing';
  }
}
