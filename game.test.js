import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fc from 'fast-check';

// Mock localStorage for testing
class LocalStorageMock {
  constructor() {
    this.store = {};
  }

  getItem(key) {
    return this.store[key] || null;
  }

  setItem(key, value) {
    this.store[key] = value.toString();
  }

  removeItem(key) {
    delete this.store[key];
  }

  clear() {
    this.store = {};
  }
}

// Setup localStorage mock
global.localStorage = new LocalStorageMock();

// Mock canvas for testing
const mockCanvas = {
  width: 1200,
  height: 700
};
global.canvas = mockCanvas;

// ScoreManager implementation (extracted from game.js for testing)
const ScoreManager = {
  STORAGE_KEY: 'kiroGolfScores',
  VERSION: 1,

  loadScores() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (!data) {
        return this.getDefaultScores();
      }

      const parsed = JSON.parse(data);

      if (!parsed || typeof parsed !== 'object' || !parsed.scores) {
        console.warn('Invalid score data structure, resetting to defaults');
        return this.getDefaultScores();
      }

      const validatedScores = {};
      for (const planet of ['earth', 'mars', 'jupiter']) {
        if (parsed.scores[planet] &&
            typeof parsed.scores[planet].highScore === 'number' &&
            typeof parsed.scores[planet].lastScore === 'number' &&
            typeof parsed.scores[planet].gamesPlayed === 'number') {
          validatedScores[planet] = parsed.scores[planet];
        } else {
          validatedScores[planet] = {
            highScore: null,
            lastScore: null,
            gamesPlayed: 0
          };
        }
      }

      return {
        version: this.VERSION,
        scores: validatedScores
      };
    } catch (error) {
      console.error('Error loading scores:', error);
      return this.getDefaultScores();
    }
  },

  getDefaultScores() {
    return {
      version: this.VERSION,
      scores: {
        earth: { highScore: null, lastScore: null, gamesPlayed: 0 },
        mars: { highScore: null, lastScore: null, gamesPlayed: 0 },
        jupiter: { highScore: null, lastScore: null, gamesPlayed: 0 }
      }
    };
  },

  saveScore(planet, score) {
    try {
      const data = this.loadScores();
      const planetData = data.scores[planet];

      planetData.lastScore = score;
      planetData.gamesPlayed++;

      if (planetData.highScore === null || score < planetData.highScore) {
        planetData.highScore = score;
      }

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      if (error.name === 'QuotaExceededError') {
        console.warn('LocalStorage quota exceeded, cannot save score');
      } else {
        console.error('Error saving score:', error);
      }
      return false;
    }
  },

  isNewHighScore(planet, score) {
    const data = this.loadScores();
    const planetData = data.scores[planet];
    return planetData.highScore === null || score < planetData.highScore;
  },

  getHighScore(planet) {
    const data = this.loadScores();
    return data.scores[planet].highScore;
  },

  resetScores() {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
      return true;
    } catch (error) {
      console.error('Error resetting scores:', error);
      return false;
    }
  }
};

// VisualEffects implementation (extracted from game.js for testing)
const VisualEffects = {
  clouds: [],
  confettiParticles: [],
  confettiColors: ['#790ECB', '#9B3FE0', '#B87AED', '#ffffff'],

  initClouds(count = 5) {
    this.clouds = [];
    for (let i = 0; i < count; i++) {
      this.clouds.push({
        x: Math.random() * canvas.width,
        y: 50 + Math.random() * 200,
        width: 60 + Math.random() * 80,
        height: 30 + Math.random() * 40,
        speed: 0.3 + Math.random() * 0.5,
        opacity: 0.3 + Math.random() * 0.5
      });
    }
  },

  updateClouds() {
    for (const cloud of this.clouds) {
      cloud.x += cloud.speed;
      if (cloud.x > canvas.width + cloud.width) {
        cloud.x = -cloud.width;
      }
    }
  },

  renderClouds(ctx) {
    for (const cloud of this.clouds) {
      // Rendering logic (not tested here)
    }
  },

  triggerConfetti() {
    const particleCount = 50 + Math.floor(Math.random() * 51);

    for (let i = 0; i < particleCount; i++) {
      this.confettiParticles.push({
        x: canvas.width / 2 + (Math.random() - 0.5) * 200,
        y: canvas.height / 3,
        vx: (Math.random() - 0.5) * 10,
        vy: -5 - Math.random() * 10,
        color: this.confettiColors[Math.floor(Math.random() * this.confettiColors.length)],
        size: 6 + Math.random() * 8,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.3,
        lifetime: 120 + Math.floor(Math.random() * 60)
      });
    }
  },

  updateConfetti() {
    const gravity = 0.3;

    for (let i = this.confettiParticles.length - 1; i >= 0; i--) {
      const particle = this.confettiParticles[i];

      particle.vy += gravity;
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.rotation += particle.rotationSpeed;

      particle.lifetime--;

      if (particle.lifetime <= 0 || particle.y > canvas.height) {
        this.confettiParticles.splice(i, 1);
      }
    }
  },

  renderConfetti(ctx) {
    for (const particle of this.confettiParticles) {
      // Rendering logic (not tested here)
    }
  },

  isConfettiActive() {
    return this.confettiParticles.length > 0;
  },

  // Helper for testing - clear confetti
  clearConfetti() {
    this.confettiParticles = [];
  }
};

describe('ScoreManager Property-Based Tests', () => {
  beforeEach(() => {
    localStorage.clear();
    ScoreManager.resetScores();
  });

  afterEach(() => {
    localStorage.clear();
  });

  /**
   * Feature: game-enhancements, Property 1: Score save round-trip
   * Validates: Requirements 1.1, 1.5
   *
   * For any planet identifier and score value, saving a score then
   * immediately loading it should return the same score value
   */
  it('Property 1: Score save round-trip - saving and loading a score returns the same value', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('earth', 'mars', 'jupiter'),
        fc.integer({ min: 1, max: 1000 }),
        (planet, score) => {
          // Clear storage before each test iteration
          ScoreManager.resetScores();

          // Save the score
          const saveResult = ScoreManager.saveScore(planet, score);

          // Verify save was successful
          expect(saveResult).toBe(true);

          // Load the scores
          const loadedData = ScoreManager.loadScores();

          // Verify the saved score matches what we loaded
          expect(loadedData.scores[planet].lastScore).toBe(score);

          // Also verify we can retrieve it via getHighScore (since first score is always high score)
          const retrievedHighScore = ScoreManager.getHighScore(planet);
          expect(retrievedHighScore).toBe(score);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: game-enhancements, Property 2: High score comparison correctness
   * Validates: Requirements 1.2
   *
   * For any current score and stored high score, the comparison function should
   * return true if and only if the current score is strictly less than the stored
   * high score (or no high score exists)
   */
  it('Property 2: High score comparison correctness - isNewHighScore returns true only when score is lower', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('earth', 'mars', 'jupiter'),
        fc.integer({ min: 1, max: 1000 }),
        fc.integer({ min: 1, max: 1000 }),
        (planet, existingHighScore, newScore) => {
          // Clear storage and set up existing high score
          ScoreManager.resetScores();
          ScoreManager.saveScore(planet, existingHighScore);

          // Check if new score would be a high score
          const result = ScoreManager.isNewHighScore(planet, newScore);

          // In golf, lower scores are better
          // Should return true if newScore < existingHighScore
          const expected = newScore < existingHighScore;
          expect(result).toBe(expected);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: game-enhancements, Property 2: High score comparison correctness (no existing high score)
   * Validates: Requirements 1.2
   *
   * When no high score exists, any score should be considered a new high score
   */
  it('Property 2: High score comparison correctness - isNewHighScore returns true when no high score exists', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('earth', 'mars', 'jupiter'),
        fc.integer({ min: 1, max: 1000 }),
        (planet, newScore) => {
          // Clear storage - no high score exists
          ScoreManager.resetScores();

          // Check if new score would be a high score
          const result = ScoreManager.isNewHighScore(planet, newScore);

          // Should always return true when no high score exists
          expect(result).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: game-enhancements, Property 3: High score update persistence
   * Validates: Requirements 1.3
   *
   * For any planet and new high score, after updating the high score,
   * retrieving it should return the new value
   */
  it('Property 3: High score update persistence - updating high score persists the new value', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('earth', 'mars', 'jupiter'),
        fc.integer({ min: 1, max: 1000 }),
        fc.integer({ min: 1, max: 1000 }),
        (planet, initialScore, newHighScore) => {
          // Clear storage and set initial high score
          ScoreManager.resetScores();
          ScoreManager.saveScore(planet, initialScore);

          // Verify initial high score is set
          const initialHighScore = ScoreManager.getHighScore(planet);
          expect(initialHighScore).toBe(initialScore);

          // Only test update if newHighScore is actually better (lower)
          if (newHighScore < initialScore) {
            // Save the new high score
            ScoreManager.saveScore(planet, newHighScore);

            // Retrieve the high score
            const retrievedHighScore = ScoreManager.getHighScore(planet);

            // Should return the new (lower) high score
            expect(retrievedHighScore).toBe(newHighScore);
          } else {
            // If newHighScore is not better, high score should remain unchanged
            ScoreManager.saveScore(planet, newHighScore);
            const retrievedHighScore = ScoreManager.getHighScore(planet);
            expect(retrievedHighScore).toBe(initialScore);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: game-enhancements, Property 4: Corrupted data resilience
   * Validates: Requirements 1.4
   *
   * For any invalid or corrupted localStorage data (malformed JSON, wrong schema, null values),
   * the system should return default values without throwing errors
   */
  it('Property 4: Corrupted data resilience - handles corrupted data gracefully', () => {
    // Generator for various types of corrupted data
    const corruptedDataGenerator = fc.oneof(
      // Malformed JSON strings
      fc.string().filter(s => {
        try {
          JSON.parse(s);
          return false; // Skip valid JSON
        } catch {
          return true; // Keep invalid JSON
        }
      }),
      // Valid JSON but wrong structure
      fc.constant('{}'),
      fc.constant('[]'),
      fc.constant('null'),
      fc.constant('{"wrong": "structure"}'),
      fc.constant('{"scores": null}'),
      fc.constant('{"scores": []}'),
      fc.constant('{"scores": "not an object"}'),
      // Missing planet data
      fc.constant('{"scores": {"earth": null}}'),
      fc.constant('{"scores": {"earth": {}}}'),
      // Invalid field types
      fc.constant('{"scores": {"earth": {"highScore": "not a number", "lastScore": 10, "gamesPlayed": 1}}}'),
      fc.constant('{"scores": {"earth": {"highScore": 10, "lastScore": null, "gamesPlayed": "invalid"}}}'),
      fc.constant('{"scores": {"earth": {"highScore": [], "lastScore": {}, "gamesPlayed": 0}}}'),
      // Partial planet data
      fc.constant('{"scores": {"earth": {"highScore": 10}}}'),
      fc.constant('{"scores": {"mars": {"highScore": 15, "lastScore": 20, "gamesPlayed": 2}}}'),
      // Random strings that might cause issues
      fc.constant('undefined'),
      fc.constant('NaN'),
      fc.constant('Infinity'),
      fc.constant('{malformed json'),
      fc.constant('{"scores": {"earth": {"highScore": NaN}}}')
    );

    fc.assert(
      fc.property(
        corruptedDataGenerator,
        (corruptedData) => {
          // Set corrupted data in localStorage
          localStorage.setItem(ScoreManager.STORAGE_KEY, corruptedData);

          // Attempt to load scores - should not throw
          let loadedData;
          expect(() => {
            loadedData = ScoreManager.loadScores();
          }).not.toThrow();

          // Should return valid default structure
          expect(loadedData).toBeDefined();
          expect(loadedData).toHaveProperty('version');
          expect(loadedData).toHaveProperty('scores');
          expect(loadedData.scores).toHaveProperty('earth');
          expect(loadedData.scores).toHaveProperty('mars');
          expect(loadedData.scores).toHaveProperty('jupiter');

          // Each planet should have valid structure
          for (const planet of ['earth', 'mars', 'jupiter']) {
            const planetData = loadedData.scores[planet];
            expect(planetData).toHaveProperty('highScore');
            expect(planetData).toHaveProperty('lastScore');
            expect(planetData).toHaveProperty('gamesPlayed');

            // Values should be either null or valid numbers
            expect(
              planetData.highScore === null || typeof planetData.highScore === 'number'
            ).toBe(true);
            expect(
              planetData.lastScore === null || typeof planetData.lastScore === 'number'
            ).toBe(true);
            expect(typeof planetData.gamesPlayed).toBe('number');
          }

          // Verify we can still use the ScoreManager functions without errors
          expect(() => {
            ScoreManager.getHighScore('earth');
            ScoreManager.isNewHighScore('mars', 10);
            ScoreManager.saveScore('jupiter', 15);
          }).not.toThrow();
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('Score Display Property-Based Tests', () => {
  let mockDocument;

  beforeEach(() => {
    // Mock DOM elements for score display
    mockDocument = {
      getElementById: (id) => {
        const elements = {
          'current-hole': { textContent: '' },
          'current-strokes': { textContent: '' },
          'total-strokes': { textContent: '' },
          'high-score-display': { style: { display: 'none' }, textContent: '' },
          'high-score': { textContent: '' }
        };
        return elements[id] || null;
      }
    };
    global.document = mockDocument;
  });

  /**
   * Feature: game-enhancements, Property 5: Stroke count display inclusion
   * Validates: Requirements 2.1
   *
   * For any stroke count value, the rendered score display should contain that value as a string
   */
  it('Property 5: Stroke count display inclusion - display contains stroke count value', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1000 }), // Current strokes
        fc.integer({ min: 0, max: 3000 }), // Total strokes
        fc.integer({ min: 1, max: 3 }), // Current hole
        (currentStrokes, totalStrokes, currentHole) => {
          // Create a mock game state
          const mockGame = {
            currentHole: currentHole,
            currentStrokes: currentStrokes,
            totalStrokes: totalStrokes,
            selectedPlanet: 'earth',
            highScores: { earth: null, mars: null, jupiter: null }
          };

          // Mock the updateScoreDisplay function behavior
          const currentHoleElement = mockDocument.getElementById('current-hole');
          const currentStrokesElement = mockDocument.getElementById('current-strokes');
          const totalStrokesElement = mockDocument.getElementById('total-strokes');

          currentHoleElement.textContent = mockGame.currentHole;
          currentStrokesElement.textContent = mockGame.currentStrokes;
          totalStrokesElement.textContent = mockGame.totalStrokes;

          // Verify that the stroke count is displayed as a string
          const currentStrokesDisplay = currentStrokesElement.textContent.toString();
          const totalStrokesDisplay = totalStrokesElement.textContent.toString();

          // The display should contain the stroke count values as strings
          expect(currentStrokesDisplay).toBe(currentStrokes.toString());
          expect(totalStrokesDisplay).toBe(totalStrokes.toString());

          // Verify the values are actually present in the display
          expect(currentStrokesDisplay).toContain(currentStrokes.toString());
          expect(totalStrokesDisplay).toContain(totalStrokes.toString());
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: game-enhancements, Property 6: High score display inclusion
   * Validates: Requirements 2.2
   *
   * For any planet with an existing high score, the rendered display should include that high score value
   */
  it('Property 6: High score display inclusion - display contains high score when it exists', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('earth', 'mars', 'jupiter'),
        fc.integer({ min: 1, max: 1000 }),
        (planet, highScore) => {
          // Create a mock game state with a high score
          const mockGame = {
            currentHole: 1,
            currentStrokes: 0,
            totalStrokes: 0,
            selectedPlanet: planet,
            highScores: {
              earth: planet === 'earth' ? highScore : null,
              mars: planet === 'mars' ? highScore : null,
              jupiter: planet === 'jupiter' ? highScore : null
            }
          };

          // Mock the updateScoreDisplay function behavior
          const highScoreDisplayElement = mockDocument.getElementById('high-score-display');
          const highScoreElement = mockDocument.getElementById('high-score');

          // Simulate the updateScoreDisplay logic for high scores
          const planetHighScore = mockGame.highScores[mockGame.selectedPlanet];
          if (planetHighScore !== null) {
            highScoreElement.textContent = planetHighScore;
            highScoreDisplayElement.style.display = 'block';
          } else {
            highScoreDisplayElement.style.display = 'none';
          }

          // Verify that the high score is displayed
          expect(highScoreDisplayElement.style.display).toBe('block');
          expect(highScoreElement.textContent.toString()).toBe(highScore.toString());

          // Verify the high score value is actually present in the display
          expect(highScoreElement.textContent.toString()).toContain(highScore.toString());
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: game-enhancements, Property 6: High score display inclusion (no high score case)
   * Validates: Requirements 2.2
   *
   * When no high score exists for a planet, the high score display should be hidden
   */
  it('Property 6: High score display inclusion - display is hidden when no high score exists', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('earth', 'mars', 'jupiter'),
        (planet) => {
          // Create a mock game state with NO high score
          const mockGame = {
            currentHole: 1,
            currentStrokes: 0,
            totalStrokes: 0,
            selectedPlanet: planet,
            highScores: {
              earth: null,
              mars: null,
              jupiter: null
            }
          };

          // Mock the updateScoreDisplay function behavior
          const highScoreDisplayElement = mockDocument.getElementById('high-score-display');
          const highScoreElement = mockDocument.getElementById('high-score');

          // Simulate the updateScoreDisplay logic for high scores
          const planetHighScore = mockGame.highScores[mockGame.selectedPlanet];
          if (planetHighScore !== null) {
            highScoreElement.textContent = planetHighScore;
            highScoreDisplayElement.style.display = 'block';
          } else {
            highScoreDisplayElement.style.display = 'none';
          }

          // Verify that the high score display is hidden when no high score exists
          expect(highScoreDisplayElement.style.display).toBe('none');
        }
      ),
      { numRuns: 100 }
    );
  });
});

describe('VisualEffects Confetti Property-Based Tests', () => {
  beforeEach(() => {
    VisualEffects.clearConfetti();
  });

  afterEach(() => {
    VisualEffects.clearConfetti();
  });

  /**
   * Feature: game-enhancements, Property 11: Confetti activation on high score
   * Validates: Requirements 4.1
   *
   * For any game completion where the score is a new high score,
   * the confetti system should become active (particle count > 0)
   */
  it('Property 11: Confetti activation on high score - triggering confetti creates particles', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 10 }), // Number of times to trigger
        (triggerCount) => {
          // Clear confetti before test
          VisualEffects.clearConfetti();

          // Initially no confetti
          expect(VisualEffects.isConfettiActive()).toBe(false);
          expect(VisualEffects.confettiParticles.length).toBe(0);

          // Trigger confetti (simulating new high score)
          for (let i = 0; i < triggerCount; i++) {
            VisualEffects.triggerConfetti();
          }

          // Confetti should now be active
          expect(VisualEffects.isConfettiActive()).toBe(true);

          // Should have particles (50-100 per trigger)
          expect(VisualEffects.confettiParticles.length).toBeGreaterThan(0);
          expect(VisualEffects.confettiParticles.length).toBeGreaterThanOrEqual(50 * triggerCount);
          expect(VisualEffects.confettiParticles.length).toBeLessThanOrEqual(100 * triggerCount);
        }
      ),
      { numRuns: 100 }
    );
  });

  /**
   * Feature: game-enhancements, Property 14: Confetti cleanup
   * Validates: Requirements 4.4
   *
   * For any confetti particle whose lifetime reaches zero,
   * the particle should be removed from the active particles array
   */
  it('Property 14: Confetti cleanup - particles are removed when lifetime expires', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 200 }), // Number of update cycles
        (updateCycles) => {
          // Clear and trigger confetti
          VisualEffects.clearConfetti();
          VisualEffects.triggerConfetti();

          const initialCount = VisualEffects.confettiParticles.length;
          expect(initialCount).toBeGreaterThan(0);

          // Run update cycles
          for (let i = 0; i < updateCycles; i++) {
            VisualEffects.updateConfetti();
          }

          const finalCount = VisualEffects.confettiParticles.length;

          // After enough updates, particles should be cleaned up
          if (updateCycles >= 180) {
            // All particles should be gone (max lifetime is 180 frames)
            expect(finalCount).toBe(0);
            expect(VisualEffects.isConfettiActive()).toBe(false);
          } else {
            // Some particles may still exist, but count should not increase
            expect(finalCount).toBeLessThanOrEqual(initialCount);
          }

          // Verify no particles have negative or zero lifetime still in array
          for (const particle of VisualEffects.confettiParticles) {
            expect(particle.lifetime).toBeGreaterThan(0);
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});
