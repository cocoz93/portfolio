/* AI 탭 「개요」(12-25) — 여는 장면(누르면 건너뜀) → 12초 한 바퀴. 배치는 computeLayout / stackLayout(본문 폭 1000 미만), 숫자는 INSIGHT_REAL · LIMIT_COUNT */
(() => {
  'use strict';

  // ── 파이프라인 넷 ──
  const PIPELINES = [
    { id: 0, idx: '01', name: '서버 성능 최적화', speed: 0.37, offset: 0.12 },
    { id: 1, idx: '02', name: '콘텐츠 구현 및 검증', speed: 0.31, offset: 0.56 },
    { id: 2, idx: '03', name: '캐릭터·장비 제작', speed: 0.34, offset: 0.28 },
    { id: 3, idx: '04', name: '맵·배경 제작', speed: 0.28, offset: 0.78 }
  ];

  const INSIGHT_COUNT = 79;   // 원 둘레 눈금 수(모양)
  const INSIGHT_REAL = 196;   // 인사이트집 항목 수(2026-12-25)
  const LIMIT_COUNT = 21;

  // Seamless 12-second loop choreography
  const LOOP_SEC = 12.0;
  const SWEEP_START = 4.2;   // new model sweep
  const SWEEP_END = 8.8;

  // Staggered insight transfers: ALWAYS at least one IN and one OUT visible at every moment!
  const TRANSFERS = [
    { from: 0, to: 1,  start: 0.2,  durIn: 1.5,  durOrbit: 0.5,  durOut: 1.55, featured: true  },
    { from: 2, to: 3,  start: 2.8,  durIn: 1.45, durOrbit: 0.48, durOut: 1.55, featured: true  },
    { from: 1, to: 2,  start: 9.0,  durIn: 1.45, durOrbit: 0.5,  durOut: 1.55, featured: true  },
    { from: 2, to: 0, start: 10.6, durIn: 1.4,  durOrbit: 0.45, durOut: 1.5,  featured: false }, // wraps right through t=0..2 as active OUT!
    { from: 3, to: 1, start: 6.75,  durIn: 1.4,  durOrbit: 0.48, durOut: 1.5,  featured: false },
    { from: 0, to: 3, start: 7.4,  durIn: 1.4,  durOrbit: 0.46, durOut: 1.45, featured: false },
    { from: 2, to: 0,  start: 4.1,  durIn: 1.38, durOrbit: 0.46, durOut: 1.48, featured: false },
    { from: 3, to: 1, start: 1.5,  durIn: 1.4,  durOrbit: 0.45, durOut: 1.45, featured: false },
    { from: 1, to: 2, start: 7.9,  durIn: 1.38, durOrbit: 0.45, durOut: 1.5,  featured: false }
  ];

  // Blocked items traveling separately along bottom orthogonal crimson rail -> 한계 vault
  const LIMIT_DROPS = [
    { from: 2, row: 1, start: 0.8, dur: 2.9 },
    { from: 3, row: 0, start: 4.9, dur: 2.8 },
    { from: 2, row: 3, start: 9.2, dur: 2.7 }
  ];

  // ── DOM References ──
  const canvas = document.getElementById('cx-scene');
  const ctx = canvas.getContext('2d', { alpha: true });
  const topbar = document.getElementById('topbar');
  const bottombar = document.getElementById('bottombar');
  const pipeHead = document.getElementById('pipe-head');
  const pipesLayer = document.getElementById('pipes-layer');
  const coreNum = document.querySelector('.cx .core-num');
  const tagIn = document.getElementById('tag-in');
  const tagOut = document.getElementById('tag-out');
  const limitRailTag = document.getElementById('limit-rail-tag');
  const coreCenter = document.getElementById('core-center');
  const probeTag = document.getElementById('probe-tag');
  const sweepTag = document.getElementById('sweep-tag');
  const limitVault = document.getElementById('limit-vault');
  const limEls = [...limitVault.querySelectorAll('.lim')];
  const sweepPill = document.getElementById('sweep-pill');
  const cycleHead = document.getElementById('cycle-head');
  const cyLblFlow = document.getElementById('cy-lbl-flow');
  const cyLblSweep = document.getElementById('cy-lbl-sweep');

  // Create pipeline DOM rows
  const pipeEls = PIPELINES.map(p => {
    const el = document.createElement('div');
    el.className = 'pipe-lane';
    el.dataset.id = String(p.id);
    el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', p.name + ' 자세히 보기');
    el.innerHTML = ['<svg class="th" viewBox="0 0 48 48"><path d="M7 34c7 0 8-3 12-9s7-13 22-14" fill="none" stroke="#6cc7ff" stroke-width="2.6" stroke-linecap="round"/><path d="M7 41h34" stroke="#33486a" stroke-width="1.6"/><circle cx="41" cy="11" r="3" fill="#c9ecff"/></svg>', ...[1, 2, 3].map(k => `<img class="th" loading="lazy" src="media/ai-overview/l${k}.webp" alt="">`)][p.id] + `<span class="pipe-idx">${p.idx}</span><span class="pipe-name">${p.name}</span><span class="pipe-state"></span>`;
    pipesLayer.appendChild(el);
    return { el, state: el.querySelector('.pipe-state') };
  });

  // Subtle hover highlight (zero clutter when idle)
  let hoverPipe = -1;
  pipeEls.forEach((o, i) => {
    o.el.addEventListener('click', () => { location.hash = ['ai', 'ai-content', 'ai-item', 'ai-map'][i]; });
    o.el.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); o.el.click(); } });
    o.el.addEventListener('mouseenter', () => { hoverPipe = i; });
    o.el.addEventListener('mouseleave', () => { hoverPipe = -1; });
  });

  // ── Shared Single Source of Truth Layout ──
  let L = null;
  let DPR = 1;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function conduits(cx, cy, R, socketX, lanes) {
    const port = ang => ({ x: cx + Math.cos(ang) * R, y: cy + Math.sin(ang) * R, ang });
    const inPorts = [0, 1, 2, 3].map(i => port(Math.PI * 1.15 + (i / 3) * (Math.PI * 0.27)));
    const outPorts = [0, 1, 2, 3].map(i => port(Math.PI * 0.85 - (i / 3) * (Math.PI * 0.27)));
    const inCurves = lanes.map((ln, i) => {
      const p0 = { x: socketX, y: ln.y - 5 }, p3 = inPorts[3 - i];
      const dx = p3.x - p0.x, lift = (3 - i) * 18.67 + 54;
      return { p0, p1: { x: p0.x + dx * 0.42, y: p0.y - lift * 0.62 }, p2: { x: p3.x - dx * 0.34, y: p3.y - lift * 0.34 }, p3 };
    });
    const outCurves = lanes.map((ln, i) => {
      const p0 = outPorts[3 - i], p3 = { x: socketX, y: ln.y + 5 };
      const dx = p0.x - p3.x, drop = i * 18.67 + 54;
      return { p0, p1: { x: p0.x - dx * 0.34, y: p0.y + drop * 0.34 }, p2: { x: p3.x + dx * 0.42, y: p3.y + drop * 0.62 }, p3 };
    });
    return { inPorts, outPorts, inCurves, outCurves };
  }

  // 숫자만 변한다: 하나 담길 때 +1, 새 모델 빛이 원을 지나갈 때 줄어든다. 가장 클 때가 실제 값
  const SHRINK_SEC = 1.3, SHRINK_END = 7.1;
  const ARRIVE = TRANSFERS.map(tr => wrapLoop(tr.start + tr.durIn - SHRINK_END, LOOP_SEC));
  function coreCount(phaseT) {
    const q = wrapLoop(phaseT - SHRINK_END, LOOP_SEC);
    const down = easeInOutCubic(clamp01((q - (LOOP_SEC - SHRINK_SEC)) / SHRINK_SEC));
    return INSIGHT_REAL - ARRIVE.length + Math.round(ARRIVE.filter(a => q >= a).length * (1 - down));
  }

  function stackLayout(W) {
    const bw = Math.min(W, 560), ox = Math.round((W - bw) / 2), pipeX = ox, pipeW = bw - 60, pipeRight = pipeX + pipeW, dropX = pipeRight + 10, socketX = pipeRight + 28;
    const step = 60, limStep = 70, cx = pipeX + Math.round(pipeW / 2), R = Math.round(Math.min(150, pipeW * 0.4)), out = Math.round(R * 1.11);
    const lanes = PIPELINES.map((_, i) => ({ y: (W < 600 ? 64 : 84) + i * step, h: 44 })), cy = lanes[3].y + 78 + out, railY = cy + out + 36;
    const vaultX = ox + 20, vaultW = bw - 20, vaultY = railY + 52, vaultH = 68 + limStep * 3, footerTop = vaultY + 54 + limStep * 3 + 46, H = footerTop + (W < 470 ? 112 : 88);
    const port = a => ({ x: cx + Math.cos(a * Math.PI) * R, y: cy + Math.sin(a * Math.PI) * R, ang: a * Math.PI }), off = (p, k) => ({ x: p.x + Math.cos(p.ang) * k, y: p.y + Math.sin(p.ang) * k });
    const inPorts = [0, 1, 2, 3].map(j => port(-0.62 + j * 0.073)), outPorts = [0, 1, 2, 3].map(j => port(-0.3 + j * 0.073));
    const side = i => socketX + 12 + (3 - i) * 6;
    const inCurves = lanes.map((ln, i) => { const p0 = { x: socketX, y: ln.y - 5 }, p3 = inPorts[3 - i]; return { p0, p1: { x: side(i), y: ln.y + (p3.y - ln.y) * 0.55 }, p2: off(p3, 48), p3 }; });
    const outCurves = lanes.map((ln, i) => { const p0 = outPorts[3 - i], p3 = { x: socketX, y: ln.y + 5 }; return { p0, p1: off(p0, 44), p2: { x: side(i), y: ln.y + (p0.y - ln.y) * 0.5 }, p3 }; });
    return { st: true, W, H, padX: 0, headerTop: footerTop + (W < 470 ? 74 : 50), headerH: 34, footerTop, footerH: 68, stageTop: 0, stageBottom: footerTop - 8, stageH: footerTop - 8, usableW: W, railY, pipeX, pipeW, pipeRight, dropX, socketX, cx, cy, R, vaultX, vaultY, vaultW, vaultH, limStep, limX: vaultX - 16, divX: cx, gapLeft: cx, gapRight: cx, laneStep: step, laneH: 44, lanes, RR: 21, TH: 48, inPorts, outPorts, inCurves, outCurves };
  }

  function computeLayout(W, H) {
    if (W < 1000) return stackLayout(W);
    const padX = 0;
    const headerTop = -54, headerH = 34;
    const footerH = 40;
    const footerTop = H - footerH;
    const stageTop = 8;
    const stageBottom = footerTop - 8;
    const stageH = stageBottom - stageTop;
    const usableW = W - padX * 2;

    // Crimson collector rail runs safely under everything
    const railY = stageBottom - Math.max(22, Math.round(stageH * 0.052));

    // Left pipeline column
    const pipeX = padX;
    const pipeW = Math.round(Math.max(240, Math.min(290, usableW * 0.19)));
    const pipeRight = pipeX + pipeW;
    const dropX = pipeRight + 10;       // clean vertical crimson collector spine
    const socketX = pipeRight + 28;     // amber IN/OUT junction socket

    // 한계: 글자 한 줄 + 블록만
    const vaultW = pipeW;
    const vaultX = W - padX - vaultW;
    const limStep = Math.round(Math.max(76, Math.min(104, stageH * 0.13)));
    const vaultH = 68 + limStep * 3;

    // 인사이트: 크기는 늘 같다
    const cx = Math.round(W / 2);
    const R = Math.round(Math.max(130, Math.min(240, Math.min(stageH * 0.292, usableW * 0.141))));
    const cy = Math.round((stageTop + railY) / 2) + 6;
    const vaultY = Math.round(cy - limStep * 1.5) - 54;

    // Divider glass wall between 인사이트 and 한계
    const gapLeft = cx + R;
    const gapRight = vaultX;
    const divX = Math.round(gapRight - (gapRight - gapLeft) * 0.28);

    // 5 parallel pipeline lanes centered around core cy
    const laneStep = Math.round(Math.max(76, Math.min(104, stageH * 0.13)));
    const laneH = 44;
    const lane0Y = Math.round(cy - laneStep * 1.5);
    const lanes = PIPELINES.map((_, i) => ({
      y: lane0Y + i * laneStep,
      h: laneH
    }));
    return {
      W, H, padX, headerTop, headerH, footerTop, footerH,
      stageTop, stageBottom, stageH, usableW, railY,
      pipeX, pipeW, pipeRight, dropX, socketX,
      cx, cy, R,
      vaultX, vaultY, vaultW, vaultH, limStep, limX: vaultX - 16,
      divX, gapLeft, gapRight,
      laneStep, laneH, lanes, RR: Math.round(Math.max(21, Math.min(28, usableW * 0.0185))), TH: Math.round(Math.max(48, Math.min(62, usableW * 0.041))),
      ...conduits(cx, cy, R, socketX, lanes)
    };
  }

  function applyDOMLayout() {
    const wrap = document.getElementById('stage-wrap');
    const W = wrap.parentElement.clientWidth;
    if (!W) { L = null; return; }
    const H0 = Math.max(520, Math.min(860, window.innerHeight - (wrap.getBoundingClientRect().top + scrollY) - 18));
    wrap.closest('.cx').style.setProperty('--rr', Math.round(Math.max(21, Math.min(28, W * 0.0185))) + 'px');
    wrap.closest('.cx').style.setProperty('--th', Math.round(Math.max(48, Math.min(62, W * 0.041))) + 'px');
    L = computeLayout(W, H0); const H = L.H;
    wrap.style.height = H + 'px'; wrap.closest('.cx').classList.toggle('st', !!L.st);
    limitRailTag.textContent = L.st ? '← 막힌 것만 따로 보냄' : '막힌 것만 따로 보냄 →';
    DPR = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';

    // Topbar
    topbar.style.left = L.padX + 'px';
    topbar.style.right = L.padX + 'px';
    topbar.style.top = L.headerTop + 'px';
    topbar.style.height = L.headerH + 'px';

    // Bottom bar
    bottombar.style.left = L.padX + 'px';
    bottombar.style.right = L.padX + 'px';
    bottombar.style.top = L.footerTop + 'px';
    bottombar.style.height = L.footerH + 'px';

    // Pipeline header
    pipeHead.style.left = L.pipeX + 'px';
    pipeHead.style.width = L.pipeW + 'px';
    pipeHead.style.top = (L.lanes[0].y - (L.st ? 44 : 54)) + 'px';

    // Active pipelines
    pipeEls.forEach((o, i) => {
      o.el.style.left = L.pipeX + 'px';
      o.el.style.width = (L.pipeW - 4) + 'px';
      o.el.style.top = (L.lanes[i].y - 16) + 'px';
      o.el.style.height = (L.laneH * 0.72) + 'px';
    });

    // Directional conduit tags positioned outside the elevated/lowered Bezier peaks
    const midX = (L.socketX + (L.cx - L.R)) * 0.5;
    const topArcPeakY = Math.min(L.lanes[0].y - 80, L.cy - L.R - 18);
    tagIn.style.left = (midX - 6) + 'px';
    tagIn.style.top = Math.max(L.stageTop + 34, topArcPeakY) + 'px';

    const botArcLowY = Math.max(L.lanes[3].y + 52, L.cy + L.R + 18);
    tagOut.style.left = (midX + 6) + 'px';
    tagOut.style.top = Math.min(L.railY - 42, botArcLowY) + 'px';

    // Bottom crimson rail tag
    limitRailTag.style.left = Math.round(L.st ? L.limX + (L.dropX - L.limX) * 0.42 : L.cx + (L.vaultX - L.cx) * 0.34) + 'px';
    limitRailTag.style.top = L.railY + 'px';

    // Center Hero
    coreCenter.style.left = L.cx + 'px';
    coreCenter.style.top = (L.cy + 2) + 'px';
    coreCenter.style.transform = 'translate(-50%, -50%) scale(0.9)';

    // Right Vault
    limitVault.style.left = L.vaultX + 'px';
    limitVault.style.top = L.vaultY + 'px';
    limitVault.style.width = L.vaultW + 'px';
    limitVault.style.height = L.vaultH + 'px';
    limitVault.style.setProperty('--lim', L.limStep + 'px');
    limEls.forEach((e, i) => { e.style.top = (L.st ? 54 + L.limStep * i : L.lanes[i].y - L.vaultY) + 'px'; });

    wrap.closest('.cx').classList.add('laid');
    // Probe tag
    probeTag.style.left = Math.round((L.gapLeft + L.gapRight) * 0.5) + 'px';
    probeTag.style.top = Math.round(L.cy - 26) + 'px';

  }

  // ── Math & Bezier Helpers ──
  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

  function cubicPt(c, t) {
    const u = 1 - t;
    const tt = t * t, uu = u * u;
    const uuu = uu * u, ttt = tt * t;
    return {
      x: uuu * c.p0.x + 3 * uu * t * c.p1.x + 3 * u * tt * c.p2.x + ttt * c.p3.x,
      y: uuu * c.p0.y + 3 * uu * t * c.p1.y + 3 * u * tt * c.p2.y + ttt * c.p3.y
    };
  }

  function wrapLoop(val, period) {
    let m = val % period;
    if (m < 0) m += period;
    return m;
  }

  function drawRoundedOrthoPath(pts, radius) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) {
      const p0 = pts[i - 1], p1 = pts[i], p2 = pts[i + 1];
      ctx.arcTo(p1.x, p1.y, p2.x, p2.y, radius);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
  }

  function samplePolyline(pts, u) {
    let total = 0;
    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      segs.push(len);
      total += len;
    }
    let dist = clamp01(u) * total;
    for (let i = 0; i < segs.length; i++) {
      if (dist <= segs[i] || i === segs.length - 1) {
        const f = segs[i] > 0 ? dist / segs[i] : 0;
        return {
          x: pts[i].x + (pts[i + 1].x - pts[i].x) * f,
          y: pts[i].y + (pts[i + 1].y - pts[i].y) * f
        };
      }
      dist -= segs[i];
    }
    return pts[pts.length - 1];
  }

  // ── Persistent Visual Pulses ──
  const tickFlash = new Float32Array(INSIGHT_COUNT);
  const ripples = []; // { x, y, r, maxR, alpha, color }

  function spawnRipple(x, y, maxR, color, alpha = 0.7) {
    if (ripples.length > 48) ripples.shift();
    ripples.push({ x, y, r: 4, maxR, alpha, color });
  }

  // ── Draw Helpers ──
  function drawBackgroundGrid(sweepX, sweepActive) {
    const step = 32;
    ctx.fillStyle = 'rgba(243, 239, 230, 0.042)';
    for (let y = L.stageTop - 8; y < L.stageBottom + 8; y += step) {
      for (let x = L.padX - 16; x < L.W - L.padX + 16; x += step) {
        let boosted = false;
        if (sweepActive) {
          const d = Math.abs((L.st ? y : x) - sweepX);
          if (d < 85) {
            const a = (1 - d / 85) * 0.24 + 0.042;
            ctx.fillStyle = `rgba(120, 224, 236, ${a.toFixed(3)})`;
            ctx.fillRect(x - 1, y - 1, 2.2, 2.2);
            ctx.fillStyle = 'rgba(243, 239, 230, 0.042)';
            boosted = true;
          }
        }
      }
    }

  }

  function drawDividerWall(probeAlpha, sweepX, sweepActive) {
    const x = L.divX;
    const y0 = L.vaultY - 12;
    const y1 = L.vaultY + L.vaultH + 14;

    ctx.save();
    ctx.setLineDash([5, 7]);
    ctx.strokeStyle = probeAlpha > 0.05
      ? `rgba(103, 216, 230, ${(0.24 + probeAlpha * 0.45).toFixed(3)})`
      : 'rgba(222, 90, 78, 0.24)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(x, y0);
    ctx.lineTo(x, y1);
    ctx.stroke();
    ctx.setLineDash([]);

    // Small seal ticks top and bottom
    ctx.fillStyle = probeAlpha > 0.05 ? 'rgba(103, 216, 230, 0.65)' : 'rgba(222, 90, 78, 0.45)';
    ctx.fillRect(x - 4, y0 - 1, 8, 2);
    ctx.fillRect(x - 4, y1 - 1, 8, 2);

    // Subtle gleam when sweep passes divider
    if (sweepActive && Math.abs(sweepX - x) < 40) {
      const a = (1 - Math.abs(sweepX - x) / 40) * 0.65;
      ctx.strokeStyle = `rgba(140, 240, 250, ${a.toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y0);
      ctx.lineTo(x, y1);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawPipelines(t, sweepX, sweepActive, pipeStates) {
    const topJoinY = L.lanes[0].y;
    const botJoinY = L.railY;
    const vaultEntryX = L.limX;
    const vaultEntryY = limY(L.st ? 3 : 0);

    // 1. Recessed orthogonal crimson collector rail (piping blocked items around 인사이트!)
    const spinePts = [
      { x: L.dropX, y: topJoinY },
      { x: L.dropX, y: botJoinY },
      { x: vaultEntryX, y: botJoinY },
      { x: vaultEntryX, y: vaultEntryY }
    ];
    ctx.save();
    drawRoundedOrthoPath(spinePts, 16);
    ctx.strokeStyle = 'rgba(222, 90, 78, 0.24)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // subtle moving faint crimson chevron ticks along bottom rail
    ctx.setLineDash([4, 24]);
    ctx.lineDashOffset = -(t * 32);
    drawRoundedOrthoPath(spinePts, 16);
    ctx.strokeStyle = 'rgba(222, 90, 78, 0.42)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.setLineDash([]);

    // 2. Each active horizontal pipeline lane
    PIPELINES.forEach((p, i) => {
      ctx.globalAlpha = IN.L[i];
      const ln = L.lanes[i];
      const st = pipeStates[i];
      const isHovered = hoverPipe === i;
      const dimFactor = hoverPipe !== -1 && !isHovered ? 0.32 : 1;

      const barY = ln.y + 8;
      // Bridge lane seamlessly across crimson spine (clean dark halo gap)
      ctx.strokeStyle = '#0d1220';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(L.dropX - 4, ln.y);
      ctx.lineTo(L.dropX + 4, ln.y);
      ctx.stroke();

      // Tiny horizontal extension from lane right to amber socket
      ctx.strokeStyle = st.mode === 'check'
        ? `rgba(103, 216, 230, ${(0.72 * dimFactor).toFixed(3)})`
        : (st.mode === 'put' || st.mode === 'get' || isHovered
            ? `rgba(245, 168, 46, ${(0.72 * dimFactor).toFixed(3)})`
            : `rgba(243, 239, 230, ${(0.22 * dimFactor).toFixed(3)})`);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(L.pipeRight, barY);
      ctx.quadraticCurveTo(L.pipeRight + 10, barY, L.socketX, ln.y);
      ctx.stroke();

      // Tiny crimson drop tap
      ctx.fillStyle = st.mode === 'limit' ? '#ff8073' : 'rgba(222, 90, 78, 0.55)';
      ctx.beginPath();
      ctx.arc(L.dropX, barY, st.mode === 'limit' ? 3.4 : 2.3, 0, Math.PI * 2);
      ctx.fill();

      const prog = wrapLoop(t * p.speed * (st.mode === 'check' ? 1.55 : 1) + p.offset, 1), col = st.mode === 'check' ? '120, 232, 244' : (st.mode === 'put' || st.mode === 'get' ? '255, 206, 108' : '108, 199, 255');
      const lx = L.pipeX + L.TH + 14, w = L.pipeRight - lx, hx = lx + prog * w, tl = Math.max(lx, hx - 70);
      ctx.strokeStyle = `rgba(243, 239, 230, ${0.13 * dimFactor})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(lx, barY); ctx.lineTo(L.pipeRight, barY); ctx.stroke();
      const g = ctx.createLinearGradient(tl, 0, hx + 0.01, 0); g.addColorStop(0, `rgba(${col}, 0)`); g.addColorStop(1, `rgba(${col}, ${0.95 * dimFactor})`);
      ctx.strokeStyle = g; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tl, barY); ctx.lineTo(hx, barY); ctx.stroke();

      // Sweep flash across the lane
      if (sweepActive && !L.st && sweepX >= L.pipeX - 10 && sweepX <= L.pipeRight + 40) {
        const sx = Math.min(L.pipeRight, Math.max(L.pipeX, sweepX));
        const sg = ctx.createRadialGradient(sx, barY, 2, sx, barY, 44);
        sg.addColorStop(0, 'rgba(103, 216, 230, 0.48)');
        sg.addColorStop(1, 'rgba(103, 216, 230, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sx, barY, 44, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dual amber junction socket (upper send / lower receive)
      ctx.fillStyle = st.mode === 'put' ? '#ffca66' : 'rgba(245, 168, 46, 0.55)';
      ctx.beginPath();
      ctx.arc(L.socketX, ln.y - 5, st.mode === 'put' ? 3.8 : 2.7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = st.mode === 'get' ? '#fff0c8' : 'rgba(255, 219, 142, 0.5)';
      ctx.beginPath();
      ctx.arc(L.socketX, ln.y + 5, st.mode === 'get' ? 3.8 : 2.7, 0, Math.PI * 2);
      ctx.fill();
    });

  }

  function drawConduitArcs(t) {
    // Resting curved fibers: upper IN (amber), lower OUT (champagne gold)
    L.inCurves.forEach((c, i) => {
      const active = hoverPipe === -1 || hoverPipe === i;
      ctx.strokeStyle = active ? 'rgba(245, 168, 46, 0.22)' : 'rgba(245, 168, 46, 0.05)';
      ctx.lineWidth = active && hoverPipe === i ? 2.1 : 1.25;
      ctx.beginPath();
      ctx.moveTo(c.p0.x, c.p0.y);
      ctx.bezierCurveTo(c.p1.x, c.p1.y, c.p2.x, c.p2.y, c.p3.x, c.p3.y);
      ctx.stroke();

      // Tiny traveling ambient dash hinting inward direction
      if (active) {
        ctx.save();
        ctx.setLineDash([3, 38]);
        ctx.lineDashOffset = -(t * 28 + i * 11);
        ctx.strokeStyle = 'rgba(245, 168, 46, 0.48)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(c.p0.x, c.p0.y);
        ctx.bezierCurveTo(c.p1.x, c.p1.y, c.p2.x, c.p2.y, c.p3.x, c.p3.y);
        ctx.stroke();
        ctx.restore();
      }
    });

    L.outCurves.forEach((c, i) => {
      const active = hoverPipe === -1 || hoverPipe === i;
      ctx.strokeStyle = active ? 'rgba(255, 219, 142, 0.20)' : 'rgba(255, 219, 142, 0.05)';
      ctx.lineWidth = active && hoverPipe === i ? 2.1 : 1.25;
      ctx.beginPath();
      ctx.moveTo(c.p0.x, c.p0.y);
      ctx.bezierCurveTo(c.p1.x, c.p1.y, c.p2.x, c.p2.y, c.p3.x, c.p3.y);
      ctx.stroke();

      // Tiny traveling ambient dash hinting outward direction
      if (active) {
        ctx.save();
        ctx.setLineDash([3, 38]);
        ctx.lineDashOffset = -(t * 28 + i * 13);
        ctx.strokeStyle = 'rgba(255, 219, 142, 0.46)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(c.p0.x, c.p0.y);
        ctx.bezierCurveTo(c.p1.x, c.p1.y, c.p2.x, c.p2.y, c.p3.x, c.p3.y);
        ctx.stroke();
        ctx.restore();
      }
    });

    // Small crisp filled directional wedges at the arc centers for instant static legibility
    [0, 1, 3].forEach(i => {
      if (hoverPipe !== -1 && hoverPipe !== i) return;
      const ci = L.inCurves[i];
      const pi = cubicPt(ci, 0.54);
      const pi2 = cubicPt(ci, 0.58);
      drawChevron(pi.x, pi.y, Math.atan2(pi2.y - pi.y, pi2.x - pi.x), 5.6, 'rgba(245, 168, 46, 0.78)');

      const co = L.outCurves[i];
      const po = cubicPt(co, 0.46);
      const po2 = cubicPt(co, 0.50);
      drawChevron(po.x, po.y, Math.atan2(po2.y - po.y, po2.x - po.x), 5.6, 'rgba(255, 219, 142, 0.76)');
    });
  }

  function drawChevron(x, y, ang, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(size * 0.85, 0);
    ctx.lineTo(-size * 0.75, -size * 0.62);
    ctx.lineTo(-size * 0.36, 0);
    ctx.lineTo(-size * 0.75, size * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCore(t, energyBoost, sweepX, sweepActive) {
    const { cx, cy, R } = L;

    // 1. Rich warm atmospheric aura (makes 인사이트 dominate instantaneously!)
    const aura = ctx.createRadialGradient(cx, cy, R * 0.12, cx, cy, R * 1.85);
    aura.addColorStop(0, `rgba(245, 168, 46, ${(0.21 + energyBoost * 0.10).toFixed(3)})`);
    aura.addColorStop(0.38, `rgba(224, 134, 28, ${(0.085 + energyBoost * 0.04).toFixed(3)})`);
    aura.addColorStop(0.7, 'rgba(200, 100, 16, 0.02)');
    aura.addColorStop(1, 'rgba(200, 100, 16, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.85, 0, Math.PI * 2);
    ctx.fill();

    // 2. Dark glass aperture disc
    const disc = ctx.createRadialGradient(cx, cy - R * 0.18, R * 0.05, cx, cy, R * 0.96);
    disc.addColorStop(0, 'rgba(42, 30, 16, 0.76)');
    disc.addColorStop(0.68, 'rgba(18, 16, 15, 0.88)');
    disc.addColorStop(1, 'rgba(12, 14, 18, 0.94)');
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.93, 0, Math.PI * 2);
    ctx.fill();

    // 3. Outer subtle orbital rail
    ctx.strokeStyle = 'rgba(245, 168, 46, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.11, 0, Math.PI * 2);
    ctx.stroke();

    // Counter-rotating directional aperture arcs
    ctx.save();
    ctx.strokeStyle = 'rgba(245, 168, 46, 0.55)';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.0, Math.PI * (L.st ? 1.34 : 1.08), Math.PI * (L.st ? 1.64 : 1.44));
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 219, 142, 0.55)';
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.0, Math.PI * (L.st ? 1.68 : 0.56), Math.PI * (L.st ? 1.96 : 0.92));
    ctx.stroke();

    // Slow rotating hairline segment on right perimeter
    const rot = t * 0.22;
    ctx.strokeStyle = 'rgba(245, 168, 46, 0.28)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.11, rot, rot + Math.PI * 0.34);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.11, rot + Math.PI, rot + Math.PI * 1.24);
    ctx.stroke();
    ctx.restore();

    // 4. Radial ticks
    const baseTickR0 = R * 0.855;
    for (let k = 0; k < INSIGHT_COUNT; k++) {
      const ang = (k / INSIGHT_COUNT) * Math.PI * 2 - Math.PI * 0.5;
      const tx = cx + Math.cos(ang) * R;
      const flash = tickFlash[k];
      let cyanHit = 0;
      if (sweepActive) {
        const d = Math.abs((L.st ? cy + Math.sin(ang) * R : tx) - sweepX);
        if (d < 46) cyanHit = 1 - d / 46;
      }
      const len = R * (0.068 + (k % 5 === 0 ? 0.022 : 0) + flash * 0.048 + cyanHit * 0.026);
      const r0 = baseTickR0;
      const r1 = baseTickR0 + len;

      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
      ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      if (cyanHit > 0.25) {
        ctx.strokeStyle = `rgba(120, 234, 246, ${(0.55 + cyanHit * 0.45).toFixed(3)})`;
        ctx.lineWidth = 2.4;
      } else if (flash > 0.05) {
        ctx.strokeStyle = `rgba(255, 226, 158, ${(0.45 + flash * 0.55).toFixed(3)})`;
        ctx.lineWidth = 2.4;
      } else {
        ctx.strokeStyle = k % 5 === 0 ? 'rgba(245, 168, 46, 0.58)' : 'rgba(245, 168, 46, 0.28)';
        ctx.lineWidth = k % 5 === 0 ? 1.8 : 1.25;
      }
      ctx.stroke();
    }

    // 5. Inner delicate ring
    ctx.strokeStyle = 'rgba(255, 219, 142, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.78, 0, Math.PI * 2);
    ctx.stroke();

  }

  function drawComet(curve, u, reverse, colorHead, colorTail, size, tailSpan) {
    const steps = 18;
    ctx.save();
    ctx.lineCap = 'round';
    for (let s = 0; s < steps; s++) {
      const f0 = s / steps;
      const f1 = (s + 1) / steps;
      const t0 = u - (1 - f0) * tailSpan * (reverse ? -1 : 1);
      const t1 = u - (1 - f1) * tailSpan * (reverse ? -1 : 1);
      const ct0 = clamp01(t0);
      const ct1 = clamp01(t1);
      if (ct0 === ct1) continue;
      const p0 = cubicPt(curve, ct0);
      const p1 = cubicPt(curve, ct1);
      ctx.strokeStyle = colorTail.replace('ALPHA', (f1 * f1 * 0.85).toFixed(3));
      ctx.lineWidth = size * (0.28 + f1 * 0.85);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }
    const head = cubicPt(curve, clamp01(u));
    const glow = ctx.createRadialGradient(head.x, head.y, 1, head.x, head.y, size * 4.5);
    glow.addColorStop(0, colorHead);
    glow.addColorStop(0.35, colorTail.replace('ALPHA', '0.52'));
    glow.addColorStop(1, colorTail.replace('ALPHA', '0'));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(head.x, head.y, size * 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = colorHead;
    ctx.beginPath();
    ctx.arc(head.x, head.y, size * 0.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 한계 한 줄: 빛이 달리다 늘 같은 턱에서 멈춘다. 새 모델이 지나가면 다시 밀어 보지만 못 넘는다
  const limY = i => L.vaultY + 62 + L.limStep * i;
  const limSeen = [9, 9, 9, 9];
  function drawLimits(t, sweepX, sweepActive, phaseT, dt) {
    const x0 = L.vaultX, x1 = L.vaultX + L.vaultW, stop = x0 + L.vaultW * 0.62;
    const over = sweepActive && sweepX >= x0 - 20 && sweepX <= x1 + 60;
    limEls.forEach((el, i) => {
      const y = limY(i);
      let hit = 0;
      LIMIT_DROPS.forEach(ld => {
        const a = wrapLoop(phaseT - ld.start - ld.dur, LOOP_SEC);
        if (ld.row === i && a < 1.3 && !IN.on && a < (performance.now() - IN.end) / 1000) hit = 1 - a / 1.3;
      });
      limSeen[i] = (L.st ? sweepActive && sweepX >= y - 20 && sweepX <= y + 50 : over && sweepX >= x0 + i * 14) ? 0 : limSeen[i] + dt;
      const chk = clamp01(1 - (limSeen[i] - 0.7) / 0.5);
      const push = limSeen[i] < 1.2 ? Math.max(0, Math.sin(t * 9 + i * 0.8)) * 5 * chk : 0;
      const col = chk > 0.3 ? '120, 234, 246' : '232, 104, 92';
      ctx.save();
      ctx.globalAlpha = IN.R[i];
      ctx.lineCap = 'round';
      const xe = x1 - L.TH - 14, sp = x0 + (xe - x0) * 0.7;
      ctx.strokeStyle = 'rgba(222, 90, 78, 0.34)'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(L.limX, y); ctx.lineTo(sp, y); ctx.stroke();
      ctx.setLineDash([2, 6]); ctx.beginPath(); ctx.moveTo(sp + 8, y); ctx.lineTo(xe, y); ctx.stroke(); ctx.setLineDash([]);
      const q = ((t * 0.34 + i * 0.37) % 1 + 1) % 1, run = easeInOutCubic(clamp01(q / 0.62)), fade = chk > 0.05 ? 1 : clamp01(q / 0.1) * clamp01((1 - q) / 0.3);
      const hx = chk > 0.05 ? sp - 4 + push : x0 + (sp - 4 - x0) * run, tl = Math.max(x0, hx - 52), g = ctx.createLinearGradient(tl, 0, hx + 0.01, 0);
      g.addColorStop(0, `rgba(${col}, 0)`); g.addColorStop(1, `rgba(${col}, ${(0.95 * fade).toFixed(3)})`);
      ctx.strokeStyle = g; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(tl, y); ctx.lineTo(hx, y); ctx.stroke();
      ctx.shadowColor = `rgba(${col}, 0.8)`; ctx.shadowBlur = 5 + 12 * Math.max(hit, chk); ctx.fillStyle = `rgb(${col})`;
      ctx.beginPath(); ctx.roundRect(sp + push * 0.5, y - 5, 3, 10, 1.5); ctx.fill();
      // 붉은 줄에서 갈라져 들어오는 자리
      ctx.shadowBlur = 14 * hit;
      ctx.fillStyle = `rgba(232, 104, 92, ${(0.6 + 0.4 * hit).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(L.limX, y, 2.2 + 1.6 * hit, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      el.classList.toggle('hit', hit > 0.05);
      el.classList.toggle('check', chk > 0.3);
    });
  }

  function drawProbeArc(probeProgress) {
    if (probeProgress <= 0) return;
    // Launches from 한계 row #1 ("심어 둔 결함 전부 잡기") left toward 인사이트 boundary,
    // probes whether it can break through, then gently retreats/fades back.
    const p0 = { x: L.limX - 6, y: limY(2) };
    const p3 = { x: L.cx + L.R + 12, y: L.cy - 2 };
    const p1 = { x: (p0.x + p3.x) * 0.5 + 16, y: L.cy - 54 };
    const p2 = { x: (p0.x + p3.x) * 0.5 - 16, y: L.cy - 54 };
    if (L.st) { p0.x = L.vaultX + L.vaultW * 0.72; p0.y = L.vaultY - 26; p3.x = L.cx + Math.cos(0.9) * (L.R + 14); p3.y = L.cy + Math.sin(0.9) * (L.R + 14); p1.x = p0.x + 14; p1.y = p0.y - 34; p2.x = p3.x + 34; p2.y = p3.y + 26; }
    const curve = { p0, p1, p2, p3 };

    // 0..0.3 뻗고, 0.42 부터 「아직 안 됨」, 0.88 부터 사라진다
    let reach = 0, alpha = 0;
    if (probeProgress < 0.3) {
      reach = easeOutCubic(probeProgress / 0.3);
      alpha = clamp01(probeProgress / 0.1);
    } else if (probeProgress < 0.7) {
      reach = 1;
      alpha = 1;
    } else {
      const f = (probeProgress - 0.7) / 0.3;
      reach = 1 - easeInOutCubic(f) * 0.35;
      alpha = 1 - clamp01((f - 0.6) / 0.4);
    }

    ctx.save();
    ctx.setLineDash([5, 6]);
    ctx.strokeStyle = `rgba(120, 232, 245, ${(alpha * 0.88).toFixed(3)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    const steps = 28;
    for (let s = 0; s <= steps; s++) {
      const pt = cubicPt(curve, (s / steps) * reach);
      if (s === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    const tip = cubicPt(curve, reach);
    const tipPrev = cubicPt(curve, Math.max(0, reach - 0.06));
    const glow = ctx.createRadialGradient(tip.x, tip.y, 1, tip.x, tip.y, 24);
    glow.addColorStop(0, `rgba(210, 250, 255, ${alpha.toFixed(3)})`);
    glow.addColorStop(0.5, `rgba(103, 216, 230, ${(alpha * 0.48).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(103, 216, 230, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 24, 0, Math.PI * 2);
    ctx.fill();

    // Directional arrowhead pointing leftward toward 인사이트
    if (reach > 0.12) {
      drawChevron(tip.x, tip.y, Math.atan2(tip.y - tipPrev.y, tip.x - tipPrev.x), 6, `rgba(210, 250, 255, ${alpha.toFixed(3)})`);
    }

    // Small testing ring when tip reaches boundary
    if (probeProgress >= 0.46 && probeProgress <= 0.78) {
      const rf = (probeProgress - 0.46) / 0.32;
      ctx.strokeStyle = `rgba(245, 168, 46, ${(1 - rf) * 0.82})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(p3.x, p3.y, 6 + rf * 26, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    const said = probeProgress < 0.42 ? '다시 시켜 봄' : '아직 안 됨';
    if (probeTag.textContent !== said) probeTag.textContent = said;
    probeTag.classList.toggle('no', probeProgress >= 0.42);
    probeTag.classList.toggle('show', alpha > 0.25);
    probeTag.style.left = Math.round((p0.x + p3.x) * 0.5) + 'px';
    probeTag.style.top = Math.round(L.cy - 48) + 'px';
    if (L.st) { probeTag.style.left = Math.round(p0.x + 26) + 'px'; probeTag.style.top = Math.round(p3.y + 14) + 'px'; }
  }

  function drawSweepCurtain(sweepX, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    const e0 = L.st ? 0 : L.stageTop, e1 = L.st ? L.W : L.stageBottom; if (L.st) ctx.transform(0, 1, 1, 0, 0, 0);
    // Soft translucent band behind scanline
    const bandW = 140;
    const g = ctx.createLinearGradient(sweepX - bandW, 0, sweepX + 36, 0);
    g.addColorStop(0, 'rgba(103, 216, 230, 0)');
    g.addColorStop(0.76, `rgba(103, 216, 230, ${(0.11 * alpha).toFixed(3)})`);
    g.addColorStop(0.92, `rgba(155, 240, 250, ${(0.22 * alpha).toFixed(3)})`);
    g.addColorStop(1, 'rgba(103, 216, 230, 0)');
    ctx.fillStyle = g;
    const y0 = e0 - 6, bh = e1 - e0 + 12, soft = 64, ga = ctx.globalAlpha;
    ctx.fillRect(sweepX - bandW, y0 + soft, bandW + 36, bh - soft * 2);
    for (let k = 0; k < 16; k++) { ctx.globalAlpha = ga * (k + 0.5) / 16; ctx.fillRect(sweepX - bandW, y0 + k * 4, bandW + 36, 4); ctx.fillRect(sweepX - bandW, y0 + bh - (k + 1) * 4, bandW + 36, 4); }
    ctx.globalAlpha = ga;

    // Razor-sharp optical vertical laser line
    const lineGrad = ctx.createLinearGradient(0, e0 - 10, 0, e1 + 10);
    lineGrad.addColorStop(0, 'rgba(140, 242, 252, 0)');
    lineGrad.addColorStop(0.12, `rgba(165, 246, 255, ${(0.78 * alpha).toFixed(3)})`);
    lineGrad.addColorStop(0.88, `rgba(165, 246, 255, ${(0.78 * alpha).toFixed(3)})`);
    lineGrad.addColorStop(1, 'rgba(140, 242, 252, 0)');
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sweepX, e0 - 10);
    ctx.lineTo(sweepX, e1 + 10);
    ctx.stroke();

    // Small crisp top ruler diamond riding the scan curtain
    ctx.fillStyle = `rgba(210, 250, 255, ${(0.95 * alpha).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(sweepX, e0 + 14);
    ctx.lineTo(sweepX + 5, e0 + 20);
    ctx.lineTo(sweepX, e0 + 26);
    ctx.lineTo(sweepX - 5, e0 + 20);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawRipples(dt) { dt = Math.max(0, dt);
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += (rp.maxR - rp.r) * Math.min(1, dt * 6.5) + dt * 16;
      rp.alpha -= dt * 1.15;
      if (rp.alpha <= 0.01) {
        ripples.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = rp.color.replace('ALPHA', rp.alpha.toFixed(3));
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // ── Main Frame Loop ──
  const prevState = { trPhase: new Int8Array(TRANSFERS.length), limHit: new Uint8Array(LIMIT_DROPS.length) };
  let startTime = performance.now();
  let lastFrame = startTime;

  // ── 여는 장면: 한 줄씩 화면 가운데 크게 떴다가 작아지며 제자리로 들어간다. 아무 데나 누르면 바로 끝난다 ──
  const cxEl = document.getElementById('stage-wrap').closest('.cx'), one = v => [v, v, v, v];
  const IN = reducedMotion ? { on: false, end: -1e9, L: one(1), R: one(1), core: 1 } : { on: true, ready: false, t: 0, end: 0, L: one(0), R: one(0), core: 0, fly: null };
  const T_L = 0.56, S_R = 2.32, S_CORE = 3.05, S_END = 3.65, GHOST = 0.3;   // 왼쪽 간격 · 오른쪽 간격 · 오른쪽 시작 · 원 켜기 · 끝(초)
  if (IN.on) {
    cxEl.classList.add('intro', 'wait', 'wait-l', 'wait-r');
    ['pointerdown', 'keydown', 'wheel'].forEach(e => window.addEventListener(e, () => { if (L) introEnd(); }, { passive: true }));
  }
  function introEnd() {
    if (!IN.on) return;
    IN.on = false; IN.end = performance.now(); IN.L = one(1); IN.R = one(1); IN.core = 1;
    (IN.fly || []).forEach(f => { f.pic.remove(); f.txt.remove(); }); if (IN.head) IN.head.remove();
    cxEl.classList.remove('intro', 'wait', 'wait-l', 'wait-r');
  }
  // 그림은 이 화면이 처음 보일 때 받는다(다른 탭만 보고 가는 사람은 안 받는다). 다 받거나 1.5초가 지나면 시작
  function introLoad() {
    IN.asked = true; const im = [...cxEl.querySelectorAll('img')]; im.forEach(i => { i.loading = 'eager'; });
    Promise.race([Promise.all([document.fonts.ready, ...im.map(i => i.decode().catch(() => {}))]), new Promise(r => setTimeout(r, 1500))]).then(() => { IN.ready = true; });
  }
  function introStep(dt) {
    if (!IN.asked) introLoad();
    if (!IN.ready) return;
    const wrap = document.getElementById('stage-wrap'), S = wrap.getBoundingClientRect();
    if (!IN.fly) IN.fly = [...pipeEls.map(o => o.el), ...limEls].map((row, n) => {
      const right = n > 3, i = n % 4, th = row.querySelector('.th'), nm = row.querySelector(right ? 'b' : '.pipe-name'), pic = th.cloneNode(true), txt = document.createElement('span');
      pic.setAttribute('class', 'fly pic' + (right ? ' no' : '')); txt.className = 'fly txt'; txt.textContent = nm.textContent; txt.style.color = getComputedStyle(nm).color;
      wrap.append(pic, txt);
      const line = pic.querySelector && pic.querySelector('path'), dot = pic.querySelector && pic.querySelector('circle');
      return { row, right, i, th, nm, pic, txt, line, dot, len: line ? line.getTotalLength() : 0, s: right ? S_R : 0.05 + i * T_L, a: 0.14, h: right ? 0.3 : 0.2, d: right ? 0.5 : 0.4 };
    });
    if (!IN.head) { const el = limitVault.querySelector('.vault-top'); IN.r = el.getBoundingClientRect(); IN.head = el.cloneNode(true); IN.head.classList.add('fly'); IN.head.style.cssText = `width:${IN.r.width}px;margin:0;will-change:auto;transition:none`; wrap.append(IN.head); }
    IN.t += dt;
    IN.fly.forEach(f => {
      const tl = IN.t - f.s;
      if (tl < 0) return;
      const side = f.right ? IN.R : IN.L;
      if (f.done) { side[f.i] = Math.min(1, side[f.i] + dt / 0.35); return; }
      const v = L.st && f.right ? 1 : clamp01((tl - f.a - f.h) / f.d), e = v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
      if (v >= 1) {
        f.done = true; f.pic.remove(); f.txt.remove(); f.row.classList.add('in');
        cxEl.classList.remove(f.right ? 'wait-r' : 'wait-l'); if (f.right) IN.head.remove();
        return;
      }
      // 큰 모습 = 제자리 모습을 그대로 k배
      const a = f.th.getBoundingClientRect(), b = f.nm.getBoundingClientRect(), fs = parseFloat(getComputedStyle(f.nm).fontSize);
      /* 여는 장면에서 그림과 긴 제목을 한 줄로 함께 확대할 수 있는 너비. */
      const maxPic = L.W * 0.94 * a.width / (a.width + 11 + b.width);
      const B = Math.min(maxPic, L.st ? Math.min(150, L.W * 0.25) : Math.min(300, L.W * 0.19, L.H * 0.4)), k = B / a.width, g = 11 * k, nw = b.width * k, nh = b.height * k, x0 = (L.W - B - g - nw) / 2;
      const pop = 1 - Math.pow(1 - clamp01(tl / f.a), 3), z = (0.88 + 0.12 * pop) * (1 + 0.02 * clamp01(tl / (f.a + f.h)) * (1 - e));
      const put = (el, w, h, bx, by, r) => {
        const q = z * (1 - e) + e / k, px = (L.W / 2 + (bx + w / 2 - L.W / 2) * z) * (1 - e) + (r.left + r.width / 2 - S.left) * e, py = (L.cy + (by + h / 2 - L.cy) * z) * (1 - e) + (r.top + r.height / 2 - S.top) * e;
        el.style.transform = `translate(${(px - w * q / 2).toFixed(2)}px, ${(py - h * q / 2).toFixed(2)}px) scale(${q.toFixed(4)})`;
        el.style.opacity = pop.toFixed(3);
        el.style.zIndex = v > 0 ? 6 : 5;   // 들어가는 것이 새로 뜬 것에 가리지 않게
      };
      f.pic.style.width = f.pic.style.height = B + 'px'; f.txt.style.fontSize = fs * k + 'px';
      if (f.right) {   // 넷이 서로의 자리를 지킨 채 한 덩어리로 크게 떴다가 같이 들어간다
        const K = Math.min(1.8, L.H * 0.94 / (L.limStep * 3 + a.height + 50)), vx = L.vaultX + L.vaultW / 2, vy = L.cy - 25;
        [[f.pic, a, B, B, B / a.width], [f.txt, b, nw, nh, k], ...(f.i ? [] : [[IN.head, IN.r, IN.r.width, IN.r.height, 1]])].forEach(([el, r, w, h, big]) => {
          const cx = r.left + r.width / 2 - S.left, cy = r.top + r.height / 2 - S.top, G = K * z;
          const px = (L.W / 2 + (cx - vx) * G) * (1 - e) + cx * e, py = (L.cy + (cy - vy) * G) * (1 - e) + cy * e, q = (G * (1 - e) + e) / big;
          el.style.transform = `translate(${(px - w * q / 2).toFixed(2)}px, ${(py - h * q / 2).toFixed(2)}px) scale(${q.toFixed(4)})`; el.style.opacity = pop.toFixed(3); el.style.zIndex = 6;
        });
      } else {
        put(f.pic, B, B, x0, L.cy - B / 2, a);
        put(f.txt, nw, nh, x0 + B + g, L.cy - nh / 2, b);
      }
      if (f.right) f.pic.style.filter = `grayscale(${(0.3 * e).toFixed(3)}) brightness(${(1 - 0.1 * e).toFixed(3)})`;
      if (f.line) {
        const u = clamp01(tl / (f.a + f.h + 0.12)), p = f.line.getPointAtLength(f.len * u);
        f.line.style.strokeDasharray = f.len; f.line.style.strokeDashoffset = f.len * (1 - u); f.dot.setAttribute('cx', p.x); f.dot.setAttribute('cy', p.y);
      }
    });
    IN.core = GHOST * clamp01(IN.t / 0.5);
    if (IN.t > S_CORE) { cxEl.classList.remove('intro'); IN.core = GHOST + (1 - GHOST) * clamp01((IN.t - S_CORE) / 0.55); }
    if (IN.t > S_END) introEnd();
  }

  function renderFrame(now) {
    if (!L) { lastFrame = now; requestAnimationFrame(renderFrame); return; }
    const realDt = Math.min(0.4, (now - lastFrame) / 1000), dt = Math.min(0.05, realDt);
    lastFrame = now;
    // Start slightly inside the first cycle (t=0.85s) so the very first rendered frame is already alive!
    const rawT = reducedMotion ? 5.6 : ((now - startTime) / 1000 + 0.85);
    if (IN.on) introStep(realDt);
    // 여는 장면이 끝난 때부터 한 바퀴를 센다. 그 전에 떠난 빛은 그리지 않는다
    const lived = IN.on ? 0 : (now - IN.end) / 1000, phaseT = reducedMotion ? wrapLoop(rawT, LOOP_SEC) : wrapLoop(Math.max(0, lived), LOOP_SEC);

    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, L.W, L.H);

    const n = String(coreCount(phaseT));
    if (coreNum.textContent !== n) coreNum.textContent = n;
    coreCenter.classList.toggle('trimming', !IN.on && lived > SHRINK_END - SHRINK_SEC - 0.2 && phaseT > SHRINK_END - SHRINK_SEC - 0.2 && phaseT < SHRINK_END + 0.85);

    // Decay tick flashes smoothly
    for (let k = 0; k < INSIGHT_COUNT; k++) {
      tickFlash[k] = Math.max(0, tickFlash[k] - dt * 1.55);
    }

    // New-model sweep math
    const sweepActive = phaseT >= SWEEP_START && phaseT <= SWEEP_END;
    const sweepU = sweepActive ? (phaseT - SWEEP_START) / (SWEEP_END - SWEEP_START) : 0;
    const sweepEased = 0.5 - Math.cos(Math.PI * Math.min(1, sweepU / 0.82)) / 2;
    const sweepLen = L.st ? L.stageBottom : L.W, sweepX = L.padX - 40 + sweepEased * (sweepLen - L.padX * 2 + 80);
    const sweepAlpha = sweepActive
      ? Math.min(1, sweepU * 9) * Math.min(1, (1 - sweepU) * 4.5) * clamp01((sweepX + 10) / 150) * clamp01((sweepLen + 10 - sweepX) / 190)
      : 0;

    // Hypothetical breakthrough probe during final stretch of sweep
    const probeActive = phaseT >= 6.95 && phaseT <= 10.7;
    const probeProgress = probeActive ? (phaseT - 6.95) / (10.7 - 6.95) : 0;

    // Prepare per-pipeline live visual states
    const pipeStates = PIPELINES.map(() => ({ mode: '', text: '' }));
    if (sweepActive) {
      PIPELINES.forEach((_, i) => {
        const ln = L.lanes[i];
        if (L.st ? sweepX >= ln.y - 18 && sweepX <= ln.y + 150 : sweepX >= L.pipeX - 18 && sweepX <= L.pipeRight + 190) {
          pipeStates[i] = { mode: 'check', text: '재점검' };
        }
      });
    }

    // 1. Background drafting grid & vault hatch
    drawBackgroundGrid(sweepX, sweepActive);

    // 2. Resting conduits & core
    ctx.globalAlpha = IN.on ? clamp01((IN.core - GHOST) / (1 - GHOST)) : 1;
    drawConduitArcs(rawT);
    ctx.globalAlpha = IN.core;
    let energyBoost = 0;

    // 3. Process insight transfers (IN -> orbital handoff -> OUT)
    const activeComets = [];
    const activeOrbits = [];
    TRANSFERS.forEach((tr, idx) => {
      const total = tr.durIn + tr.durOrbit + tr.durOut;
      const local = wrapLoop(phaseT - tr.start, LOOP_SEC);
      if (local > total || local > lived) {
        prevState.trPhase[idx] = 0;
        return;
      }

      if (local < tr.durIn) {
        const u = local / tr.durIn;
        const c = L.inCurves[tr.from];
        activeComets.push({ curve: c, u, reverse: false, colorHead: '#fff0bf', colorTail: 'rgba(245, 168, 46, ALPHA)', size: tr.featured ? 3.8 : 2.8, tail: 0.28 });
        if (!pipeStates[tr.from].mode) {
          pipeStates[tr.from] = { mode: 'put', text: '올림' };
        }
        if (prevState.trPhase[idx] !== 1) {
          prevState.trPhase[idx] = 1;
          spawnRipple(L.socketX, L.lanes[tr.from].y - 5, 18, 'rgba(245, 168, 46, ALPHA)', 0.65);
        }
      } else if (local < tr.durIn + tr.durOrbit) {
        const u = (local - tr.durIn) / tr.durOrbit;
        const a0 = L.inPorts[3 - tr.from].ang;
        const a1 = L.outPorts[3 - tr.to].ang;
        activeOrbits.push({ a0, a1, u, featured: tr.featured });
        energyBoost += tr.featured ? 0.85 : 0.45;
        if (prevState.trPhase[idx] !== 2) {
          prevState.trPhase[idx] = 2;
          const pt = L.inPorts[3 - tr.from];
          spawnRipple(pt.x, pt.y, 26, 'rgba(255, 210, 118, ALPHA)', 0.85);
          // Flare nearby ticks near the port
          const kBase = Math.floor(((a0 + Math.PI * 0.5) / (Math.PI * 2)) * INSIGHT_COUNT);
          for (let dk = -2; dk <= 2; dk++) {
            const kk = wrapLoop(kBase + dk, INSIGHT_COUNT);
            tickFlash[kk] = Math.max(tickFlash[kk], 1 - Math.abs(dk) * 0.22);
          }
        }
      } else {
        const u = (local - tr.durIn - tr.durOrbit) / tr.durOut;
        const c = L.outCurves[tr.to];
        activeComets.push({ curve: c, u, reverse: false, colorHead: '#fff8e2', colorTail: 'rgba(255, 219, 142, ALPHA)', size: tr.featured ? 3.8 : 2.8, tail: 0.28 });
        if (u > 0.52 && !pipeStates[tr.to].mode) {
          pipeStates[tr.to] = { mode: 'get', text: '꺼내 감' };
        }
        if (prevState.trPhase[idx] !== 3) {
          prevState.trPhase[idx] = 3;
          const pt = L.outPorts[3 - tr.to];
          spawnRipple(pt.x, pt.y, 22, 'rgba(255, 228, 160, ALPHA)', 0.78);
        }
      }
    });

    // 4. Draw Core & active orbital handoff streaks inside ring
    drawCore(rawT, Math.min(1.4, energyBoost), sweepX, sweepActive);
    activeOrbits.forEach(ob => {
      // Short sweep through the bottom-left / upper-left arc connecting IN -> OUT
      const span = ((ob.a1 - ob.a0) + Math.PI * 4) % (Math.PI * 2);
      const goCCW = span > Math.PI;
      const curA = goCCW
        ? ob.a0 - ((Math.PI * 2 - span) * ob.u)
        : ob.a0 + span * ob.u;
      const rad = L.R * 0.995;
      ctx.save();
      ctx.strokeStyle = ob.featured ? 'rgba(255, 228, 160, 0.92)' : 'rgba(245, 168, 46, 0.65)';
      ctx.lineWidth = ob.featured ? 3.2 : 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const tailSpan = (goCCW ? 0.26 : -0.26);
      ctx.arc(L.cx, L.cy, rad, curA + tailSpan, curA, !goCCW);
      ctx.stroke();

      const hx = L.cx + Math.cos(curA) * rad;
      const hy = L.cy + Math.sin(curA) * rad;
      ctx.fillStyle = '#fff9e6';
      ctx.beginPath();
      ctx.arc(hx, hy, ob.featured ? 4 : 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 5. Draw Pipelines
    ctx.globalAlpha = IN.on ? clamp01((IN.core - GHOST) / (1 - GHOST)) : 1;
    drawPipelines(rawT, sweepX, sweepActive, pipeStates);
    ctx.globalAlpha = IN.core;

    // 6. Draw moving amber insight comets
    const calm = 1 - 0.9 * sweepAlpha;
    ctx.globalAlpha = IN.core * calm;
    activeComets.forEach(cm => {
      drawComet(cm.curve, cm.u, cm.reverse, cm.colorHead, cm.colorTail, cm.size, cm.tail);
    });

    // 7. Process separate crimson 한계 drops along bottom orthogonal rail
    const vaultEntryX = L.limX;
    LIMIT_DROPS.forEach((ld, i) => {
      const local = wrapLoop(phaseT - ld.start, LOOP_SEC);
      if (local > ld.dur || local > lived) {
        prevState.limHit[i] = 0;
        return;
      }
      const u = local / ld.dur;
      const pathPts = [
        { x: L.dropX, y: L.lanes[ld.from].y + 8 },
        { x: L.dropX, y: L.railY },
        { x: vaultEntryX, y: L.railY },
        { x: vaultEntryX, y: limY(ld.row) }
      ];
      const pt = samplePolyline(pathPts, u);
      // Tapered trailing wake showing rightward flow into 한계 vault
      for (let s = 1; s <= 10; s++) {
        const tp = samplePolyline(pathPts, Math.max(0, u - s * 0.012));
        const a = (1 - s / 10) * 0.55;
        ctx.fillStyle = `rgba(222, 90, 78, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, (1 - s / 12) * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      const glow = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, 18);
      glow.addColorStop(0, 'rgba(255, 168, 158, 0.96)');
      glow.addColorStop(0.45, 'rgba(222, 90, 78, 0.62)');
      glow.addColorStop(1, 'rgba(222, 90, 78, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ff988d';
      ctx.beginPath();
      ctx.roundRect(pt.x - 3.5, pt.y - 3.5, 7, 7, 1.5);
      ctx.fill();

      if (u < 0.22 && !pipeStates[ld.from].mode) {
        pipeStates[ld.from] = { mode: 'limit', text: '막힘' };
      }
      if (u > 0.94 && !prevState.limHit[i]) {
        prevState.limHit[i] = 1;
        spawnRipple(vaultEntryX, limY(ld.row), 18, 'rgba(222, 90, 78, ALPHA)', 0.75);
      }
    });

    ctx.globalAlpha = IN.core;
    // 8. Divider Wall, Vault 5x4 Matrix, and Hypothetical Breakthrough Probe Arc
    drawLimits(rawT, sweepX, sweepActive, phaseT, dt);
    ctx.globalAlpha = 1;
    drawProbeArc(probeProgress);
    if (!probeActive) {
      probeTag.classList.remove('show');
    }

    // 9. Ripples & Optical New-Model Sweep Curtain
    drawRipples(dt);
    drawSweepCurtain(sweepX, sweepAlpha);
    const showSweepLabel = sweepAlpha > 0.22;
    sweepTag.classList.toggle('show', showSweepLabel);
    if (showSweepLabel) {
      const clampedX = Math.max(L.padX + 68, Math.min(L.W - L.padX - 68, sweepX));
      sweepTag.style.left = Math.round(L.st ? L.pipeX + 58 : clampedX) + 'px';
      sweepTag.style.top = (L.st ? L.lanes[3].y + 40 : L.stageTop - 14) + 'px';
      sweepTag.style.opacity = sweepAlpha.toFixed(3);
    } else {
      sweepTag.style.opacity = '0';
    }

    // 10. Sync crisp HTML states
    pipeEls.forEach((o, i) => {
      const st = pipeStates[i];
      o.el.classList.toggle('glow-put', st.mode === 'put');
      o.el.classList.toggle('glow-get', st.mode === 'get');
      o.el.classList.toggle('glow-limit', st.mode === 'limit');
      o.el.classList.toggle('glow-check', st.mode === 'check');
      o.el.classList.toggle('dim', hoverPipe !== -1 && hoverPipe !== i);
      if (st.mode) {
        o.state.textContent = st.text;
        o.state.className = `pipe-state show ${st.mode}`;
      } else {
        o.state.className = 'pipe-state';
      }
    });

    sweepPill.classList.toggle('active', sweepActive);
    const pct = (phaseT / LOOP_SEC) * 100;
    cycleHead.style.left = pct.toFixed(2) + '%';
    cycleHead.style.background = sweepActive ? '#67d8e6' : '#f5a82e';
    cycleHead.style.boxShadow = sweepActive
      ? '0 0 12px rgba(103, 216, 230, 0.95)'
      : '0 0 10px rgba(245, 168, 46, 0.9)';
    cyLblFlow.classList.toggle('on', !sweepActive);
    cyLblSweep.classList.toggle('on', sweepActive);

    requestAnimationFrame(renderFrame);
  }

  // Init
  applyDOMLayout();
  window.addEventListener('resize', applyDOMLayout);
  new ResizeObserver(applyDOMLayout).observe(document.getElementById('stage-wrap').parentElement);
  requestAnimationFrame(renderFrame);
})();
