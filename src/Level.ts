/**
 * LEVEL.TS - The World Our Cube Runs Through!
 * ============================================
 *
 * This class manages:
 * - The ground
 * - Obstacles (blocks, spikes)
 * - Portals (cube <-> ship transitions)
 * - Decorations (background elements)
 *
 * OBJECT TYPES:
 * - 'block' = Solid square you can stand on
 * - 'spike' = Deadly triangle that kills you
 * - 'portal_ship' = Turns you into a ship
 * - 'portal_cube' = Turns you back into a cube
 *
 * The level is defined as a list of objects with positions.
 * As the camera scrolls, we only draw what's visible!
 */

import { GAME_CONFIG } from './Game';
import { Player } from './Player';

// Types of objects we can have in a level
export type ObjectType = 'block' | 'spike' | 'portal_ship' | 'portal_cube' | 'platform';

// One object in the level
export interface LevelObject {
  type: ObjectType;
  x: number;         // Position from start of level
  y: number;         // Height from bottom
  width?: number;    // Width (optional, default = BLOCK_SIZE)
  height?: number;   // Height (optional, default = BLOCK_SIZE)
}

export class Level {
  // All the objects in this level
  private objects: LevelObject[] = [];

  // How long is the level? (in pixels)
  private length: number = 8000;

  /**
   * Constructor - Build the level!
   */
  constructor() {
    // Create the Stereo Madness level layout
    this.buildStereoMadness();

    console.log(`📜 Level loaded with ${this.objects.length} objects`);
  }

  /**
   * Build the Stereo Madness level
   *
   * This is a simplified version of the first level.
   * Positions are based on the real level's structure!
   *
   * The level is divided into sections:
   * - Section 1 (0-30%): Simple cube jumps
   * - Section 2 (30-57%): Ship section
   * - Section 3 (57-100%): Faster cube section
   */
  private buildStereoMadness(): void {
    const BLOCK = GAME_CONFIG.BLOCK_SIZE;
    const GROUND = GAME_CONFIG.GROUND_Y;

    // ===== SECTION 1: Introduction (Cube) =====
    // Simple jumps to learn the controls

    // First few single spikes
    this.addSpike(400, GROUND);
    this.addSpike(550, GROUND);
    this.addSpike(700, GROUND);

    // First block jump
    this.addBlock(850, GROUND - BLOCK);
    this.addSpike(920, GROUND);

    // Double spike
    this.addSpike(1050, GROUND);
    this.addSpike(1080, GROUND);

    // Platform with spike after
    this.addBlock(1200, GROUND - BLOCK);
    this.addBlock(1230, GROUND - BLOCK);
    this.addSpike(1320, GROUND);

    // Triple block platform
    this.addBlock(1450, GROUND - BLOCK);
    this.addBlock(1480, GROUND - BLOCK);
    this.addBlock(1510, GROUND - BLOCK);
    this.addSpike(1580, GROUND);
    this.addSpike(1610, GROUND);

    // Tall jump section
    this.addBlock(1750, GROUND - BLOCK);
    this.addBlock(1750, GROUND - BLOCK * 2);
    this.addSpike(1850, GROUND);

    // Platform gap jump
    this.addBlock(2000, GROUND - BLOCK);
    this.addBlock(2030, GROUND - BLOCK);
    this.addBlock(2130, GROUND - BLOCK);
    this.addBlock(2160, GROUND - BLOCK);

    // ===== SHIP PORTAL =====
    this.objects.push({
      type: 'portal_ship',
      x: 2300,
      y: GROUND - BLOCK * 3,
      width: BLOCK,
      height: BLOCK * 3,
    });

    // ===== SECTION 2: Ship Section =====
    // Navigate through corridors!

    // Ceiling spikes
    for (let i = 0; i < 5; i++) {
      this.addSpike(2500 + i * 60, 80, 'down');
    }

    // Floor spikes
    this.addSpike(2600, GROUND);
    this.addSpike(2750, GROUND);

    // Corridor blocks (ceiling)
    for (let i = 0; i < 3; i++) {
      this.addBlock(2900 + i * BLOCK, 100);
    }

    // More obstacles
    this.addSpike(3100, GROUND);
    this.addSpike(3200, 80, 'down');
    this.addSpike(3350, GROUND);
    this.addSpike(3350, 80, 'down');

    // Narrow corridor
    this.addBlock(3500, 120);
    this.addBlock(3530, 120);
    this.addBlock(3500, GROUND - BLOCK * 2);
    this.addBlock(3530, GROUND - BLOCK * 2);

    // ===== CUBE PORTAL =====
    this.objects.push({
      type: 'portal_cube',
      x: 3700,
      y: GROUND - BLOCK * 3,
      width: BLOCK,
      height: BLOCK * 3,
    });

    // ===== SECTION 3: Final Cube Section =====
    // Faster and more intense!

    // Quick spikes
    this.addSpike(3900, GROUND);
    this.addSpike(3970, GROUND);
    this.addSpike(4040, GROUND);

    // Jump platforms
    this.addBlock(4150, GROUND - BLOCK);
    this.addSpike(4220, GROUND);
    this.addBlock(4300, GROUND - BLOCK);
    this.addBlock(4330, GROUND - BLOCK);
    this.addSpike(4400, GROUND);

    // Staircase
    this.addBlock(4550, GROUND - BLOCK);
    this.addBlock(4610, GROUND - BLOCK * 2);
    this.addBlock(4670, GROUND - BLOCK * 3);
    this.addSpike(4750, GROUND);

    // Platform sequence
    this.addBlock(4900, GROUND - BLOCK);
    this.addBlock(4930, GROUND - BLOCK);
    this.addSpike(5000, GROUND);
    this.addSpike(5030, GROUND);
    this.addBlock(5100, GROUND - BLOCK);
    this.addSpike(5180, GROUND);

    // Triple spike gaps
    this.addSpike(5350, GROUND);
    this.addSpike(5380, GROUND);
    this.addSpike(5410, GROUND);
    this.addBlock(5500, GROUND - BLOCK);

    // Final run
    this.addSpike(5650, GROUND);
    this.addBlock(5750, GROUND - BLOCK);
    this.addBlock(5780, GROUND - BLOCK);
    this.addSpike(5850, GROUND);
    this.addSpike(5880, GROUND);
    this.addBlock(5950, GROUND - BLOCK);
    this.addSpike(6050, GROUND);

    // Double-height platform
    this.addBlock(6200, GROUND - BLOCK);
    this.addBlock(6200, GROUND - BLOCK * 2);
    this.addBlock(6230, GROUND - BLOCK);
    this.addBlock(6230, GROUND - BLOCK * 2);
    this.addSpike(6350, GROUND);

    // Final obstacles
    this.addBlock(6500, GROUND - BLOCK);
    this.addSpike(6580, GROUND);
    this.addBlock(6700, GROUND - BLOCK);
    this.addBlock(6730, GROUND - BLOCK);
    this.addBlock(6760, GROUND - BLOCK);
    this.addSpike(6850, GROUND);
    this.addSpike(6880, GROUND);
    this.addSpike(6910, GROUND);

    // Victory stretch!
    this.addBlock(7100, GROUND - BLOCK);
    this.addBlock(7200, GROUND - BLOCK);
    this.addBlock(7300, GROUND - BLOCK);

    // Set the level length
    this.length = 7600;
  }

  /**
   * Helper to add a block
   */
  private addBlock(x: number, y: number): void {
    this.objects.push({
      type: 'block',
      x,
      y: y - GAME_CONFIG.BLOCK_SIZE, // Adjust for block height
      width: GAME_CONFIG.BLOCK_SIZE,
      height: GAME_CONFIG.BLOCK_SIZE,
    });
  }

  /**
   * Helper to add a spike
   */
  private addSpike(x: number, y: number, direction: 'up' | 'down' = 'up'): void {
    const BLOCK = GAME_CONFIG.BLOCK_SIZE;

    this.objects.push({
      type: 'spike',
      x,
      y: direction === 'up' ? y - BLOCK : y,
      width: BLOCK,
      height: BLOCK,
    });
  }

  /**
   * Get the level length
   */
  getLength(): number {
    return this.length;
  }

  /**
   * Check if the player is colliding with anything deadly
   */
  checkCollision(player: Player, cameraX: number): boolean {
    const hitbox = player.getHitbox();

    for (const obj of this.objects) {
      // Only check objects near the player (optimization!)
      if (obj.x < cameraX - 100 || obj.x > cameraX + 900) {
        continue;
      }

      const objWidth = obj.width || GAME_CONFIG.BLOCK_SIZE;
      const objHeight = obj.height || GAME_CONFIG.BLOCK_SIZE;

      // Check for overlap (AABB collision)
      const overlapping =
        hitbox.x < obj.x + objWidth &&
        hitbox.x + hitbox.width > obj.x &&
        hitbox.y < obj.y + objHeight &&
        hitbox.y + hitbox.height > obj.y;

      if (overlapping) {
        // Spikes kill you!
        if (obj.type === 'spike') {
          return true; // Collision = death
        }

        // Portals change your mode
        if (obj.type === 'portal_ship') {
          player.setMode('ship');
        } else if (obj.type === 'portal_cube') {
          player.setMode('cube');
        }

        // Blocks are solid - push player up if landing on top
        if (obj.type === 'block') {
          // Check if player is above the block (landing on it)
          const playerBottom = hitbox.y + hitbox.height;
          const playerPrevBottom = playerBottom - 10; // Approximate previous position

          // If player is moving down and was above the block
          if (playerPrevBottom <= obj.y && playerBottom >= obj.y) {
            // This is a landing - let player stand on block
            // The physics system handles actual landing
          } else {
            // Hit from side or below = death
            return true;
          }
        }
      }
    }

    return false;
  }

  /**
   * Draw the level
   */
  render(ctx: CanvasRenderingContext2D, cameraX: number, screenWidth: number): void {
    // Draw ground
    this.renderGround(ctx, cameraX, screenWidth);

    // Draw all visible objects
    for (const obj of this.objects) {
      // Only draw if on screen (optimization!)
      if (obj.x < cameraX - 100 || obj.x > cameraX + screenWidth + 100) {
        continue;
      }

      switch (obj.type) {
        case 'block':
          this.renderBlock(ctx, obj);
          break;
        case 'spike':
          this.renderSpike(ctx, obj);
          break;
        case 'portal_ship':
        case 'portal_cube':
          this.renderPortal(ctx, obj);
          break;
      }
    }
  }

  /**
   * Draw the ground
   */
  private renderGround(ctx: CanvasRenderingContext2D, cameraX: number, screenWidth: number): void {
    const GROUND = GAME_CONFIG.GROUND_Y;

    // Ground fill
    ctx.fillStyle = GAME_CONFIG.COLORS.GROUND;
    ctx.fillRect(cameraX, GROUND, screenWidth, 200);

    // Ground line (glowing top edge)
    ctx.strokeStyle = GAME_CONFIG.COLORS.GROUND_LINE;
    ctx.lineWidth = 3;
    ctx.shadowColor = GAME_CONFIG.COLORS.GROUND_LINE;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(cameraX, GROUND);
    ctx.lineTo(cameraX + screenWidth, GROUND);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Grid pattern on ground
    ctx.strokeStyle = 'rgba(100, 100, 200, 0.2)';
    ctx.lineWidth = 1;
    const gridSize = GAME_CONFIG.BLOCK_SIZE;
    const startX = Math.floor(cameraX / gridSize) * gridSize;

    for (let x = startX; x < cameraX + screenWidth; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND);
      ctx.lineTo(x, GROUND + 100);
      ctx.stroke();
    }
  }

  /**
   * Draw a block - NOW WITH VIBRANT COLORS!
   */
  private renderBlock(ctx: CanvasRenderingContext2D, obj: LevelObject): void {
    const width = obj.width || GAME_CONFIG.BLOCK_SIZE;
    const height = obj.height || GAME_CONFIG.BLOCK_SIZE;

    // Block shadow (deeper for contrast)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(obj.x + 4, obj.y + 4, width, height);

    // Block body - VIBRANT BLUE!
    ctx.fillStyle = GAME_CONFIG.COLORS.BLOCK || '#4444ff';
    ctx.fillRect(obj.x, obj.y, width, height);

    // Block highlight (top edge) - lighter blue
    ctx.fillStyle = GAME_CONFIG.COLORS.BLOCK_HIGHLIGHT || '#6666ff';
    ctx.fillRect(obj.x, obj.y, width, 4);

    // Add a subtle glow effect!
    ctx.shadowColor = GAME_CONFIG.COLORS.BLOCK || '#4444ff';
    ctx.shadowBlur = 8;
    ctx.strokeStyle = '#8888ff';
    ctx.lineWidth = 2;
    ctx.strokeRect(obj.x + 3, obj.y + 3, width - 6, height - 6);
    ctx.shadowBlur = 0;
  }

  /**
   * Draw a spike - NOW SCARY RED!
   */
  private renderSpike(ctx: CanvasRenderingContext2D, obj: LevelObject): void {
    const width = obj.width || GAME_CONFIG.BLOCK_SIZE;
    const height = obj.height || GAME_CONFIG.BLOCK_SIZE;
    const centerX = obj.x + width / 2;

    // Determine if spike points up or down based on position
    const isUpsideDown = obj.y < 150; // If near top, it's upside down

    // Spike shadow (darker for drama!)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.beginPath();
    if (isUpsideDown) {
      ctx.moveTo(centerX + 4, obj.y + 4);
      ctx.lineTo(obj.x + 4, obj.y + height + 4);
      ctx.lineTo(obj.x + width + 4, obj.y + height + 4);
    } else {
      ctx.moveTo(centerX + 4, obj.y + 4);
      ctx.lineTo(obj.x + 4, obj.y + height + 4);
      ctx.lineTo(obj.x + width + 4, obj.y + height + 4);
    }
    ctx.closePath();
    ctx.fill();

    // Spike glow - makes it look dangerous!
    ctx.shadowColor = GAME_CONFIG.COLORS.SPIKE || '#ff4444';
    ctx.shadowBlur = 12;

    // Spike body - VIBRANT RED!
    ctx.fillStyle = GAME_CONFIG.COLORS.SPIKE || '#ff4444';
    ctx.beginPath();
    if (isUpsideDown) {
      // Pointing down
      ctx.moveTo(centerX, obj.y + height);
      ctx.lineTo(obj.x, obj.y);
      ctx.lineTo(obj.x + width, obj.y);
    } else {
      // Pointing up
      ctx.moveTo(centerX, obj.y);
      ctx.lineTo(obj.x, obj.y + height);
      ctx.lineTo(obj.x + width, obj.y + height);
    }
    ctx.closePath();
    ctx.fill();

    // Spike highlight - lighter red/orange for 3D effect
    ctx.strokeStyle = '#ff8866';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.shadowBlur = 0;
  }

  /**
   * Draw a portal
   */
  private renderPortal(ctx: CanvasRenderingContext2D, obj: LevelObject): void {
    const width = obj.width || GAME_CONFIG.BLOCK_SIZE;
    const height = obj.height || GAME_CONFIG.BLOCK_SIZE * 3;
    const centerX = obj.x + width / 2;
    const centerY = obj.y + height / 2;

    // Portal color based on type
    const isShip = obj.type === 'portal_ship';
    const color = isShip ? '#ff00ff' : '#ffff00'; // Magenta for ship, yellow for cube
    const innerColor = isShip ? '#ff66ff' : '#ffff66';

    // Portal glow
    ctx.shadowColor = color;
    ctx.shadowBlur = 20;

    // Outer ring
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, width / 2 + 5, height / 2, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Inner ring
    ctx.strokeStyle = innerColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, width / 2 - 5, height / 2 - 10, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Center fill
    ctx.fillStyle = `${color}44`; // Semi-transparent
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, width / 2, height / 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Portal icon
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isShip ? '🚀' : '⬜', centerX, centerY);

    ctx.shadowBlur = 0;
  }
}
