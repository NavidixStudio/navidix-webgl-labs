/**
 * Navidix Real-Time 2D Heat Equation PDE Solver & FLIR Ironbow Colormap
 * Solves dT/dt = kappa * Laplacian(T) - h * (T - T_amb) + Q(x, y)
 * coupled with CMOS power physics: P = alpha * C * V^2 * f + I_leak(T) * V
 *
 * Extracted from Inside a 3nm CPU (https://navidixstudio.com/explore/inside-a-cpu/?lang=en)
 * License: MIT © 2026 Mohammad Navidi — Navidix Studio
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.NavidixFLIR = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var IRONBOW_STOPS = [
    [0.00,  11,  16,  42],
    [0.24,  68,  18, 108],
    [0.50, 178,  38,  84],
    [0.74, 245, 106,  42],
    [0.90, 255, 198,  78],
    [1.00, 255, 248, 212]
  ];

  /**
   * Authentic FLIR Ironbow colormap: deep navy -> violet -> crimson -> amber -> white-hot.
   * @param {number} norm - Normalized temperature in [0, 1]
   * @returns {[number, number, number]} RGB bytes 0..255
   */
  function ironbowRGB(norm) {
    var t = Math.max(0, Math.min(1, norm));
    for (var i = 0; i < IRONBOW_STOPS.length - 1; i++) {
      var a = IRONBOW_STOPS[i], b = IRONBOW_STOPS[i + 1];
      if (t >= a[0] && t <= b[0]) {
        var u = (t - a[0]) / (b[0] - a[0]);
        return [
          Math.round(a[1] + (b[1] - a[1]) * u),
          Math.round(a[2] + (b[2] - a[2]) * u),
          Math.round(a[3] + (b[3] - a[3]) * u)
        ];
      }
    }
    return [255, 248, 212];
  }

  /**
   * Real-time 2D finite-difference silicon heat diffusion solver.
   * Works standalone with HTML5 Canvas OR directly bound to a Three.js CanvasTexture.
   */
  function HeatPDESolver2D(options) {
    options = options || {};
    this.N = options.gridSize || 48;
    this.ambientC = options.ambientC || 26.0;
    this.prochotC = options.prochotC || 99.5;
    this.kappa = options.kappa || 0.16;
    this.cEff = options.cEff || 22.8;

    this.grid = new Float32Array(this.N * this.N);
    this.next = new Float32Array(this.N * this.N);
    this.reset(34.0);

    this.pCoreHotspots = options.pCoreHotspots || [
      [0.20, 0.16], [0.20, 0.34], [0.20, 0.52], [0.20, 0.70],
      [0.80, 0.16], [0.80, 0.34], [0.80, 0.52], [0.80, 0.70]
    ];
    this.eCoreHotspots = options.eCoreHotspots || [
      [0.18, 0.88], [0.40, 0.88], [0.62, 0.88], [0.84, 0.88]
    ];

    this.canvas = null;
    this.ctx = null;
    this.imgData = null;
    this.texture = null;

    if (typeof document !== 'undefined') {
      this.canvas = document.createElement('canvas');
      this.canvas.width = this.N;
      this.canvas.height = this.N;
      this.ctx = this.canvas.getContext('2d');
      this.imgData = this.ctx.createImageData(this.N, this.N);

      if (options.THREE) {
        var THREE = options.THREE;
        this.texture = new THREE.CanvasTexture(this.canvas);
        this.texture.magFilter = THREE.LinearFilter;
        this.texture.minFilter = THREE.LinearFilter;
        if (THREE.SRGBColorSpace) this.texture.colorSpace = THREE.SRGBColorSpace;
        else if (THREE.sRGBEncoding) this.texture.encoding = THREE.sRGBEncoding;
      }
    }
  }

  HeatPDESolver2D.prototype.reset = function (initialC) {
    var v = typeof initialC === 'number' ? initialC : this.ambientC;
    for (var i = 0; i < this.grid.length; i++) this.grid[i] = v;
  };

  /**
   * Advances the 2D thermal PDE by 3 explicit finite-difference substeps and updates the Ironbow texture.
   * @param {number} freqGHz - Clock frequency in GHz (e.g. 1.8 - 6.0)
   * @param {number} voltV - Core voltage Vcore in Volts (e.g. 0.75 - 1.50)
   * @param {'idle'|'gaming'|'render'} workload
   * @param {'aio360'|'air'|'bare'} cooler
   */
  HeatPDESolver2D.prototype.step = function (freqGHz, voltV, workload, cooler) {
    var N = this.N, grid = this.grid, next = this.next, T_AMB = this.ambientC;
    var alpha = workload === 'idle' ? 0.12 : (workload === 'gaming' ? 0.58 : 1.0);
    var pDyn = alpha * this.cEff * voltV * voltV * freqGHz;

    var curMax = 35;
    for (var k = 0; k < N * N; k++) if (grid[k] > curMax) curMax = grid[k];

    /* Exponential subthreshold leakage feedback */
    var pLeak = 4.2 * Math.exp(0.032 * Math.max(0, curMax - 30)) * voltV;
    var pTotal = pDyn + pLeak;

    var hCool = cooler === 'aio360' ? 0.088 : (cooler === 'air' ? 0.056 : 0.011);
    var kappa = this.kappa;
    var qPerP = (pTotal / 145) * (workload === 'idle' ? 0.45 : 3.9);
    var qPerE = (pTotal / 145) * (workload === 'render' ? 2.8 : (workload === 'gaming' ? 0.75 : 0.25));

    for (var iter = 0; iter < 3; iter++) {
      for (var y = 0; y < N; y++) {
        for (var x = 0; x < N; x++) {
          var idx = y * N + x;
          var tc = grid[idx];
          var tL = grid[y * N + Math.max(0, x - 1)];
          var tR = grid[y * N + Math.min(N - 1, x + 1)];
          var tU = grid[Math.max(0, y - 1) * N + x];
          var tD = grid[Math.min(N - 1, y + 1) * N + x];
          var lap = (tL + tR + tU + tD - 4 * tc);
          next[idx] = tc + kappa * lap - hCool * (tc - T_AMB);
        }
      }

      var activeP = workload === 'idle' ? 1 : this.pCoreHotspots.length;
      for (var p = 0; p < activeP; p++) {
        var hx = Math.round(this.pCoreHotspots[p][0] * (N - 1));
        var hy = Math.round(this.pCoreHotspots[p][1] * (N - 1));
        for (var dy = -2; dy <= 2; dy++) {
          for (var dx = -2; dx <= 2; dx++) {
            var xx = hx + dx, yy = hy + dy;
            if (xx >= 0 && xx < N && yy >= 0 && yy < N) {
              next[yy * N + xx] += qPerP * Math.exp(-(dx * dx + dy * dy) / 3.2);
            }
          }
        }
      }

      for (var e = 0; e < this.eCoreHotspots.length; e++) {
        var ex = Math.round(this.eCoreHotspots[e][0] * (N - 1));
        var ey = Math.round(this.eCoreHotspots[e][1] * (N - 1));
        for (var edy = -2; edy <= 2; edy++) {
          for (var edx = -2; edx <= 2; edx++) {
            var exx = ex + edx, eyy = ey + edy;
            if (exx >= 0 && exx < N && eyy >= 0 && eyy < N) {
              next[eyy * N + exx] += qPerE * Math.exp(-(edx * edx + edy * edy) / 3.4);
            }
          }
        }
      }

      for (var c2 = 0; c2 < N * N; c2++) {
        grid[c2] = Math.max(T_AMB, Math.min(118, next[c2]));
      }
    }

    var maxT = T_AMB, avgT = 0;
    for (var m = 0; m < N * N; m++) {
      var val = grid[m];
      if (val > maxT) maxT = val;
      avgT += val;
      if (this.imgData) {
        var rgb = ironbowRGB((val - 28) / 76);
        this.imgData.data[m * 4]     = rgb[0];
        this.imgData.data[m * 4 + 1] = rgb[1];
        this.imgData.data[m * 4 + 2] = rgb[2];
        this.imgData.data[m * 4 + 3] = 255;
      }
    }
    if (this.ctx && this.imgData) {
      this.ctx.putImageData(this.imgData, 0, 0);
      if (this.texture) this.texture.needsUpdate = true;
    }

    var throttled = maxT >= this.prochotC;
    var effFreq = throttled ? Math.max(1.8, freqGHz * (1 - Math.min(0.48, (maxT - 99) * 0.045))) : freqGHz;

    return {
      pDyn: pDyn,
      pLeak: pLeak,
      pTotal: pTotal,
      maxT: maxT,
      avgT: avgT / (N * N),
      throttled: throttled,
      effFreq: effFreq
    };
  };

  return {
    ironbowRGB: ironbowRGB,
    HeatPDESolver2D: HeatPDESolver2D
  };
}));
