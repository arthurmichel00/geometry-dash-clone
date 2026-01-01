/**
 * MAIN.TS - The Starting Point of Our Game!
 * ==========================================
 *
 * This is like the "main entrance" to our game.
 * When the web page loads, this code runs first.
 *
 * WHAT WE DO HERE:
 * 1. Find our canvas (the drawing pad)
 * 2. Make it FULLSCREEN (fit the whole window!)
 * 3. Set up the game
 * 4. Start the game loop
 */

import { Game, GAME_CONFIG } from './Game';

// Wait for the page to fully load before starting
// (We need to make sure the canvas exists first!)
window.addEventListener('DOMContentLoaded', () => {
  console.log('🎮 Starting Geometry Dash Clone!');

  // Step 1: Find our canvas element
  // The "as HTMLCanvasElement" tells TypeScript what type this is
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;

  // Safety check - make sure we found it!
  if (!canvas) {
    console.error('❌ Could not find the game canvas!');
    return;
  }

  // Step 2: Set the canvas to FULLSCREEN!
  // This function sizes the canvas to fit the entire window
  const resizeCanvas = () => {
    // Get the window size
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // Update where the ground should be (80% down from top)
    // This keeps it proportional on any screen size!
    GAME_CONFIG.GROUND_Y = Math.floor(canvas.height * 0.8);

    console.log(`📐 Canvas resized: ${canvas.width} x ${canvas.height}`);
    console.log(`📍 Ground level: ${GAME_CONFIG.GROUND_Y}`);
  };

  // Set size now!
  resizeCanvas();

  // Also resize when the window changes size
  // (like when you resize the browser or rotate your phone)
  window.addEventListener('resize', resizeCanvas);

  // Step 3: Create our game and start it!
  const game = new Game(canvas);
  game.start();

  console.log('✅ Game started successfully!');
});
