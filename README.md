# 🏌️ Kiro Golf - Planetary Edition

A browser-based physics golf game featuring planetary gravity mechanics, persistent score tracking, and celebratory visual effects. Play across three unique planets with different gravity conditions and compete for the best scores!

![Kiro Golf](kiro.png)

## 🎮 Features

### Core Gameplay
- **3 Unique Planets**: Choose between Earth, Mars, or Jupiter, each with different gravity
  - Earth: Standard gravity (1.0)
  - Mars: Low gravity (0.6) - easier to get distance
  - Jupiter: High gravity (2.0) - challenging shots
- **3-Hole Courses**: Complete all 3 holes on your chosen planet
- **Physics-Based Ball Movement**: Realistic ball physics with bouncing, friction, and gravity
- **Angle-Based Aiming**: 360-degree aiming system with visual indicators
- **Power Meter**: Charge your shot power with an oscillating meter

### Visual Enhancements
- **Animated Clouds**: Scrolling cloud effects for atmospheric depth
- **Confetti Celebration**: Particle effects when you achieve a new high score
- **Kiro Brand Colors**: Beautiful purple-themed UI with dark backgrounds

### Score Tracking
- **Persistent High Scores**: Your best scores are saved locally per planet
- **Score Display**: Real-time stroke counter and high score comparison
- **Golf Scoring**: Lower scores are better - aim for the fewest strokes!

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, or Edge)
- No build tools or dependencies required!

### Installation

1. Clone the repository:
```bash
git clone https://github.com/drwho725/kiro-golf.git
cd kiro-golf
```

2. Open `index.html` in your browser:
```bash
# Using Python's built-in server
python3 -m http.server 8000

# Or using npx
npx serve

# Or simply open index.html directly in your browser
```

3. Start playing!

## 🎯 How to Play

1. **Select a Planet**: Click on Earth, Mars, or Jupiter to start
2. **Aim Your Shot**: Use ↑/↓ arrow keys to adjust your shot angle
3. **Charge Power**: Press SPACE to start the power meter
4. **Shoot**: Press SPACE again to lock power and shoot the ball
5. **Complete 3 Holes**: Get the ball in each hole with the fewest strokes
6. **Beat Your High Score**: Try to improve your best score on each planet!

### Controls
- **↑/↓ Arrow Keys**: Adjust shot angle
- **SPACE**: Start power meter / Shoot ball / Continue
- **ESC**: Return to planet selection
- **Mouse Click**: Select planet / Start game

## 🏗️ Project Structure

```
kiro-golf/
├── index.html          # Main HTML entry point
├── game.js             # Complete game logic and rendering
├── style.css           # Styling for canvas and UI
├── kiro.png            # Player character sprite
├── game.test.js        # Property-based tests
├── package.json        # Test dependencies
├── vitest.config.js    # Test configuration
└── .editorconfig       # Code formatting rules
```

## 🧪 Testing

The game includes comprehensive property-based tests using Vitest and fast-check:

```bash
# Install dependencies
npm install

# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

### Test Coverage
- Score persistence round-trip validation
- High score comparison correctness
- Corrupted data resilience
- Confetti particle system validation
- Score display verification

## 🛠️ Technology Stack

- **Vanilla JavaScript (ES6+)**: No frameworks, pure JavaScript
- **HTML5 Canvas API**: For all game rendering
- **LocalStorage API**: For persistent score tracking
- **CSS3**: Modern styling with Kiro brand colors
- **Vitest + fast-check**: Property-based testing

## 🎨 Design Philosophy

- **Minimal Dependencies**: Pure vanilla implementation
- **Responsive Physics**: Smooth 60 FPS gameplay
- **Accessibility**: High contrast colors and clear visual feedback
- **Progressive Enhancement**: Works in all modern browsers

## 📝 Development

### Code Standards
- 2-space indentation
- UTF-8 encoding
- LF line endings
- Trim trailing whitespace
- ES6+ features (const, let, arrow functions, template literals)

### Game Architecture
- **State Machine**: Clean game state management
- **Modular Design**: Separate modules for ScoreManager and VisualEffects
- **Event-Driven**: Responsive input handling
- **RequestAnimationFrame**: Smooth game loop

## 🎯 Future Enhancements

- Sound effects for shots and celebrations
- More cloud variations and weather effects
- Leaderboard with multiple score entries
- Score sharing functionality
- Additional planets with unique challenges
- Particle trails for ball movement
- Mobile touch controls

## 📄 License

This project is open source and available for educational purposes.

## 🙏 Acknowledgments

Built with ❤️ using Kiro AI during AWS re:Invent 2024 workshop.

---

**Enjoy the game! Try to beat your high scores on all three planets! 🏌️‍♂️🌍🔴🪐**
