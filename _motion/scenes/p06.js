/* 식물과 에너지 6쪽 · 빛의 세기와 광합성 실험 (전등 거리 / LED 밝기 → 같은 시간 동안 나온 산소) */
(function () {
  const DXR = 268.6;                                   // 오른쪽 용기 = 왼쪽 용기 + DXR
  const STAND = 'M103.96 228.83L127.81 228.83M113.36 227.38L113.36 205.70L122.75 189.79';
  const SHADE = 'M116.25 188.35L127.81 183.29L139.38 197.02L121.31 204.97Z';
  const BULB = 'M124.20 203.53C129.50 199.67 134.56 197.50 139.38 197.02';
  const LARR = [
    { pts: [[138.90, 193.46], [153.78, 194.88], [183.54, 197.01]], head: 'M179.16 199.33L183.54 197.01L179.53 194.09' },
    { pts: [[137.48, 201.97], [150.94, 207.64], [183.54, 220.39]], head: 'M178.67 221.31L183.54 220.39L180.58 216.41' }
  ];
  const LEDS = [386.95, 395.45, 403.95, 412.45], LED_Y = 175.75;
  const RAYS = [[[386.93, 182.13], [477.64, 206.93]], [[395.43, 182.13], [479.76, 209.76]], [[403.94, 182.13], [481.89, 212.60]], [[412.44, 182.13], [484.01, 215.43]]];
  const LEAF_PT = [[231.5, 207.5], [213.0, 216.0]];   // 왼쪽 용기 속 상추 잎 두 장
  const NAMES = ['약', '중', '강'];
  const N_O2 = [2, 4, 7];                              // 같은 시간 동안 나온 산소 알갱이(빛이 셀수록 많다)
  // 같은 시간 창 세 번씩: 왼쪽(전등 거리), 오른쪽(LED 밝기)
  const WIN = [[0.15, 1.0], [1.25, 2.1], [2.35, 3.2], [4.0, 4.85], [5.1, 5.95], [6.2, 7.05]];
  const T = { pan0: 3.25, pan1: 3.95, out0: 7.1, out1: 7.8, swap: 7.95 };
  const LAMP_DX = [-44, -22, 0];
  let S = null;

  const lerp = (a, b, u) => a + (b - a) * u;
  const ease = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const cl = u => Math.min(1, Math.max(0, u));
  // 단계 값(0,1,2)을 이어지게: 창 사이(바뀌는 0.25초)에서만 다음 단계로 넘어간다
  function level(t, side) {
    const w = side ? WIN.slice(3) : WIN.slice(0, 3);
    return ease(cl((t - w[0][1]) / (w[1][0] - w[0][1]))) + ease(cl((t - w[1][1]) / (w[2][0] - w[1][1])));
  }
  const mix = (a, b, u) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), u)).toString(16).padStart(2, '0')).join('');
  function polyAt(pts, s) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (s <= L || i === pts.length - 2) { const u = Math.min(1, s / L); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
      s -= L;
    }
  }
  const polyLen = pts => pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
  const lampDx = t => { const L = level(t, 0); return L <= 1 ? lerp(LAMP_DX[0], LAMP_DX[1], L) : lerp(LAMP_DX[1], LAMP_DX[2], L - 1); };
  const larrPts = (k, dx) => { const p = LARR[k].pts; return [[p[0][0] + dx, p[0][1]], [p[1][0] + dx * 0.6, p[1][1]], p[2]]; };
  // 빛 알갱이가 나오는 시각(단계가 셀수록 촘촘)
  function spawns(side, t0, t1, gaps, seed) {
    const out = []; let t = t0 + seed;
    while (t < t1) { out.push(t); t += gaps[Math.round(level(t, side))]; }
    return out;
  }

  Motion.scene({
    id: 'p06', duration: 9.5, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      R('lamp0', [100, 180, 142, 232], { hide: true, filter: o => isPath(o) && (o.stroke === '#526e73' || o.fill === '#f4d994' || o.stroke === '#816d42' || o.stroke === '#b78732') });
      R('larr0', [135, 190, 186, 223], { hide: true, filter: o => isPath(o) && o.stroke === '#bd8929' });
      R('ruler0', [125, 246, 165, 257], { hide: true, filter: o => isPath(o) && o.stroke === '#526668' });
      R('led0', [383, 172, 417, 180], { hide: true, filter: o => isPath(o) && o.fill === '#ffe481' });
      R('rays0', [420, 190, 450, 205], { hide: true, filter: o => isPath(o) && o.stroke === '#bf9b47' });
      ['lamp0', 'larr0', 'ruler0', 'led0', 'rays0'].forEach(n => show(n, T.swap, 0.2, 'fade'));

      M.camera([{ t: 0, v: [165, 191, 250] }, { t: T.pan0, v: [165, 191, 250] }, { t: T.pan1, v: [460, 191, 250] },
        { t: T.out0, v: [460, 191, 250] }, { t: T.out1, v: M.FULL }]);

      S = {};
      const round = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      const rnd = M.rng(606);
      // ── 왼쪽: 전등(다시 그려 옮김), 자, 빛 화살표
      S.lamp = M.el('g', {});
      M.el('path', Object.assign({ d: STAND, stroke: '#526e73', 'stroke-width': 2.891 }, round), S.lamp);
      M.el('path', { d: SHADE, fill: '#f4d994' }, S.lamp);
      M.el('path', Object.assign({ d: SHADE, stroke: '#816d42', 'stroke-width': 1.590 }, round), S.lamp);
      M.el('path', Object.assign({ d: BULB, stroke: '#b78732', 'stroke-width': 1.590 }, round), S.lamp);
      S.ruler = M.el('path', Object.assign({ stroke: '#526668', 'stroke-width': 0.921 }, round));
      S.larr = LARR.map(a => ({
        line: M.el('path', Object.assign({ stroke: '#bd8929' }, round)),
        head: M.el('path', Object.assign({ d: a.head, stroke: '#bd8929', 'stroke-width': 1.913 }, round))
      }));
      S.lph = [];
      [0, 1].forEach(k => spawns(0, 0, 3.4, [0.42, 0.26, 0.14], 0.07 * k).forEach(t0 => S.lph.push({ k, t0, el: M.el('circle', { r: 1.5, fill: '#f4d877', stroke: '#bd8929', 'stroke-width': 0.5 }) })));
      // ── 오른쪽: LED(밝기), 빛줄기
      S.rays = RAYS.map(p => M.el('path', Object.assign({ d: `M${p[0][0]} ${p[0][1]}L${p[1][0]} ${p[1][1]}`, stroke: '#bf9b47', 'stroke-width': 1.594 }, round)));
      const defs = M.el('defs', {}), gr = M.el('radialGradient', { id: 'p06glow' }, defs);
      M.el('stop', { offset: '0', 'stop-color': '#ffe481', 'stop-opacity': 0.95 }, gr);
      M.el('stop', { offset: '1', 'stop-color': '#ffe481', 'stop-opacity': 0 }, gr);
      S.ledGlow = LEDS.map(x => M.el('circle', { cx: x, cy: LED_Y + 2.5, r: 7, fill: 'url(#p06glow)' }));
      S.leds = LEDS.map(x => M.el('circle', { cx: x, cy: LED_Y, r: 2.25, fill: '#ffe481' }));
      S.rph = [];
      RAYS.forEach((p, k) => spawns(1, 3.6, 7.3, [0.62, 0.36, 0.2], 0.05 * k).forEach(t0 => S.rph.push({ p, t0, len: Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), el: M.el('circle', { r: 1.4, fill: '#ffe481', stroke: '#bf9b47', 'stroke-width': 0.5 }) })));

      // ── 산소 알갱이: 창마다 처음 상태에서 시작해, 같은 시간 동안 잎에서 나와 용기 위쪽에 모인다
      S.o2 = [];
      WIN.forEach((w, wi) => {
        const side = wi < 3 ? 0 : 1, n = N_O2[wi % 3], ox = side * DXR;
        const used = [];
        for (let i = 0; i < n; i++) {
          let x, y, tries = 0;
          do { x = 194 + rnd() * 60; y = 187 + rnd() * 9; tries++; } while (tries < 60 && used.some(q => Math.hypot(q[0] - x, q[1] - y) < 6.5));
          used.push([x, y]);
          const nextStart = wi % 3 < 2 ? WIN[wi + 1][0] : (side ? T.out1 - 0.1 : T.pan0 + 0.2);
          S.o2.push({ from: LEAF_PT[i % 2].map((v, j) => v + (j ? 0 : ox)), to: [x + ox, y], t0: w[0] + (w[1] - w[0]) * 0.85 * (i + 0.5) / n, gone: nextStart - 0.25,
            ph: rnd() * 6.3, el: M.el('circle', { r: 1.9, fill: '#7cc0b4', stroke: '#28736a', 'stroke-width': 0.55 }) });
        }
      });

      M.hud.innerHTML = '<div class="chip" id="lvl"><span>빛의 세기</span><b id="lvlV">약</b><span class="bar"><i id="lvlBar"></i></span></div>';
      S.chip = document.getElementById('lvl'); S.chipV = document.getElementById('lvlV'); S.bar = document.getElementById('lvlBar');
    },

    frame(M, t) {
      const { prog, clamp } = M;
      const swap = 1 - prog(t, T.swap, 0.2);

      // 왼쪽: 전등이 다가올수록 빛이 강해진다
      const dx = lampDx(t), near = (dx - LAMP_DX[0]) / -LAMP_DX[0];
      S.lamp.setAttribute('transform', `translate(${dx.toFixed(2)} 0)`);
      S.lamp.style.opacity = swap;
      S.ruler.setAttribute('d', `M${(129.68 + dx).toFixed(2)} 251.57L190.63 251.57M${(129.68 + dx).toFixed(2)} 247.32L${(129.68 + dx).toFixed(2)} 255.83`);
      S.ruler.style.opacity = swap;
      S.larr.forEach((a, k) => {
        const pts = larrPts(k, dx);
        a.line.setAttribute('d', 'M' + pts.map(p => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('L'));
        a.line.setAttribute('stroke-width', lerp(1.15, 1.8425, near).toFixed(3));
        a.line.style.opacity = a.head.style.opacity = (lerp(0.42, 1, near) * swap).toFixed(3);
      });
      S.lph.forEach(p => {
        const pts = larrPts(p.k, dx), L = polyLen(pts), s = (t - p.t0) * 95;
        if (s < 0 || s > L || t > 3.45) { p.el.style.opacity = 0; return; }
        const q = polyAt(pts, s);
        p.el.setAttribute('cx', q[0].toFixed(2)); p.el.setAttribute('cy', q[1].toFixed(2));
        p.el.style.opacity = (clamp(s / 5) * (1 - clamp((s - L + 6) / 6))).toFixed(3);
      });

      // 오른쪽: 거리는 그대로, LED 밝기만 약 → 중 → 강
      const e = level(t, 1), bright = e / 2;
      S.leds.forEach(c => { c.setAttribute('fill', mix('#eeead6', '#ffe481', Math.min(1, e / 2 + 0.0))); c.style.opacity = swap; });
      S.ledGlow.forEach(c => { c.setAttribute('r', (4 + 4 * bright).toFixed(2)); c.style.opacity = ((0.25 + 0.75 * bright) * swap * prog(t, 3.5, 0.3)).toFixed(3); });
      S.rays.forEach(r => { r.style.opacity = (lerp(0.22, 1, bright) * swap).toFixed(3); });
      S.rph.forEach(p => {
        const s = (t - p.t0) * 120;
        if (s < 0 || s > p.len || t > 7.35) { p.el.style.opacity = 0; return; }
        const u = s / p.len;
        p.el.setAttribute('cx', lerp(p.p[0][0], p.p[1][0], u).toFixed(2)); p.el.setAttribute('cy', lerp(p.p[0][1], p.p[1][1], u).toFixed(2));
        p.el.style.opacity = (clamp(s / 5) * (1 - clamp((s - p.len + 6) / 6))).toFixed(3);
      });

      // 산소 알갱이
      S.o2.forEach(o => {
        if (t < o.t0) { o.el.style.opacity = 0; return; }
        const u = prog(t, o.t0, 0.45, M.ease.out);
        const x = lerp(o.from[0], o.to[0], u) + 0.8 * Math.sin(2.1 * t + o.ph), y = lerp(o.from[1], o.to[1], u) + 0.6 * Math.sin(1.7 * t + o.ph);
        o.el.setAttribute('cx', x.toFixed(2)); o.el.setAttribute('cy', y.toFixed(2));
        o.el.style.opacity = (prog(t, o.t0, 0.1) * (1 - prog(t, o.gone, 0.25))).toFixed(3);
      });

      // 표시 칸: 빛의 세기와 같은 시간(막대)
      const right = t >= (T.pan0 + T.pan1) / 2, ws = right ? WIN.slice(3) : WIN.slice(0, 3);
      const lv = Math.round(level(t, right ? 1 : 0));
      S.chipV.textContent = NAMES[lv];
      let fill = 0;
      ws.forEach(w => { if (t >= w[0]) fill = clamp((t - w[0]) / (w[1] - w[0])); });
      const cur = ws.findIndex(w => t >= w[0] && t < w[1] + 0.05);
      S.bar.style.width = (100 * (cur < 0 && t < ws[0][0] ? 0 : fill)).toFixed(1) + '%';
      S.chip.style.opacity = prog(t, 0.05, 0.2) * (1 - prog(t, T.out0 - 0.1, 0.3));
    }
  });
})();
