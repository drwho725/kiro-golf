# Design Document

## Overview

This design enhances the Kiro Golf game with two major feature sets: persistent score tracking and visual effects. The score tracking system uses browser LocalStorage to save player scores per planet, enabling high score tracking across sessions. The visual effects system adds animated clouds for atmospheric depth and confetti particles for celebrating achievements. Both systems integrate seamlessly with the existing game loop and rendering pipeline.

## Architecture

### High-Level Architecture

The enhancements follow the existing game architecture pattern:
- **State Management**: Extend the global `game` object with score tracking properties
- **Storage Layer**: New `ScoreManager` module for LocalStorage operations
- **Visual Effects Layer**: New `VisualEffects` module for clouds and confetti
- **Rendering Pipeline**: Integrate effects into existing `render()` function with proper layering

### Component Interaction Flow

```
Game Loop (gameLoop)
    ↓
Update Phase (update)
    ↓
    ├─→ ScoreManager.checkHighScore() [on game complete]
    ├─→ VisualEffects.updateClouds() [every frame]
    └─→ VisualEffects.updateConfetti() [when active]
    ↓
Render Phase (render)
    ↓
    ├─→ VisualEffects.renderClouds() [background layer]
    ├─→ [existing game rendering]
    ├─→ VisualEffects.renderConfetti() [foreground layer]
    └─→ ScoreManager.renderScoreDisplay() [UI overlay]
```

## Components and Interfaces

### ScoreManager Module

**Purpose**: Manages score persistence and retrieval using LocalStorage

**Data Structure**:
```javascript
{
  scores: {
    earth: { highScore: number, lastScore: number, gamesPlayed: number },
    mars: { highScore: number, lastScore: number, gamesPlayed: number },
    jupiter: { highScore: number, lastScore: number, gamesPlayed: number }
  }
}
```

**Interface**:
```javascript
ScoreManager = {
  // Load scores from LocalStorage
  loadScores(): Object,

  // Save current game score
  saveScore(planet: string, score: number): boolean,

  // Check if current score is a new high score
  isNewHighScore(planet: string, score: number): boolean,

  // Get high score for a planet
  getHighScore(planet: string): number | null,

  // Handle corrupted data gracefully
  resetScores(): void
}
```

### VisualEffects Module

**Purpose**: Manages animated visual effects (clouds and confetti)

**Cloud Data Structure**:
```javascript
Cloud = {
  x: number,        // X position
  y: number,        // Y position
  width: number,    // Cloud width
  height: number,   // Cloud height
  speed: number,    // Horizontal scroll speed
  opacity: number   // Transparency (0-1)
}
```

**Confetti Particle Structure**:
```javascript
ConfettiParticle = {
  x: number,        // X position
  y: number,        // Y position
  vx: number,       // X velocity
  vy: number,       // Y velocity
  color: string,    // Kiro brand color
  size: number,     // Particle size
  rotation: number, // Rotation angle
  rotationSpeed: number, // Rotation velocity
  lifetime: number  // Frames remaining
}
```

**Interface**:
```javascript
VisualEffects = {
  // Cloud management
  initClouds(count: number): void,
  updateClouds(): void,
  renderClouds(ctx: CanvasRenderingContext2D): void,

  // Confetti management
  triggerConfetti(): void,
  updateConfetti(): void,
  renderConfetti(ctx: CanvasRenderingContext2D): void,
  isConfettiActive(): boolean
}
```

## Data Models

### Extended Game State

Add to existing `game` object:
```javascript
game = {
  // ... existing properties
  highScores: {
    earth: null,
    mars: null,
    jupiter: null
  },
  isNewHighScore: false
}
```

### LocalStorage Schema

**Key**: `kiroGolfScores`

**Value** (JSON):
```json
{
  "version": 1,
  "scores": {
    "earth": {
      "highScore": 12,
      "lastScore": 15,
      "gamesPlayed": 5
    },
    "mars": {
      "highScore": 18,
      "lastScore": 20,
      "gamesPlayed": 3
    },
    "jupiter": {
      "highScore": 25,
      "lastScore": 28,
      "gamesPlayed": 2
    }
  }
}
```

##
Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Score Persistence Properties

**Property 1: Score save round-trip**
*For any* planet identifier and score value, saving a score then immediately loading it should return the same score value
**Validates: Requirements 1.1, 1.5**

**Property 2: High score comparison correctness**
*For any* current score and stored high score, the comparison function should return true if and only if the current score is strictly less than the stored high score (or no high score exists)
**Validates: Requirements 1.2**

**Property 3: High score update persistence**
*For any* planet and new high score, after updating the high score, retrieving it should return the new value
**Validates: Requirements 1.3**

**Property 4: Corrupted data resilience**
*For any* invalid or corrupted localStorage data (malformed JSON, wrong schema, null values), the system should return default values without throwing errors
**Validates: Requirements 1.4**

### Score Display Properties

**Property 5: Stroke count display inclusion**
*For any* stroke count value, the rendered score display should contain that value as a string
**Validates: Requirements 2.1**

**Property 6: High score display inclusion**
*For any* planet with an existing high score, the rendered display should include that high score value
**Validates: Requirements 2.2**

### Cloud Animation Properties

**Property 7: Cloud rendering completeness**
*For any* array of cloud objects, the render function should draw all clouds in the array
**Validates: Requirements 3.1**

**Property 8: Cloud position update**
*For any* cloud with speed value s, after one update cycle, the cloud's x position should increase by s
**Validates: Requirements 3.2**

**Property 9: Cloud wrapping boundary**
*For any* cloud whose x position exceeds the canvas width, after update the cloud should be repositioned to the left side of the screen
**Validates: Requirements 3.3**

**Property 10: Cloud color validity**
*For any* rendered cloud, the color used should be white or light gray with opacity between 0.3 and 0.8
**Validates: Requirements 3.4**

### Confetti Animation Properties

**Property 11: Confetti activation on high score**
*For any* game completion where the score is a new high score, the confetti system should become active (particle count > 0)
**Validates: Requirements 4.1**

**Property 12: Confetti particle physics**
*For any* confetti particle with velocity (vx, vy), after one update cycle, the particle position should change by (vx, vy) plus gravity effect
**Validates: Requirements 4.2**

**Property 13: Confetti color validity**
*For any* confetti particle, the color should be one of the Kiro brand colors (purple-500, purple-400, purple-300, white)
**Validates: Requirements 4.3**

**Property 14: Confetti cleanup**
*For any* confetti particle whose lifetime reaches zero, the particle should be removed from the active particles array
**Validates: Requirements 4.4**

## Error Handling

### LocalStorage Errors

**Quota Exceeded**:
- Catch `QuotaExceededError` when saving
- Log warning to console
- Continue game without saving (graceful degradation)

**Corrupted Data**:
- Wrap all `JSON.parse()` calls in try-catch
- Return default score structure on parse failure
- Log error for debugging

**Browser Compatibility**:
- Check for `localStorage` availability before use
- Provide fallback in-memory storage for browsers without localStorage support

### Visual Effects Errors

**Image Loading Failures**:
- Cloud rendering should work without external assets (use canvas drawing)
- No external dependencies for confetti

**Performance Degradation**:
- Limit maximum confetti particles (e.g., 100)
- Limit maximum cloud count (e.g., 5)
- Use `requestAnimationFrame` for smooth rendering

## Testing Strategy

### Unit Testing

We'll use **Vitest** as the testing framework for unit tests, chosen for its:
- Fast execution with native ES modules support
- Built-in TypeScript support
- Jest-compatible API
- Excellent developer experience

**Unit Test Coverage**:

1. **ScoreManager Tests**:
   - Test saving and loading scores with specific values
   - Test high score detection with known score pairs
   - Test corrupted data handling with malformed JSON examples
   - Test default initialization

2. **VisualEffects Tests**:
   - Test cloud initialization creates correct number of clouds
   - Test confetti trigger creates particles
   - Test particle cleanup after lifetime expires

3. **Integration Tests**:
   - Test complete game flow: play → complete → save → verify storage
   - Test high score flow: achieve new high score → confetti triggers → score updates

### Property-Based Testing

We'll use **fast-check** as the property-based testing library, chosen for its:
- Excellent JavaScript/TypeScript support
- Powerful generators for complex data structures
- Shrinking capabilities to find minimal failing cases
- Active maintenance and good documentation

**Property-Based Test Configuration**:
- Each property test should run a minimum of 100 iterations
- Use custom generators for game-specific data (planets, scores, cloud positions)
- Tag each test with the format: `**Feature: game-enhancements, Property {number}: {property_text}**`

**Property Test Coverage**:

1. **Score Persistence Properties** (Properties 1-4):
   - Generate random planet names and score values
   - Generate corrupted JSON strings and invalid data structures
   - Verify round-trip consistency and error handling

2. **Score Display Properties** (Properties 5-6):
   - Generate random stroke counts and high scores
   - Verify display output contains expected values

3. **Cloud Animation Properties** (Properties 7-10):
   - Generate random cloud arrays with varying positions and speeds
   - Verify position updates and boundary wrapping
   - Verify color values are within valid ranges

4. **Confetti Properties** (Properties 11-14):
   - Generate random particle configurations
   - Verify physics calculations and cleanup behavior
   - Verify color palette adherence

### Test Execution

```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run with coverage
npm test -- --coverage
```

## Implementation Notes

### Performance Considerations

1. **LocalStorage Access**: Minimize localStorage reads/writes by caching scores in memory during gameplay
2. **Particle Count**: Cap confetti particles at 100 to maintain 60 FPS
3. **Cloud Rendering**: Use simple shapes (ellipses) rather than complex paths
4. **RAF Optimization**: Ensure all animations use the existing `requestAnimationFrame` loop

### Browser Compatibility

- Target modern browsers (Chrome, Firefox, Safari, Edge)
- LocalStorage is supported in all target browsers
- Canvas 2D API is universally supported
- No polyfills required

### Accessibility

- Score information is displayed visually on canvas
- Consider adding ARIA live regions for screen readers (future enhancement)
- High contrast colors for score display (white text on dark background)

### Future Enhancements

- Add sound effects for confetti
- Add more cloud variations (different shapes, sizes)
- Add leaderboard with multiple score entries
- Add score sharing functionality
- Add particle trails for ball movement
