/**
 * INPUTHANDLER.TS - Listening for Your Commands!
 * ===============================================
 *
 * This class listens for:
 * - Keyboard presses (Space, Up Arrow, W)
 * - Mouse clicks
 * - Touch screen taps (for phones!)
 *
 * EVENT LISTENERS:
 * ---------------
 * Think of these like having someone stand by a door and
 * yell "SOMEONE'S KNOCKING!" whenever anyone knocks.
 *
 * We tell the browser: "Hey, let me know whenever
 * someone presses a key!" and it calls our function.
 */

export class InputHandler {
  // Is the jump button currently being held down?
  private jumpPressed: boolean = false;

  // Was jump JUST pressed this frame? (for single jumps)
  private jumpJustPressed: boolean = false;

  /**
   * Constructor - Set up all our event listeners
   */
  constructor() {
    // ===== KEYBOARD EVENTS =====

    // When a key is pressed DOWN
    window.addEventListener('keydown', (event: KeyboardEvent) => {
      // Check if it's a jump key
      if (this.isJumpKey(event.code)) {
        // Prevent the page from scrolling when pressing space
        event.preventDefault();

        // Only set "just pressed" if it wasn't already down
        // This prevents holding the key from causing multiple jumps
        if (!this.jumpPressed) {
          this.jumpJustPressed = true;
        }

        this.jumpPressed = true;
      }
    });

    // When a key is released (let go)
    window.addEventListener('keyup', (event: KeyboardEvent) => {
      if (this.isJumpKey(event.code)) {
        this.jumpPressed = false;
        this.jumpJustPressed = false;
      }
    });

    // ===== MOUSE EVENTS =====

    // When mouse button is pressed
    window.addEventListener('mousedown', (event: MouseEvent) => {
      // Only respond to left click (button 0)
      if (event.button === 0) {
        if (!this.jumpPressed) {
          this.jumpJustPressed = true;
        }
        this.jumpPressed = true;
      }
    });

    // When mouse button is released
    window.addEventListener('mouseup', (event: MouseEvent) => {
      if (event.button === 0) {
        this.jumpPressed = false;
        this.jumpJustPressed = false;
      }
    });

    // ===== TOUCH EVENTS (for phones and tablets) =====

    // When finger touches screen
    window.addEventListener('touchstart', (event: TouchEvent) => {
      // Prevent the page from scrolling
      event.preventDefault();

      if (!this.jumpPressed) {
        this.jumpJustPressed = true;
      }
      this.jumpPressed = true;
    }, { passive: false }); // passive: false lets us prevent default

    // When finger lifts off screen
    window.addEventListener('touchend', (event: TouchEvent) => {
      this.jumpPressed = false;
      this.jumpJustPressed = false;
    });

    console.log('🎮 Input handler ready! Press SPACE, click, or tap to jump!');
  }

  /**
   * Check if a key code is one of our jump keys
   */
  private isJumpKey(code: string): boolean {
    // These are all the keys that make you jump
    const jumpKeys = [
      'Space',      // Spacebar
      'ArrowUp',    // Up arrow
      'KeyW',       // W key
      'KeyZ',       // Z key (some people prefer this)
    ];

    return jumpKeys.includes(code);
  }

  /**
   * Is the jump button being held?
   * Used for ship mode (hold = go up)
   */
  isHolding(): boolean {
    return this.jumpPressed;
  }

  /**
   * Should the player jump this frame?
   *
   * For cube mode: Only jump on the first frame of pressing
   * For ship mode: Hold to keep going up
   */
  isJumping(): boolean {
    // For a single jump, we only want to return true ONCE
    // when the button is first pressed, not while it's held
    if (this.jumpJustPressed) {
      this.jumpJustPressed = false; // Clear it after reading
      return true;
    }

    // For ship mode, we return true as long as it's held
    // (The player class will decide which behavior to use)
    return this.jumpPressed;
  }
}
