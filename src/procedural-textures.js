/**
 * Navidix Procedural PBR Textures for Three.js (Zero External Assets)
 * Extracted from Navidix Interactive Science Platform (https://navidixstudio.com/explore/)
 * License: MIT © 2026 Mohammad Navidi — Navidix Studio
 *
 * Works in browser UMD (`window.NavidixProceduralPBR`) and CommonJS/ESM environments.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.NavidixProceduralPBR = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function applyColorSpace(THREE, tex) {
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    else if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  /**
   * Generates a 1024x1024 brushed nickel-titanium heat spreader albedo + bump texture pair.
   * @param {object} THREE - Three.js namespace
   * @param {object} [opts] - Optional custom engraving text ({ brand, model, spec, batch })
   * @returns {{ map: THREE.CanvasTexture, bumpMap: THREE.CanvasTexture }}
   */
  function createBrushedMetalTextures(THREE, opts) {
    opts = opts || {};
    var sz = opts.size || 1024;
    var cCol = document.createElement('canvas');
    var cBmp = document.createElement('canvas');
    cCol.width = cBmp.width = sz;
    cCol.height = cBmp.height = sz;
    var g = cCol.getContext('2d');
    var gb = cBmp.getContext('2d');

    var bg = g.createLinearGradient(0, 0, sz, sz);
    bg.addColorStop(0, '#5A626F');
    bg.addColorStop(0.35, '#727B88');
    bg.addColorStop(0.65, '#4A515D');
    bg.addColorStop(1, '#636C79');
    g.fillStyle = bg;
    g.fillRect(0, 0, sz, sz);

    gb.fillStyle = '#808080';
    gb.fillRect(0, 0, sz, sz);

    /* Anisotropic horizontal micro-scratches */
    for (var i = 0; i < 2400; i++) {
      var y = Math.random() * sz;
      var x = Math.random() * sz;
      var w = 40 + Math.random() * 240;
      var a = 0.02 + Math.random() * 0.055;
      var bright = Math.random() > 0.5;
      g.fillStyle = bright ? 'rgba(255,255,255,' + a + ')' : 'rgba(0,0,0,' + a + ')';
      g.fillRect(x, y, w, 1.1);
      gb.fillStyle = bright ? 'rgba(220,220,220,0.18)' : 'rgba(40,40,40,0.18)';
      gb.fillRect(x, y, w, 1.1);
    }

    /* Machined perimeter bevel */
    g.strokeStyle = 'rgba(20,24,32,0.45)';
    g.lineWidth = 10;
    g.strokeRect(36, 36, sz - 72, sz - 72);
    g.strokeStyle = 'rgba(255,255,255,0.18)';
    g.lineWidth = 2;
    g.strokeRect(44, 44, sz - 88, sz - 88);

    /* Optional laser-etched semiconductor markings */
    g.textAlign = 'center';
    g.fillStyle = 'rgba(18, 22, 29, 0.72)';
    g.font = '600 28px Inter, system-ui, sans-serif';
    g.fillText(opts.brand || 'NAVIDIX SILICON ARCHITECTURE', sz * 0.5, sz * 0.283);

    g.fillStyle = 'rgba(12, 16, 22, 0.88)';
    g.font = '800 84px Sora, Inter, system-ui, sans-serif';
    g.fillText(opts.model || 'ULTRA 9', sz * 0.5, sz * 0.405);

    g.fillStyle = 'rgba(18, 22, 29, 0.76)';
    g.font = '600 32px ui-monospace, Menlo, monospace';
    g.fillText(opts.spec || '3nm GAA  ·  24-CORE  ·  FOVEROS 3D', sz * 0.5, sz * 0.483);

    /* Pin-1 gold alignment triangle */
    g.fillStyle = '#D8A458';
    g.beginPath();
    g.moveTo(82, sz - 82);
    g.lineTo(132, sz - 82);
    g.lineTo(82, sz - 132);
    g.closePath();
    g.fill();

    var colTex = applyColorSpace(THREE, new THREE.CanvasTexture(cCol));
    var bmpTex = new THREE.CanvasTexture(cBmp);
    colTex.anisotropy = 8;
    return { map: colTex, bumpMap: bmpTex };
  }

  /**
   * Generates a multi-layer emerald-obsidian PCB package substrate with copper differential traces & gold pads.
   * @param {object} THREE - Three.js namespace
   * @returns {THREE.CanvasTexture}
   */
  function createPCBSubstrateTexture(THREE) {
    var sz = 1024;
    var c = document.createElement('canvas');
    c.width = c.height = sz;
    var g = c.getContext('2d');

    g.fillStyle = '#091512';
    g.fillRect(0, 0, sz, sz);

    /* Micro fiberglass weave */
    g.strokeStyle = 'rgba(30, 74, 58, 0.14)';
    g.lineWidth = 1;
    for (var k = 0; k < sz; k += 8) {
      g.beginPath(); g.moveTo(k, 0); g.lineTo(k, sz); g.stroke();
      g.beginPath(); g.moveTo(0, k); g.lineTo(sz, k); g.stroke();
    }

    /* High-speed copper differential routing traces */
    var cx = sz * 0.5, cy = sz * 0.5;
    g.strokeStyle = 'rgba(204, 148, 72, 0.34)';
    g.lineWidth = 1.6;
    for (var t = 0; t < 42; t++) {
      var off = (t - 21) * 14;
      g.beginPath();
      g.moveTo(48, cy + off);
      g.lineTo(200, cy + off);
      g.lineTo(250, cy + off * 0.65);
      g.lineTo(sz - 250, cy + off * 0.65);
      g.lineTo(sz - 200, cy + off);
      g.lineTo(sz - 48, cy + off);
      g.stroke();

      g.beginPath();
      g.moveTo(cx + off, 48);
      g.lineTo(cx + off, 190);
      g.lineTo(cx + off * 0.65, 240);
      g.lineTo(cx + off * 0.65, sz - 240);
      g.lineTo(cx + off, sz - 190);
      g.lineTo(cx + off, sz - 48);
      g.stroke();
    }

    /* Interposer mounting bay */
    g.fillStyle = '#070B10';
    g.fillRect(190, 210, sz - 380, sz - 420);
    g.strokeStyle = 'rgba(216, 164, 88, 0.55)';
    g.lineWidth = 3;
    g.strokeRect(190, 210, sz - 380, sz - 420);

    /* Gold perimeter test pads */
    g.fillStyle = '#D4A052';
    for (var p = 72; p < sz - 60; p += 26) {
      g.fillRect(p, 26, 10, 10);
      g.fillRect(p, sz - 36, 10, 10);
      g.fillRect(26, p, 10, 10);
      g.fillRect(sz - 36, p, 10, 10);
    }

    var tex = applyColorSpace(THREE, new THREE.CanvasTexture(c));
    tex.anisotropy = 8;
    return tex;
  }

  /**
   * Generates a photolithography silicon die-shot albedo + bump map pair for chiplet tiles.
   * @param {object} THREE - Three.js namespace
   * @param {'compute'|'gpu'|'soc'|'io'} [kind='compute'] - Tile architecture layout
   * @returns {{ map: THREE.CanvasTexture, bumpMap: THREE.CanvasTexture }}
   */
  function createSiliconDieTexture(THREE, kind) {
    kind = kind || 'compute';
    var sz = 512;
    var c = document.createElement('canvas');
    var b = document.createElement('canvas');
    c.width = b.width = sz;
    c.height = b.height = sz;
    var g = c.getContext('2d');
    var gb = b.getContext('2d');

    var baseGrad = g.createLinearGradient(0, 0, sz, sz);
    if (kind === 'compute') {
      baseGrad.addColorStop(0, '#0C1424'); baseGrad.addColorStop(0.5, '#131D33'); baseGrad.addColorStop(1, '#09101C');
    } else if (kind === 'gpu') {
      baseGrad.addColorStop(0, '#0D1722'); baseGrad.addColorStop(0.5, '#152534'); baseGrad.addColorStop(1, '#0A121B');
    } else if (kind === 'soc') {
      baseGrad.addColorStop(0, '#141220'); baseGrad.addColorStop(0.5, '#1E1A30'); baseGrad.addColorStop(1, '#0D0C17');
    } else {
      baseGrad.addColorStop(0, '#12151C'); baseGrad.addColorStop(1, '#0A0D12');
    }
    g.fillStyle = baseGrad;
    g.fillRect(0, 0, sz, sz);
    gb.fillStyle = '#404040';
    gb.fillRect(0, 0, sz, sz);

    function drawSRAMBlock(x, y, w, h, tint) {
      g.fillStyle = tint || 'rgba(198, 146, 74, 0.24)';
      g.fillRect(x, y, w, h);
      gb.fillStyle = '#B8B8B8';
      gb.fillRect(x, y, w, h);
      g.fillStyle = 'rgba(240, 198, 120, 0.28)';
      for (var sx = x + 3; sx < x + w - 3; sx += 5) {
        g.fillRect(sx, y + 3, 2, h - 6);
        gb.fillStyle = '#E5E5E5';
        gb.fillRect(sx, y + 3, 2, h - 6);
      }
      g.strokeStyle = 'rgba(103, 232, 249, 0.32)';
      g.lineWidth = 1;
      g.strokeRect(x, y, w, h);
    }

    function drawLogicSea(x, y, w, h, seed) {
      g.fillStyle = 'rgba(26, 40, 66, 0.72)';
      g.fillRect(x, y, w, h);
      for (var ly = y + 2; ly < y + h - 3; ly += 4) {
        for (var lx = x + 2; lx < x + w - 5; lx += 7) {
          var v = Math.sin(lx * 0.37 + ly * 0.71 + seed) * 0.5 + 0.5;
          if (v > 0.38) {
            g.fillStyle = v > 0.76 ? 'rgba(216,164,88,0.45)' : 'rgba(103,232,249,0.22)';
            g.fillRect(lx, ly, 4.5, 2.2);
            gb.fillStyle = v > 0.76 ? '#D0D0D0' : '#888888';
            gb.fillRect(lx, ly, 4.5, 2.2);
          }
        }
      }
      g.strokeStyle = 'rgba(216, 164, 88, 0.36)';
      g.lineWidth = 1.2;
      g.strokeRect(x, y, w, h);
    }

    if (kind === 'compute') {
      var pad = 16, colW = 168, coreH = 82;
      for (var r = 0; r < 4; r++) {
        var cy = pad + r * (coreH + 10);
        drawLogicSea(pad, cy, colW * 0.62, coreH, r + 1);
        drawSRAMBlock(pad + colW * 0.64, cy, colW * 0.36, coreH * 0.48, 'rgba(216,164,88,0.28)');
        drawSRAMBlock(pad + colW * 0.64, cy + coreH * 0.52, colW * 0.36, coreH * 0.48, 'rgba(103,232,249,0.22)');
        var rx = sz - pad - colW;
        drawSRAMBlock(rx, cy, colW * 0.36, coreH * 0.48, 'rgba(216,164,88,0.28)');
        drawSRAMBlock(rx, cy + coreH * 0.52, colW * 0.36, coreH * 0.48, 'rgba(103,232,249,0.22)');
        drawLogicSea(rx + colW * 0.38, cy, colW * 0.62, coreH, r + 11);
      }
      var midX = pad + colW + 14;
      var midW = sz - (midX * 2);
      for (var s = 0; s < 6; s++) drawSRAMBlock(midX, pad + s * 60, midW, 52, 'rgba(205, 130, 62, 0.32)');
      var ey = sz - 116;
      for (var q = 0; q < 4; q++) {
        var qx = pad + q * 122;
        drawLogicSea(qx, ey, 112, 62, q + 30);
        drawSRAMBlock(qx, ey + 66, 112, 32, 'rgba(52, 211, 153, 0.24)');
      }
    } else if (kind === 'gpu') {
      for (var gy = 0; gy < 2; gy++) {
        for (var gx = 0; gx < 2; gx++) {
          var x0 = 18 + gx * 244, y0 = 18 + gy * 244;
          drawLogicSea(x0, y0, 232, 160, gx * 5 + gy);
          drawSRAMBlock(x0, y0 + 168, 232, 64, 'rgba(103, 232, 249, 0.28)');
        }
      }
    } else if (kind === 'soc') {
      drawSRAMBlock(18, 18, 224, 224, 'rgba(167, 139, 250, 0.26)');
      drawLogicSea(256, 18, 238, 224, 42);
      drawLogicSea(18, 258, 476, 130, 55);
      for (var ph = 0; ph < 8; ph++) drawSRAMBlock(18 + ph * 60, 402, 52, 92, 'rgba(216, 164, 88, 0.32)');
    } else {
      for (var ln = 0; ln < 6; ln++) drawSRAMBlock(18, 18 + ln * 80, 476, 68, 'rgba(148, 163, 184, 0.24)');
    }

    /* M14 copper global power distribution mesh */
    g.strokeStyle = 'rgba(216, 164, 88, 0.14)';
    g.lineWidth = 1;
    for (var m = 0; m < sz; m += 32) {
      g.beginPath(); g.moveTo(m, 0); g.lineTo(m, sz); g.stroke();
      g.beginPath(); g.moveTo(0, m); g.lineTo(sz, m); g.stroke();
    }
    g.strokeStyle = 'rgba(216, 164, 88, 0.65)';
    g.lineWidth = 4;
    g.strokeRect(2, 2, sz - 4, sz - 4);

    var mapTex = applyColorSpace(THREE, new THREE.CanvasTexture(c));
    var bmpTex = new THREE.CanvasTexture(b);
    mapTex.anisotropy = 8;
    return { map: mapTex, bumpMap: bmpTex };
  }

  /**
   * Generates a dark cleanroom reticle wafer grid texture.
   * @param {object} THREE - Three.js namespace
   * @returns {THREE.CanvasTexture}
   */
  function createWaferGridTexture(THREE) {
    var sz = 512;
    var c = document.createElement('canvas');
    c.width = c.height = sz;
    var g = c.getContext('2d');
    g.fillStyle = '#060A11';
    g.fillRect(0, 0, sz, sz);
    g.strokeStyle = 'rgba(103, 232, 249, 0.08)';
    g.lineWidth = 1;
    for (var i = 0; i < sz; i += 16) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, sz); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(sz, i); g.stroke();
    }
    g.strokeStyle = 'rgba(216, 164, 88, 0.22)';
    g.lineWidth = 2;
    g.strokeRect(4, 4, sz - 8, sz - 8);
    var tex = applyColorSpace(THREE, new THREE.CanvasTexture(c));
    tex.anisotropy = 8;
    return tex;
  }

  /**
   * Synthesizes a zero-HDRI grazing darkroom studio PMREM environment texture for metallic PBR surfaces.
   * @param {object} THREE - Three.js namespace
   * @param {THREE.WebGLRenderer} renderer
   * @returns {THREE.Texture|null}
   */
  function createStudioEnvMap(THREE, renderer) {
    if (!THREE.PMREMGenerator) return null;
    try {
      var pmrem = new THREE.PMREMGenerator(renderer);
      pmrem.compileEquirectangularShader();
      var envScene = new THREE.Scene();
      envScene.background = new THREE.Color(0x04060A);

      var panels = [
        { size: [14, 2.2], color: 0xB8CEE8, pos: [0, 11, -5] },
        { size: [10, 4.5], color: 0xD99E58, pos: [13, 4.5, 9] },
        { size: [12, 4.0], color: 0x4EC5E8, pos: [-13, 4, -8] }
      ];
      panels.forEach(function (p) {
        var m = new THREE.Mesh(
          new THREE.PlaneGeometry(p.size[0], p.size[1]),
          new THREE.MeshBasicMaterial({ color: p.color, side: THREE.DoubleSide })
        );
        m.position.set(p.pos[0], p.pos[1], p.pos[2]);
        m.lookAt(0, 0, 0);
        envScene.add(m);
      });

      var rt = pmrem.fromScene(envScene, 0.04);
      pmrem.dispose();
      return rt.texture;
    } catch (_) {
      return null;
    }
  }

  return {
    createBrushedMetalTextures: createBrushedMetalTextures,
    createPCBSubstrateTexture: createPCBSubstrateTexture,
    createSiliconDieTexture: createSiliconDieTexture,
    createWaferGridTexture: createWaferGridTexture,
    createStudioEnvMap: createStudioEnvMap
  };
}));
