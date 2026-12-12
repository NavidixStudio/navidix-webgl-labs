<div align="center">

# Navidix Interactive 3D WebGL Science Labs & Procedural Engine Toolkit

**7 zero-build interactive 3D WebGL science simulations built solo — plus our reusable MIT-licensed procedural Three.js PBR texture generator and real-time 48×48 2D Heat PDE Ironbow FLIR solver.**

[![Explore All 7 Labs](https://img.shields.io/badge/Explore_All_7_Labs-navidixstudio.com/explore-E31B23?style=for-the-badge)](https://navidixstudio.com/explore/)
[![Zero External Assets](https://img.shields.io/badge/Zero_GLB_%2F_HDRI-100%25_Procedural_PBR-D8A458?style=for-the-badge)](#reusable-mit-toolkit)
[![Real-Time PDE](https://img.shields.io/badge/2D_Heat_PDE-Ironbow_FLIR-67E8F9?style=for-the-badge)](#2-real-time-2d-heat-pde--flir-ironbow-solver)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=for-the-badge)](./LICENSE)

*Built solo by [**Mohammad Navidi**](https://github.com/NavidixStudio) — [**Navidix Studio**](https://navidixstudio.com).*

</div>

---

<table>
  <tr>
    <td width="50%" align="center">
      <a href="https://navidixstudio.com/explore/"><img src="./assets/explore-science-hub.png" alt="Navidix Interactive Science Platform Hub" /></a>
      <br/><b><a href="https://navidixstudio.com/explore/">Navidix Interactive Science Hub (7 Live Labs)</a></b>
      <br/><sub>Physics · Chemistry · Biology · Networks · LLM Geometry · 3nm Silicon</sub>
    </td>
    <td width="50%" align="center">
      <a href="https://navidixstudio.com/explore/inside-a-cpu/?lang=en"><img src="./assets/lab-3nm-cpu-flir.png" alt="Real-time 2D Heat PDE FLIR Thermal Map" /></a>
      <br/><b><a href="https://navidixstudio.com/explore/inside-a-cpu/?lang=en">Procedural PBR Silicon + Live 2D FLIR Heat PDE</a></b>
      <br/><sub>Zero `.glb` files · zero texture packs · pure Canvas + Three.js</sub>
    </td>
  </tr>
</table>

---

## All 7 Interactive 3D WebGL Science Labs

Every lab on [**`navidixstudio.com/explore/`**](https://navidixstudio.com/explore/) is engineered from scratch in vanilla JavaScript + WebGL / Three.js with real underlying equations instead of pre-baked video loops:

| # | Interactive Lab | Core Physics & Math Simulated Live | Live Demo | Open-Source Repo |
| :-: | :--- | :--- | :---: | :---: |
| **01** | **Space-Time** | General Relativity metric curvature, orbital geodesics & gravitational time dilation | [Launch Live](https://navidixstudio.com/explore/space-time/) | — |
| **02** | **From Human to Machine** | Dual evolutionary trajectory comparing biological cognition vs. artificial intelligence milestones | [Launch Live](https://navidixstudio.com/explore/human-to-machine/) | — |
| **03** | **Atoms & Molecules** | Quantum electron clouds, internuclear forces & live covalent chemical bond formation | [Launch Live](https://navidixstudio.com/explore/atoms-and-molecules/) | — |
| **04** | **Evolution of Life** | Interactive branching phylogenetic tree, mutation dynamics & selection pressures | [Launch Live](https://navidixstudio.com/explore/evolution-of-life/) | — |
| **05** | **The Hidden Network** | Scale-free internet topology, hub resilience & cascading failure propagation | [Launch Live](https://navidixstudio.com/explore/hidden-network/) | — |
| **06** | **The Geometry of Meaning** | Live 8D word embeddings, vector algebra (`King − Man + Woman = Queen`), Self-Attention rays, Softmax Temperature/Top-P & `SO(8)` rotations (**Bilingual EN/FA**) | [Live EN Demo](https://navidixstudio.com/explore/geometry-of-meaning/?lang=en) | [`geometry-of-meaning`](https://github.com/NavidixStudio/geometry-of-meaning) |
| **07** | **Inside a 3nm CPU** | 15,000,000× zoom from explodable 3nm Foveros package to live 4-bit adder, 3nm GAA transistor with quantum tunneling & 48×48 FLIR Heat PDE (**Bilingual EN/FA**) | [Live EN Demo](https://navidixstudio.com/explore/inside-a-cpu/?lang=en) | [`inside-a-3nm-cpu`](https://github.com/NavidixStudio/inside-a-3nm-cpu) |

---

## Reusable MIT Toolkit

This repository extracts two zero-dependency production modules from our flagship 3D labs so any WebGL / Three.js developer can drop procedural hardware PBR materials and real-time thermal physics straight into their own projects.

### 1. Procedural PBR Semiconductor & Studio Textures (`src/procedural-textures.js`)

Generate crisp `1024×1024` PBR albedo + bump maps and a zero-HDRI darkroom PMREM environment map directly on HTML5 Canvas — **0 KB of `.png`/`.hdr`/`.glb` downloads**:

```html
<script src="https://unpkg.com/three@0.128.0/build/three.min.js"></script>
<script src="./src/procedural-textures.js"></script>
<script>
  const {
    createBrushedMetalTextures,
    createPCBSubstrateTexture,
    createSiliconDieTexture,
    createWaferGridTexture,
    createStudioEnvMap
  } = window.NavidixProceduralPBR;

  // 1. Procedural studio reflection map (no .hdr download)
  scene.environment = createStudioEnvMap(THREE, renderer);

  // 2. Brushed nickel-copper heat spreader PBR maps
  const ihs = createBrushedMetalTextures(THREE, {
    brand: 'MY SILICON LAB',
    model: 'CORE X1',
    spec: '2nm GAA · 32-CORE'
  });
  const ihsMat = new THREE.MeshStandardMaterial({
    map: ihs.map,
    bumpMap: ihs.bumpMap,
    bumpScale: 0.015,
    metalness: 0.88,
    roughness: 0.28
  });

  // 3. Photolithography silicon die-shot ('compute' | 'gpu' | 'soc' | 'io')
  const die = createSiliconDieTexture(THREE, 'compute');
</script>
```

### 2. Real-Time 2D Heat PDE & FLIR Ironbow Solver (`src/flir-heat-pde.js`)

Solves the 2D finite-difference heat diffusion equation on a `48×48` `Float32Array` grid coupled with CMOS dynamic power ($P_{\text{dyn}} = \alpha C V^2 f$), exponential subthreshold leakage ($I_{\text{leak}}(T) \cdot V$), and 100°C PROCHOT throttling — painted directly onto an Ironbow FLIR canvas or `THREE.CanvasTexture`:

```js
const { HeatPDESolver2D, ironbowRGB } = window.NavidixFLIR;

// Pass { THREE } to automatically create a live THREE.CanvasTexture on solver.texture
const thermal = new HeatPDESolver2D({ gridSize: 48, THREE });

// Call inside your requestAnimationFrame loop:
const telemetry = thermal.step(5.4, 1.32, 'render', 'aio360');
// => { pDyn, pLeak, pTotal, maxT, avgT, throttled, effFreq }
```

### Run the Live Zero-Build FLIR Demo Locally

```bash
git clone https://github.com/NavidixStudio/navidix-webgl-labs.git
cd navidix-webgl-labs
npx serve .
# Open http://localhost:3000/examples/flir-demo.html
```

---

<div dir="rtl" align="right">

## معرفی فارسی — مجموعه‌ی ۷ آزمایشگاه سه‌بعدی WebGL و ابزارک متن‌باز فیزیک و PBR

این مخزن نمای کامل **هر ۷ آزمایشگاه علمی تعاملی سه‌بعدی** در [پلتفرم علمی استودیو نویدیکس](https://navidixstudio.com/explore/) را به همراه دو ماژول متن‌باز (`MIT`) و آماده برای توسعه‌دهندگان `Three.js` ارائه می‌دهد:

- **ماژول `procedural-textures.js`:** تولید لحظه‌ای بافت‌های PBR فلز برس‌خورده، بُرد PCB، فوتولیتوگرافی دای سیلیکونی و نورپردازی استودیویی `PMREM` روی Canvas بدون نیاز به دانلود فایل‌های سنگین سه‌بعدی یا HDRI.
- **ماژول `flir-heat-pde.js`:** حلگر زنده‌ی معادله‌ی دیفرانسیل گرما در شبکه‌ی `۴۸×۴۸` با معادله‌ی توان CMOS، نشت حرارتی نمایی، رنگ‌بندی واقعی دوربین حرارتی **Ironbow FLIR** و گلوگاه ۱۰۰ درجه‌ی PROCHOT (همراه با دموی اجرای فوری در `examples/flir-demo.html`).

</div>

---

## More Open-Source Projects by Navidix Studio

- **[`navidix-studio`](https://github.com/NavidixStudio/navidix-studio)** — Full 470+ model Navidix Studio OS showcase & verified OAuth 2.1 Remote MCP Server (`com.navidixstudio/navidix-studio`)
- **[`ai-production-budget-calculator`](https://github.com/NavidixStudio/ai-production-budget-calculator)** — Zero-dependency MIT 4K AI video, photo, audio & live OpenRouter budget calculator
- **[`ai-prompt-model-workbench`](https://github.com/NavidixStudio/ai-prompt-model-workbench)** — Offline AI Prompt Builder, 337+ Model Finder & multilingual BPE token estimator
- **[`awesome-ai-cinema-prompts-2026`](https://github.com/NavidixStudio/awesome-ai-cinema-prompts-2026)** — Production-tested Dec 2026 cinema, 4K photo & coding prompt blueprints

---

## License

MIT © 2026 [Mohammad Navidi — Navidix Studio](https://navidixstudio.com/en/)
