# User Context - Kiro Golf Game

## User Preferences

### Technology Stack
- **Language**: Vanilla JavaScript (ES6+)
- **Rendering**: HTML5 Canvas
- **Structure**: Separate files (HTML, CSS, JS)

### Code Standards
- Best coding practices
- EditorConfig with:
  - Whitespace trimming at end of lines
  - Files ending with newline
  - 2-space indentation
  - UTF-8 encoding

### Game Design Preferences
- **Scoring**: Total strokes across 3 holes (like real golf)
- **No stroke limit**: Players aim for least strokes
- **Terrain**: Static (not randomized)
- **Planet Selection**: Choose planet before starting, all 3 holes on same planet
- **Character**: kiro.png is the character that hits the ball
- **Ball**: White or Kiro brand colors
- **Visual Style**: Kiro brand colors (purple #790ECB, dark backgrounds)

### Game Mechanics
- Gravity varies by planet: Earth (1), Mars (0.6), Jupiter (2.0)
- UP/DOWN arrows adjust shot angle
- SPACE to charge power (1-100)
- Physics-based ball flight with angle and power
- Responsive physics with player reaction time
