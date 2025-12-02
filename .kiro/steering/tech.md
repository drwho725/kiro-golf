# Technology Stack

## Core Technologies
- **Language**: Vanilla JavaScript (ES6+)
- **Rendering**: HTML5 Canvas API
- **Styling**: CSS3
- **Structure**: Multi-file architecture (HTML, CSS, JS)

## Libraries & Frameworks
None - pure vanilla implementation with no external dependencies

## Build System
No build system required. This is a static web application that runs directly in the browser.

## Common Commands

### Development
```bash
# Serve locally (any simple HTTP server works)
python3 -m http.server 8000
# or
npx serve
```

### Testing
Open `index.html` in a modern web browser (Chrome, Firefox, Safari, Edge)

## Code Standards
- EditorConfig enforced:
  - 2-space indentation
  - UTF-8 encoding
  - LF line endings
  - Trim trailing whitespace
  - Insert final newline
- ES6+ JavaScript features (const, let, arrow functions, template literals)
- Canvas 2D context for all rendering
- Event-driven input handling
- RequestAnimationFrame for game loop
