# Project Structure

## Root Files
```
├── index.html          # Main HTML entry point, canvas setup, UI overlay
├── game.js             # Complete game logic and rendering
├── style.css           # Styling for canvas, UI overlay, score display
├── kiro.png            # Player character sprite
└── .editorconfig       # Code formatting rules
```

## Code Organization (game.js)

### Constants & Configuration
- `COLORS`: Kiro brand color palette (purple-500, black-900, prey-* grays)
- `STATES`: Game state machine definitions
- `PLANETS`: Planet configurations with gravity values
- `LEVELS`: 3-hole course layouts with obstacle positions

### Game Objects
- `game`: Global game state (current hole, strokes, selected planet, angle, power)
- `player`: Kiro character position and dimensions
- `ball`: Ball physics (position, velocity, movement state)
- `hole`: Target hole position
- `obstacles`: Array of rectangular obstacles per level

### Core Functions
- `loadKiroImage()`: Async image loading with fallback
- `initLevel()`: Reset level state for new hole
- `update()`: Game logic tick (input, physics, collisions)
- `render()`: Canvas drawing (terrain, obstacles, player, ball, UI)
- `gameLoop()`: RequestAnimationFrame loop

### Input Handling
- Arrow keys: Adjust shot angle
- Space: Charge power meter / shoot
- Escape: Return to planet selection
- Mouse click: Planet selection, start game

## Styling Approach
- Dark theme with Kiro purple accents
- Minimal UI overlay (score display only)
- Canvas-based game rendering
- Responsive container with purple glow shadow
