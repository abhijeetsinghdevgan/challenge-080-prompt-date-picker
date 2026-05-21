# Chronos — Theme-Shifting Date Picker Playground

### 🔗 Live Demo: [https://abhijeetsinghdevgan.github.io/challenge-080-prompt-date-picker/](https://abhijeetsinghdevgan.github.io/challenge-080-prompt-date-picker/)

**Chronos** is a bespoke, interactive custom Date Picker playground designed with HTML, custom CSS, and Vanilla JavaScript, integrated with Bootstrap 5. 

Instead of a generic system calendar input, Chronos features a custom calendar engine that shifts its visual themes and features dynamically based on user selection—demonstrating how a single date picker component can be styled for completely different vibes and application context.

---

## 🌟 Visual Themes & Use Cases

Chronos lets you switch between 4 distinct design concepts, each changing the layouts, fonts, color systems, and background visual effects:

1. **🚀 Cosmic Voyage (Sci-Fi / Space)**
   - **Vibe**: Dark space exploration theme.
   - **Visuals**: Starry floating particles, cyan and purple glow accents, warp engine pulses.
   - **Mock App**: An interstellar boarding pass ticket that displays coordinates and warp cycles dynamically.
   - **Presets**: Cosmic-themed selectors like *Next Eclipse* and *Sol-Kepler Alignment*.

2. **⚡ Cyberpunk Neon (Retro-Futuristic)**
   - **Vibe**: Grid scanline CRT terminal theme.
   - **Visuals**: Solid neon pink and cyan borders, monospace terminal logging panel, scanning indicators.
   - **Mock App**: A neural interface register synchronizing uplink start and end cycles.
   - **Presets**: Monospace links like *Off-Peak Cycle* and *Decentralized Sync*.

3. **🍃 Mystic Forest (Nature / Fantasy)**
   - **Vibe**: Organic rustic parchment theme.
   - **Visuals**: Floating firefly/leaf particles, serif titles, rotating runic rings, warm forest greens.
   - **Mock App**: Druidic circle sanctuary gather booking ledger.
   - **Presets**: Nature-centered alignments like *Full Moon Ritual* and *Solstice Rest*.

4. **✨ Pure Luxury (Minimalist / Luxury)**
   - **Vibe**: Elegant, clean light mode.
   - **Visuals**: Thin gold-leaf borders, serif headers, warm off-white cream background, clean minimalist spacing.
   - **Mock App**: Booking receipt for the "Aurum Signature Wellness Suite" with check-in/out summaries.
   - **Presets**: High-end retreats like *Bespoke Weekend* and *Mid-Week Retreat*.

---

## 🛠️ Features Included

- **Date Selection Modes**: Toggle dynamically between **Single Date** and **Date Range** (Departure/Return) modes.
- **Hover Path Highlights**: During range selection, hover states highlight in-between days before locking in your choice.
- **Custom Configuration Panel**:
  - Exclude weekends (Saturday and Sunday) dynamically.
  - Limit boundaries constraint (restricts selection window from Today to Today + 6 Months).
  - Toggle week start day between Sunday and Monday.
- **Custom Calendar Dropdown**: Built from scratch using modern CSS Grid. Includes month/year selection controls, responsive panels, and smooth transition animations.
- **Clean Outside-Dismissal**: Calendar wrapper drops down elegantly when input boxes are clicked and closes automatically if clicking outside.

---

## 📂 Project Architecture

```
├── index.html        # Main layouts, controls, configuration switches, and themed tickets
├── style.css         # Theme design systems, root variables, layout rules, and keyframe animations
├── script.js         # Core calendar logic, range calculations, theme controllers, and particle generators
└── README.md         # This walkthrough file
```

---

## 🚀 How to Run Locally

Chronos is built as a pure client-side application. It runs instantly inside any modern web browser without requiring compilation, setup, or a web server:

1. **Download / Clone** the repository:
   ```bash
   git clone https://github.com/abhijeetsinghdevgan/challenge-080-prompt-date-picker.git
   ```
2. Navigate into the folder and **double-click** `index.html` to open it in Chrome, Firefox, Edge, Safari, or Brave.
3. Alternately, serve it using any simple local server:
   ```bash
   npx http-server
   ```
