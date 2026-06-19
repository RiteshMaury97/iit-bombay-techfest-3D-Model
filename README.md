# Nexa Matrix Cores // IIT Bombay Techfest Interactive Portal

An immersive, highly interactive 3D web gateway created for **IIT Bombay Techfest**. This portal serves as a futuristic terminal interface to establish decentralized 3D rendering nodes and introduces **NEXA**, a cyber-anime AI mascot guide who interacts with visitors in real-time.

---

## 🌌 Why This Was Created

Techfest IIT Bombay is Asia's largest science and technology festival. To match this scale, this application was built to push the boundaries of creative web development:
* **Immersive Interactive Gateway**: Stepping away from flat traditional websites, this portal wraps the registration and exploration journey into a gamified, sci-fi military-grade mainframe experience.
* **Mascot-Driven AI Dialogue**: Rather than static text, visitors are guided by **NEXA**, a cybernetic representative, establishing a rich brand identity for the festival.
* **State-of-the-Art Web Aesthetics**: Merges high-performance interactive 3D graphics (React Three Fiber), hardware-accelerated animations (Framer Motion), adaptive audio, and terminal typography to maximize visitor activation and engagement.

---

## 🚀 Key Features

### 1. Mainframe Warp Core Loader (`WarpLoader.tsx`)
* **Cyber-readout Diagnostics**: Real-time mock rendering diagnostics including cache buffering, geometry computation metrics, and connection latency.
* **Interactive Warp Sequence**: A responsive canvas particles system that transitions elegantly when fully loaded into the launchpad.
* **Adaptive Tablet Layout**: Responsive spacing and central vertical centering engineered specifically to accommodate mobile, portrait tablets, and desktop displays.

### 2. Live Interactive 3D Canvas (`NexaCanvas.tsx` / `NexaModel.tsx`)
* **Interactive 3D Mascot**: Captivating character mesh elements running on dynamic coordinates.
* **Responsive Mouse Tracking**: The 3D model shifts and tracks cursor input organically.
* **Idle Interactivity**: Dynamic idle breath cycle cycles and scroll trigger awareness.

### 3. Reactive Cyber Cursor (`CyberCursor.tsx`)
* **Dynamic Trails**: Trailing pointer effects following coordinate changes with high-refresh smoothness.
* **Interactive Highlight States**: Enlarges and glimmers with futuristic cyan grids when hovering clickable terminal elements.

### 4. Synthetic Beeper Audio Engine (`ChatPanel.tsx`)
* **Web Audio Synthesis**: Fully dynamic synthetic synthesizer tone generators (using natural browser `AudioContext`).
* **Micro-interaction Feedback**: Custom physical clicks, navigation sweeps (hover), and activation beeps (success ticks) without heavy static media assets.

### 5. Mainframe Node Registration (`RegistrationForm.tsx`)
* **Decentralized Verifier**: Sleek futuristic entry form capturing student information, institute nodes, and security clearance.
* **Holographic Form Fields**: High-contrast, glowing cyberpunk feedback states validating inputs with mechanical precision.

---

## 🛠️ Technology Stack

* **Frontend Framework**: [React 18](https://reactjs.org/) + [TypeScript](https://www.typescriptlang.org/) for type-safe interactive components.
* **Build System**: [Vite](https://vitejs.dev/) providing instantaneous hot refreshes and production bundles.
* **3D Graphics Engine**: [Three.js](https://threejs.org/) and `@react-three/fiber` / `@react-three/drei` for robust hardware-accelerated canvas grids.
* **Styling & Theme Framework**: [Tailwind CSS](https://tailwindcss.com/) with customized futuristic neon visual variables (`--font-sans`, `--font-mono`).
* **Animation System**: [Framer Motion](https://www.framer.com/motion/) (`motion/react`) for smooth staggered entrances, layout transitions, and fluid overlays.
* **Icons Package**: [Lucide React](https://lucide.dev/) for crisp vector iconography.

---

## 📂 File Architecture

The codebase is engineered with strict separation of concerns:
```bash
src/
├── components/
│   ├── character/
│   │   ├── NexaCanvas.tsx       # 3D R3F Canvas and environment setup
│   │   ├── NexaCyberTrails.tsx  # Dynamic particle trail effect
│   │   └── NexaModel.tsx        # Interactive mascot mesh and scroll listeners
│   ├── ChatPanel.tsx            # Cog-Node dialogue interface & Synthetic Beep Audio
│   ├── CyberCursor.tsx          # Custom reactive trail cursor
│   ├── DigitalGlitchOverlay.tsx # Cyber mainframe overlay & glitch generator
│   ├── RegistrationForm.tsx     # Gateway registration interface
│   └── WarpLoader.tsx           # IIT Bombay System Gateway Loading Screen
├── App.tsx                      # Gateway controller and primary view routing
├── index.css                    # Tailored global typography and neon variable definitions
└── main.tsx                     # React application bootstrapping
```

---

## ⚙️ Local Development Setup

To boot this terminal portal on your local machine:

1. **Install Base Dependencies**:
   ```bash
   npm install
   ```

2. **Run in Dev Mode**:
   ```bash
   npm run dev
   ```

3. **Build Production Artifacts**:
   ```bash
   npm run build
   ```

4. **Lint and Validate Types**:
   ```bash
   npm run lint
   ```

---

## 🔒 Security Advisory

The gateway operates strictly in an isolated sandbox. All inputs and interactions processed within the **NEXA Matrix Node** are authenticated clientside using active session tokens.
