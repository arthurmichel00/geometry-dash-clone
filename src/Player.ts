/**
 * PLAYER.TS - The Cube You Control!
 * ==================================
 *
 * This class handles:
 * - The player's position (x, y)
 * - Physics (gravity, jumping, velocity)
 * - Drawing the cube on screen
 * - Switching between cube and ship modes
 *
 * PHYSICS EXPLAINED:
 * -----------------
 * Think of throwing a ball in the air:
 * - When you throw it UP, it starts fast then slows down
 * - At the top, it stops for a moment
 * - Then it falls DOWN, getting faster and faster
 *
 * We simulate this with:
 * - VELOCITY = how fast you're moving (can be negative = going up!)
 * - GRAVITY = a force that always pulls you down
 *
 * Every frame:
 *   velocity = velocity + gravity  (gravity adds to velocity)
 *   position = position + velocity (velocity moves the player)
 */

import { GAME_CONFIG } from './Game';

// Different modes the player can be in
export type GameMode = 'cube' | 'ship';

export class Player {
  // Position - where the player is
  x: number;
  y: number;

  // Size of the player
  width: number = 30;
  height: number = 30;

  // Velocity - how fast we're moving
  // Negative = going UP, Positive = going DOWN
  private velocityY: number = 0;

  // Is the player on the ground?
  private isGrounded: boolean = true;

  // Current game mode (cube or ship)
  private mode: GameMode = 'cube';

  // Rotation angle (for visual spinning)
  private rotation: number = 0;

  // Visual effects
  private trail: { x: number; y: number; age: number }[] = [];

  /**
   * Constructor - set up the player at the starting position
   */
  constructor() {
    // Start position
    // x = 100 means we're a bit from the left edge
    // y = ground level minus our height (so we sit ON the ground)
    this.x = 100;
    this.y = GAME_CONFIG.GROUND_Y - this.height;

    console.log('👤 Player created at position:', this.x, this.y);
  }

  /**
   * Reset the player (after dying)
   */
  reset(): void {
    this.x = 100;
    this.y = GAME_CONFIG.GROUND_Y - this.height;
    this.velocityY = 0;
    this.isGrounded = true;
    this.rotation = 0;
    this.mode = 'cube';
    this.trail = [];
  }

  /**
   * Update the player each frame
   *
   * @param deltaTime - Time since last frame (in seconds)
   * @param isJumping - Is the player pressing the jump button?
   */
  update(deltaTime: number, isJumping: boolean): void {
    if (this.mode === 'cube') {
      this.updateCube(deltaTime, isJumping);
    } else {
      this.updateShip(deltaTime, isJumping);
    }

    // Update trail effect
    this.updateTrail();
  }

  /**
   * Cube mode physics
   * - Jump when grounded and pressing jump
   * - Fall with gravity
   */
  private updateCube(deltaTime: number, isJumping: boolean): void {
    // JUMPING: Can only jump when on the ground
    if (isJumping && this.isGrounded) {
      // Apply jump force (negative = going UP)
      this.velocityY = GAME_CONFIG.JUMP_FORCE;
      this.isGrounded = false;
      console.log('🦘 Jump!');
    }

    // GRAVITY: Always pulls us down
    // Each frame, add gravity to our velocity
    this.velocityY += GAME_CONFIG.GRAVITY;

    // MOVEMENT: Move by our velocity
    // Multiply by deltaTime to keep consistent speed
    this.y += this.velocityY;

    // GROUND COLLISION: Don't fall through the floor!
    const groundLevel = GAME_CONFIG.GROUND_Y - this.height;
    if (this.y >= groundLevel) {
      this.y = groundLevel;
      this.velocityY = 0;
      this.isGrounded = true;

      // Reset rotation to snap to 90-degree angles when landing
      this.rotation = Math.round(this.rotation / (Math.PI / 2)) * (Math.PI / 2);
    }

    // ROTATION: Spin while in the air (visual only)
    if (!this.isGrounded) {
      // Rotate clockwise
      this.rotation += 0.15;
    }
  }

  /**
   * Ship mode physics
   * - Hold to go UP
   * - Release to go DOWN
   */
  private updateShip(deltaTime: number, isHolding: boolean): void {
    if (isHolding) {
      // Go up when holding
      this.velocityY = -8; // Negative = up
    } else {
      // Fall when not holding
      this.velocityY = 6; // Positive = down
    }

    // Move by velocity
    this.y += this.velocityY * deltaTime * 60;

    // Keep within bounds
    const minY = 50;
    const maxY = GAME_CONFIG.GROUND_Y - this.height;

    if (this.y < minY) {
      this.y = minY;
      this.velocityY = 0;
    }
    if (this.y > maxY) {
      this.y = maxY;
      this.velocityY = 0;
    }

    // Tilt based on direction
    if (isHolding) {
      this.rotation = -0.3; // Tilt up
    } else {
      this.rotation = 0.3; // Tilt down
    }
  }

  /**
   * Update the trail effect behind the player
   */
  private updateTrail(): void {
    // Add current position to trail
    this.trail.unshift({ x: this.x, y: this.y + this.height / 2, age: 0 });

    // Age and remove old trail points
    this.trail = this.trail
      .map(point => ({ ...point, age: point.age + 1 }))
      .filter(point => point.age < 10);
  }

  /**
   * Draw the player on the canvas
   */
  render(ctx: CanvasRenderingContext2D, cameraX: number): void {
    // Draw trail first (behind the player)
    this.renderTrail(ctx, cameraX);

    // Calculate screen position
    const screenX = this.x;
    const screenY = this.y;

    // Save the canvas state (so we can rotate)
    ctx.save();

    // Move to the center of the player
    ctx.translate(screenX + this.width / 2, screenY + this.height / 2);

    // Rotate!
    ctx.rotate(this.rotation);

    if (this.mode === 'cube') {
      this.renderCube(ctx);
    } else {
      this.renderShip(ctx);
    }

    // Restore the canvas state
    ctx.restore();
  }

  /**
   * Draw the cube icon - SUPER VIBRANT!
   */
  private renderCube(ctx: CanvasRenderingContext2D): void {
    const halfSize = this.width / 2;

    // INTENSE glow effect - makes player really pop!
    ctx.shadowColor = GAME_CONFIG.COLORS.PLAYER_SECONDARY;
    ctx.shadowBlur = 20;

    // Main cube body - bright green!
    ctx.fillStyle = GAME_CONFIG.COLORS.PLAYER;
    ctx.fillRect(-halfSize, -halfSize, this.width, this.height);

    // Add a gradient-like effect with multiple layers
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(-halfSize, -halfSize, this.width, this.height / 3);

    // Inner detail (like the real GD cube)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(-halfSize + 5, -halfSize + 5, this.width - 10, this.height - 10);

    // Eye/detail - now with glow!
    ctx.shadowColor = '#ffffff';
    ctx.shadowBlur = 5;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-halfSize + 8, -halfSize + 8, 8, 8);

    // Reset shadow
    ctx.shadowBlur = 0;
  }

  /**
   * Draw the ship icon
   */
  private renderShip(ctx: CanvasRenderingContext2D): void {
    // Glow effect
    ctx.shadowColor = GAME_CONFIG.COLORS.PLAYER_SECONDARY;
    ctx.shadowBlur = 15;

    // Ship body (triangle-ish shape)
    ctx.fillStyle = GAME_CONFIG.COLORS.PLAYER;
    ctx.beginPath();
    ctx.moveTo(15, 0);          // Front point
    ctx.lineTo(-12, -12);       // Top back
    ctx.lineTo(-8, 0);          // Back middle
    ctx.lineTo(-12, 12);        // Bottom back
    ctx.closePath();
    ctx.fill();

    // Cockpit
    ctx.fillStyle = GAME_CONFIG.COLORS.PLAYER_SECONDARY;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();

    // Reset shadow
    ctx.shadowBlur = 0;
  }

  /**
   * Draw the trail behind the player
   */
  private renderTrail(ctx: CanvasRenderingContext2D, cameraX: number): void {
    for (const point of this.trail) {
      const alpha = 1 - point.age / 10;
      ctx.fillStyle = `rgba(0, 255, 255, ${alpha * 0.3})`;
      const size = (10 - point.age) * 1.5;
      ctx.fillRect(point.x - size / 2, point.y - size / 2, size, size);
    }
  }

  /**
   * Switch game mode (cube <-> ship)
   */
  setMode(mode: GameMode): void {
    this.mode = mode;
    console.log(`🔄 Switched to ${mode} mode!`);
  }

  /**
   * Get the hitbox for collision detection
   * (Slightly smaller than visual for fairness)
   */
  getHitbox(): { x: number; y: number; width: number; height: number } {
    // Make hitbox 20% smaller than visual (forgiving!)
    const shrink = 0.2;
    const shrinkAmount = this.width * shrink;

    return {
      x: this.x + shrinkAmount / 2,
      y: this.y + shrinkAmount / 2,
      width: this.width - shrinkAmount,
      height: this.height - shrinkAmount,
    };
  }

  /**
   * Check if player is in ship mode
   */
  isShipMode(): boolean {
    return this.mode === 'ship';
  }
}
