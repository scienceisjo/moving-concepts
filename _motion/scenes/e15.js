/* 전기와 자기 15쪽 · 전동기는 회전, 스피커는 진동 */
(function () {
  const TAU = Math.PI * 2;
  // 전동기 코일: 가운데 C, 좌우 반폭 A, 앞뒤 방향(화면에서는 비스듬히) DV
  const C = { x: 203.5, y: 343.8 }, A = 47.5, DV = { x: -14.5, y: 27.2 };
  const U1 = 0.084, U2 = 0.484;                 // 앞쪽 변에서 도선이 정류자로 빠져나가는 틈
  const E1 = [159.8, 420.4], E2 = [166.9, 420.4]; // 정류자 쪽 도선 끝(왼쪽, 오른쪽)
  const LEFT = [5.2, 6.2, 3.1, 2.4, 8.2], RIGHT = [4.7, 6.7, 2.1, 9.4, 7.1]; // 도선이 꺾이는 모양
  const T = { on: 0.45, spin0: 0.9, spin1: 9.6, pan0: 4.0, pan1: 4.8, spk0: 4.95, wstop: 9.279, out0: 7.1, out1: 8.0, band: 8.85, swap: 9.8 };
  const N_REV = 6, F = 3, DT = 1 / 240, FLOW = 115;
  const TH = [], FL = [], FLA = [];
  let S = null;

  function tables(M, dur) {
    let acc = 0; const raw = [];
    for (let i = 0; i <= dur / DT + 1; i++) {
      const u = (i * DT - T.spin0) / (T.spin1 - T.spin0);
      const v = u <= 0 || u >= 1 ? 0 : Math.min(1, u / 0.12, (1 - u) / 0.08);
      raw.push(acc); acc += v * DT;
    }
    const k = N_REV * TAU / raw[raw.length - 1];
    let f = 0, fa = 0;
    for (let i = 0; i < raw.length; i++) {
      TH.push(raw[i] * k);
      const on = M.prog(i * DT, T.on, 0.15), cur = Math.tanh(5 * Math.cos(TH[i]));
      FL.push(f); FLA.push(fa);
      f += on * cur * FLOW * DT; fa += on * Math.abs(cur) * FLOW * DT;
    }
  }
  const look = (tab, t) => { const x = t / DT, i = Math.min(tab.length - 2, Math.floor(x)); return tab[i] + (tab[i + 1] - tab[i]) * (x - i); };

  Motion.scene({
    id: 'e15', duration: 10, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      tables(M, this.duration);

      // ── 글 구역
      R('badge', [28, 38, 90, 93]); R('chapter', [108, 17, 214, 41]); R('title', [106, 52, 372, 98]);
      R('common', [26, 129, 472, 159]);
      R('headM', [26, 165, 78, 195]); R('m1', [26, 203, 252, 231]); R('m2', [26, 234, 167, 262]);
      R('headS', [387, 165, 443, 195]); R('s1', [387, 203, 630, 231]); R('s2', [387, 234, 575, 262]);
      R('mE', [26, 445, 222, 474]); R('mU1', [26, 481, 230, 508]); R('mU2', [26, 511, 152, 538]);
      R('sE', [387, 445, 585, 474]); R('sN1', [387, 481, 605, 508]); R('sN2', [387, 511, 600, 538]);
      // ── 전동기 그림에서 움직일 부분(원본은 숨기고 위에 다시 그린다)
      R('coil0', [138, 312, 268, 423], { hide: true, filter: o => isPath(o) && ((o.stroke === '#6a767c' && o.sw > 5) || o.stroke === '#f4f4ed') });
      R('cur0', [138, 312, 268, 423], { hide: true, filter: o => isPath(o) && o.stroke === '#a44c44' && o.sw > 2.2 });
      R('force0', [138, 290, 268, 395], { hide: true, filter: o => isPath(o) && o.stroke === '#3f7a62' && o.sw > 2.2 });
      R('arcs', [150, 264, 256, 411], { filter: o => isPath(o) && o.stroke === '#3f7a62' });
      R('curPtr', [130, 312, 160, 336], { filter: o => isPath(o) && o.stroke === '#a44c44' && o.sw < 1.2 });
      R('wireArr', [115, 417, 209, 423], { filter: o => isPath(o) && o.stroke === '#a44c44' });
      R('lblCur', [86, 291, 117, 317]); R('lblB', [255, 392, 320, 416]);
      R('lblFd', [96, 391, 136, 415]); R('lblFu', [254, 271, 294, 295]);
      // ── 스피커 그림에서 움직일 부분
      R('spkCoil0', [483, 327, 512, 373], { hide: true, filter: o => isPath(o) && o.stroke === '#a44c44' });
      R('spkCone0', [505, 285, 605, 415], { hide: true, filter: o => isPath(o) && o.stroke === '#252d31' });
      R('spkArr0', [515, 345, 580, 355], { hide: true, filter: o => isPath(o) && o.stroke === '#a44c44' });
      R('spkArc0', [618, 276, 686, 424], { hide: true, filter: o => isPath(o) && o.stroke === '#3f7a62' });
      R('lMag', [423, 410, 457, 435]); R('lCoil', [483, 410, 514, 435]); R('lCone', [564, 410, 609, 435]); R('lSound', [657, 410, 687, 435]);

      // ── 나타나는 때
      show('lblB', 0.15, 0.25); show('wireArr', T.on, 0.2, 'fade'); show('lblCur', 0.5, 0.25); show('curPtr', 0.55, 0.3, 'draw');
      show('lblFd', 0.85, 0.2); show('lblFu', 0.95, 0.2);
      show('arcs', 1.35, 0.7, 'draw');
      show('m1', 1.9, 0.7); show('m2', 2.8, 0.5);
      show('lMag', 4.7, 0.2); show('lCoil', 4.85, 0.2); show('lCone', 5.0, 0.25); show('lSound', 5.55, 0.2);
      show('s1', 5.3, 0.8); show('s2', 6.2, 0.6);
      show('badge', 7.2, 0.2); show('chapter', 7.25, 0.3); show('title', 7.35, 0.5); show('common', 7.6, 0.7);
      show('headM', 7.3, 0.3); show('headS', 7.4, 0.3);
      show('mE', 7.9, 0.4); show('sE', 8.0, 0.4); show('mU1', 8.2, 0.4); show('mU2', 8.45, 0.3); show('sN1', 8.25, 0.45); show('sN2', 8.5, 0.4);
      ['coil0', 'cur0', 'force0', 'spkCoil0', 'spkCone0', 'spkArr0', 'spkArc0'].forEach(n => show(n, T.swap, 0.15, 'fade'));

      M.camera([{ t: 0, v: [180, 322, 310] }, { t: T.pan0, v: [180, 322, 310] }, { t: T.pan1, v: [543, 322, 310] },
        { t: T.out0, v: [543, 322, 310] }, { t: T.out1, v: [372.05, 297.64, 744.095] }]);

      // ── 다시 그리는 요소
      S = {};
      const g = S.motor = M.el('g', {});
      const round = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      S.coilO = M.el('path', Object.assign({ stroke: '#6a767c', 'stroke-width': 5.428 }, round), g);
      S.coilI = M.el('path', Object.assign({ stroke: '#f4f4ed', 'stroke-width': 2.95 }, round), g);
      S.dots = []; for (let i = 0; i < 22; i++) S.dots.push(M.el('circle', { r: 1.3, fill: '#d2402f' }, g));
      S.wdots = []; for (let i = 0; i < 4; i++) S.wdots.push(M.el('circle', { r: 1.5, fill: '#d2402f' }, g));
      S.cur = [0, 1].map(() => M.el('path', Object.assign({ stroke: '#a44c44', 'stroke-width': 2.36 }, round), g));
      S.force = [0, 1].map(() => M.el('path', Object.assign({ stroke: '#3f7a62', 'stroke-width': 2.36 }, round), g));

      const sp = S.spk = M.el('g', {});
      S.spkMove = M.el('g', {}, sp);
      M.el('rect', { x: 484.2, y: 329, width: 26.6, height: 42, fill: 'none', stroke: '#a44c44', 'stroke-width': 1.26 }, S.spkMove);
      [489.8, 496.8, 503.8].forEach(x => M.el('path', { d: `M${x} 330.4V369.6`, stroke: '#a44c44', 'stroke-width': 0.91, 'stroke-linecap': 'round', fill: 'none' }, S.spkMove));
      M.el('path', { d: 'M510.8 329L600.4 289.8V410.2L510.8 371Z', fill: 'none', stroke: '#252d31', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, S.spkMove);
      const arr = { fill: 'none', stroke: '#a44c44', 'stroke-width': 1.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      S.arrR = M.el('path', Object.assign({ d: M.arrowD(536, 350, 578, 350, 5.6, 0.48) }, arr), sp);
      S.arrL = M.el('path', Object.assign({ d: M.arrowD(536, 350, 517.8, 350, 5.6, 0.48) }, arr), sp);
      S.waves = []; for (let i = 0; i < 6; i++) S.waves.push(M.el('path', { fill: 'none', stroke: '#3f7a62', 'stroke-width': 1.12, 'stroke-linecap': 'round' }, sp));

      const first = M.R.title.list.reduce((a, b) => (a.i < b.i ? a : b)).el;
      S.band = M.band([[108, 69.5], [369, 68], [368.2, 88.6], [108.8, 89.6]], '#b0e98d', first);

      M.hud.innerHTML =
        '<div class="chip" id="swChip"><span class="sw"><i id="swKnob"></i></span><span id="swTxt"></span></div>' +
        '<div class="chip" id="acChip"><span>전류 방향</span><svg viewBox="0 0 150 50"><path id="acL" d="M70 25H12M27 11L12 25L27 39"/><path id="acR" d="M80 25H138M123 11L138 25L123 39"/></svg></div>';
      S.sw = document.getElementById('swChip'); S.knob = document.getElementById('swKnob'); S.swTxt = document.getElementById('swTxt');
      S.ac = document.getElementById('acChip'); S.acL = document.getElementById('acL'); S.acR = document.getElementById('acR');
    },

    frame(M, t) {
      const { prog, clamp, lerp, ease } = M;
      const swap = 1 - prog(t, T.swap, 0.15);

      // ── 전동기
      const th = look(TH, t), c = Math.cos(th), s = Math.sin(th);
      const cur = Math.tanh(5 * c), on = prog(t, T.on, 0.15);
      const ex = [A * c, -A * s], e = [c, -s];
      const P = (sg, f) => [C.x + sg * ex[0] + f * DV.x, C.y + sg * ex[1] + f * DV.y];
      const Af = [C.x + DV.x, C.y + DV.y];
      const g1 = [Af[0] + U1 * ex[0], Af[1] + U1 * ex[1]], g2 = [Af[0] + U2 * ex[0], Af[1] + U2 * ex[1]];
      const w = 0.5 + 0.5 * Math.tanh(6 * c);
      const lead = (g, d, wl) => {
        const p = LEFT.map((v, i) => lerp(RIGHT[i], v, wl)), E = [lerp(E2[0], E1[0], wl), lerp(E2[1], E1[1], wl)];
        return { c1: [g[0] + p[0] * d[0], g[1] + p[0] * d[1]], c2: [g[0] + p[1] * d[0], g[1] + p[1] * d[1] + p[2]], K: [g[0] + p[3] * d[0], g[1] + p[3] * d[1] + p[4]], E };
      };
      const la = lead(g1, e, w), lb = lead(g2, [-e[0], -e[1]], 1 - w);
      const f2 = p => p[0].toFixed(2) + ' ' + p[1].toFixed(2);
      const corner = (prev, q, next, r = 7) => {
        const u1 = Math.hypot(prev[0] - q[0], prev[1] - q[1]), u2 = Math.hypot(next[0] - q[0], next[1] - q[1]);
        const a = [q[0] + (prev[0] - q[0]) * r / u1, q[1] + (prev[1] - q[1]) * r / u1], b = [q[0] + (next[0] - q[0]) * r / u2, q[1] + (next[1] - q[1]) * r / u2];
        return `L${f2(a)}Q${f2(q)} ${f2(b)}`;
      };
      const q1 = P(-1, 1), q2 = P(-1, -1), q3 = P(1, -1), q4 = P(1, 1);
      const d = `M${f2(la.E)}L${f2(la.K)}C${f2(la.c2)} ${f2(la.c1)} ${f2(g1)}` + corner(g1, q1, q2) + corner(q1, q2, q3) + corner(q2, q3, q4) + corner(q3, q4, g2) +
        `L${f2(g2)}C${f2(lb.c1)} ${f2(lb.c2)} ${f2(lb.K)}L${f2(lb.E)}`;
      S.coilO.setAttribute('d', d); S.coilI.setAttribute('d', d);

      const len = S.coilI.getTotalLength(), gap = 24, ph = ((look(FL, t) % gap) + gap) % gap, da = on * Math.abs(cur) * swap;
      S.dots.forEach((dot, i) => {
        const pos = i * gap + ph;
        if (pos > len - 2 || da < 0.02) { dot.style.opacity = 0; return; }
        const p = S.coilI.getPointAtLength(pos);
        dot.setAttribute('cx', p.x.toFixed(2)); dot.setAttribute('cy', p.y.toFixed(2)); dot.style.opacity = da;
      });
      const pha = look(FLA, t);
      S.wdots.forEach((dot, i) => {
        const x0 = i < 2 ? 112.6 : 179.8, span = i < 2 ? 30.7 : 31.9;
        dot.setAttribute('cx', (x0 + ((pha + (i % 2) * span / 2) % span)).toFixed(2)); dot.setAttribute('cy', 427.5); dot.style.opacity = da;
      });

      const grow = prog(t, 0.72, 0.3, ease.out), curIn = prog(t, 0.5, 0.2);
      [-1, 1].forEach((sg, i) => {
        const mid = [C.x + sg * ex[0], C.y + sg * ex[1]];
        const fy = -sg * cur * grow;                     // 아래가 +
        S.force[i].setAttribute('d', M.arrowD(mid[0] - 3, mid[1] - 25 * fy, mid[0] - 3, mid[1] + 46 * fy));
        S.force[i].style.opacity = clamp(Math.abs(fy) * 1.6 - 0.25) * swap;
        const dir = -sg * cur;                           // +면 뒤쪽으로 흐름
        const a = dir > 0 ? [0.70, -0.47] : [-0.58, 0.59];
        S.cur[i].setAttribute('d', M.arrowD(mid[0] + a[0] * DV.x, mid[1] + a[0] * DV.y, mid[0] + a[1] * DV.x, mid[1] + a[1] * DV.y));
        S.cur[i].style.opacity = clamp(Math.abs(cur) * 1.6 - 0.3) * curIn * swap;
      });
      S.coilO.style.opacity = S.coilI.style.opacity = swap;

      // ── 스피커
      const tau = t - T.spk0, env = prog(t, T.spk0, 0.35) * (1 - prog(t, T.wstop, 0.45));
      const dx = tau > 0 ? 3.2 * env * Math.sin(TAU * F * tau) : 0;
      S.spkMove.setAttribute('transform', `translate(${dx.toFixed(3)},0)`);
      const right = Math.cos(TAU * F * tau) > 0;
      S.arrR.style.opacity = lerp(1, right ? 1 : 0.22, env) * swap; S.arrL.style.opacity = lerp(1, right ? 0.22 : 1, env) * swap;
      S.arrR.setAttribute('stroke-width', lerp(1.4, right ? 2.1 : 1.4, env)); S.arrL.setAttribute('stroke-width', lerp(1.4, right ? 1.4 : 2.1, env));
      S.spkMove.style.opacity = swap;
      let phi = -1;
      if (tau > 0) { const u = clamp(t - T.wstop, 0, 0.5); phi = F * (Math.min(t, T.wstop) - T.spk0) + F * u - F * u * u; }
      const j0 = Math.floor(phi);
      S.waves.forEach((wv, i) => {
        const j = j0 - i, x = 609 + 16.8 * (phi - j);
        const op = j < 0 || phi < 0 ? 0 : clamp((x - 609) / 8) * (1 - clamp((x - 656) / 16));
        wv.style.opacity = op * swap;
        if (op <= 0) return;
        const h = 43.4 + (x - 621.4) * (14 / 16.8);
        wv.setAttribute('d', `M${x.toFixed(2)} ${(350 - h).toFixed(2)}C${(x + 28).toFixed(2)} ${(350 - 0.55 * h).toFixed(2)} ${(x + 28).toFixed(2)} ${(350 + 0.55 * h).toFixed(2)} ${x.toFixed(2)} ${(350 + h).toFixed(2)}`);
      });

      S.band.set(prog(t, T.band, 0.5, ease.io));

      // ── 조절 막대
      const k = prog(t, T.on - 0.14, 0.2, ease.io);
      S.knob.style.transform = `translateX(${(46 * k).toFixed(1)}px)`;
      S.knob.style.background = k > 0.5 ? '#a44c44' : '#6a767c';
      S.swTxt.textContent = k > 0.5 ? '전류 흐름' : '전류 끊김';
      S.sw.style.opacity = 1 - prog(t, T.pan0 - 0.15, 0.3);
      S.ac.style.opacity = prog(t, T.pan1 - 0.05, 0.25) * (1 - prog(t, T.out0 - 0.1, 0.3));
      S.acR.style.opacity = right ? 1 : 0.2; S.acL.style.opacity = right ? 0.2 : 1;
    }
  });
})();
