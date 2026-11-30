/* 전기와 자기 9쪽 · 전기 에너지의 전환과 소비 전력 (난로 990 W = 1초마다 990 J) */
(function () {
  const O = [125, 347];                                   // 화살표가 뻗어 나오는 곳
  const ARR = [
    { name: 'arr1', y: 243, c: '#3f7a62', t: 0.2, rect: [124, 242, 184, 300] },   // 빛
    { name: 'arr2', y: 317, c: '#a44c44', t: 0.55, rect: [124, 315, 184, 348] },  // 열
    { name: 'arr3', y: 391, c: '#345f8b', t: 0.9, rect: [124, 346, 184, 392] },   // 소리
    { name: 'arr4', y: 465, c: '#3f7a62', t: 1.25, rect: [124, 400, 184, 466] }   // 운동
  ];
  const WIRE_Y = [293, 322, 351];
  const WATT = 990;                                       // 난로의 소비 전력(W) = 1초에 쓰는 J
  const T = { pan0: 2.3, pan1: 3.0, on: 3.1, stop: 6.1, cool: 6.15, out0: 6.25, out1: 7.0, swap: 7.3, dotsOff: 7.9, band: 8.2 };
  const SPEED = 105, GAP = 40;
  let S = null;

  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, u) => { const p = hex(a), q = hex(b); return 'rgb(' + p.map((v, i) => Math.round(v + (q[i] - v) * u)).join(',') + ')'; };

  Motion.scene({
    id: 'e09', duration: 10, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      // ── 그림 구역
      ARR.forEach(a => R(a.name, a.rect, { filter: o => isPath(o) && o.stroke === a.c }));
      R('cTxt', [45, 318, 100, 377]);                      // 원 안의 '전기 에너지' (늘 보임)
      R('wire0', [425, 292, 535, 362], { hide: true, filter: o => isPath(o) && o.stroke === '#a44c44' });
      R('lamp0', [536, 383, 546, 393], { hide: true, filter: o => isPath(o) && (o.stroke === '#a44c44' || o.fill === '#a44c44') });
      R('ptr', [556, 317, 580, 337], { filter: o => isPath(o) && o.stroke === '#a44c44' });
      R('div', [370, 133, 372, 525], { big: true, filter: o => o.stroke === '#a7bbae' });
      M.autoText();

      // ── 나타나는 때
      ARR.forEach(a => M.show(a.name, a.t, 0.32, 'draw'));
      M.showText('빛', 0.5, 0.15); M.showText('전등', 0.6, 0.3);
      M.showText('열', 0.85, 0.15); M.showText('난로·다리미', 0.95, 0.3);
      M.showText('소리', 1.2, 0.2); M.showText('스피커', 1.3, 0.3);
      M.showText('운동', 1.55, 0.2); M.showText('세탁기', 1.65, 0.3);
      M.showText('990 W', T.on + 0.3, 0.3); M.showText('난로', T.on + 0.5, 0.2); M.show('ptr', T.on + 0.6, 0.25, 'draw');
      M.showText('1초마다', T.on + 1.1, 0.3); M.showText('990 J', T.on + 1.4, 0.4);
      M.showText('1 W = 1 J/s', T.on + 2.25, 0.5);
      M.show('div', T.out0 + 0.3, 0.5, 'draw');
      M.show('wire0', T.swap, 0.15, 'fade'); M.show('lamp0', T.swap, 0.15, 'fade');
      M.writeRest(T.out0 + 0.6, T.band);

      M.camera([{ t: 0, v: [186, 365, 372] }, { t: T.pan0, v: [186, 365, 372] }, { t: T.pan1, v: [530, 336, 306] },
        { t: T.out0, v: [530, 336, 306] }, { t: T.out1, v: M.FULL }]);

      // ── 덧그리는 요소
      S = { dots: [] };
      ARR.forEach(a => {
        const len = Math.hypot(182 - O[0], a.y - O[1]), n = Math.max(2, Math.round(len / GAP));
        for (let i = 0; i < n; i++) S.dots.push({ a, len, f: i / n, el: M.el('circle', { r: 2.3, fill: a.c }) });
      });

      const f = M.el('filter', { id: 'e09glow', x: '-20%', y: '-300%', width: '140%', height: '700%' });
      M.el('feGaussianBlur', { stdDeviation: 2.4 }, f);
      const g = S.heat = M.el('g', {});
      S.warm = M.el('rect', { x: 420.6, y: 280.6, width: 123.8, height: 92.8, fill: '#ffae5e' }, g);
      const zig = y => { let d = ''; for (let i = 0; i <= 18; i++) d += (i ? 'L' : 'M') + (426 + 6 * i) + ' ' + (y + (i % 2 ? 10 : 0)); return d; };
      const line = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      S.halo = WIRE_Y.map(y => M.el('path', Object.assign({ d: zig(y), stroke: '#ff8a2a', 'stroke-width': 6.5, filter: 'url(#e09glow)' }, line), g));
      S.wire = WIRE_Y.map(y => M.el('path', Object.assign({ d: zig(y), 'stroke-width': 1.8 }, line), g));
      S.lampHalo = M.el('circle', { cx: 541, cy: 388, r: 6.5, fill: '#ff8a2a', filter: 'url(#e09glow)' }, g);
      S.lamp = M.el('circle', { cx: 541, cy: 388, r: 4, 'stroke-width': 1 }, g);

      S.band = M.bandBehind('1 W = 1 J/s', '#b0e98d');

      M.hud.innerHTML = '<div class="chip" id="eChip"><span>시간</span><b id="eSec">0.0</b><span>초</span><i></i><span>쓴 에너지</span><b id="eJ">0</b><span>J</span></div>';
      S.chip = document.getElementById('eChip'); S.sec = document.getElementById('eSec'); S.J = document.getElementById('eJ');
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;

      // ── 전기 에너지가 네 갈래로 나가는 알갱이
      const dotsOn = 1 - prog(t, T.dotsOff, 0.3);
      for (const d of S.dots) {
        const birth = d.a.t + 0.12 + ((1 - d.f) % 1) * d.len / SPEED;
        if (t < birth || dotsOn <= 0) { d.el.style.opacity = 0; continue; }
        let u = ((t - d.a.t - 0.12) * SPEED / d.len + d.f) % 1;
        const s = u * (d.len - 5);
        d.el.setAttribute('cx', (O[0] + (182 - O[0]) * s / d.len).toFixed(2));
        d.el.setAttribute('cy', (O[1] + (d.a.y - O[1]) * s / d.len).toFixed(2));
        d.el.style.opacity = clamp(s / 9) * clamp((d.len - 5 - s) / 12) * dotsOn;
      }

      // ── 난로: 켜면 열선이 달아오른다
      const swap = 1 - prog(t, T.swap, 0.15);
      const on = prog(t, T.on, 0.2);
      const heat = prog(t, T.on + 0.2, 0.9, ease.out) * (1 - prog(t, T.cool, 0.9, ease.io));
      const flick = heat * (0.9 + 0.1 * Math.sin(t * 19) * Math.sin(t * 7.3));
      const hot = mix('#a44c44', '#f0512c', heat);
      const wireCol = on < 1 ? mix('#9aa3a7', '#a44c44', on) : hot;
      S.wire.forEach(w => { w.setAttribute('stroke', wireCol); w.setAttribute('stroke-width', (1.8 + 0.5 * heat).toFixed(2)); });
      S.halo.forEach(h => { h.style.opacity = 0.75 * flick; });
      S.warm.style.opacity = 0.2 * flick;
      S.lamp.setAttribute('fill', on < 1 ? mix('#fffcf7', '#a44c44', on) : hot);
      S.lamp.setAttribute('stroke', on < 1 ? mix('#6a767c', '#a44c44', on) : hot);
      S.lampHalo.style.opacity = 0.8 * flick;
      S.heat.style.opacity = swap;

      // ── 시계와 쓴 에너지: 에너지(J) = 소비 전력(W) × 시간(초)
      const sec = clamp(t - T.on, 0, T.stop - T.on);
      const secQ = Math.floor(sec * 10 + 1e-6) / 10;              // 화면의 시계와 숫자가 늘 맞도록 0.1초 단위
      S.sec.textContent = secQ.toFixed(1);
      S.J.textContent = Math.round(WATT * secQ);
      const whole = Math.floor(sec + 1e-6), since = sec - whole;
      const bump = whole >= 1 ? 1 - clamp(since / 0.28) : 0;
      S.J.style.transform = `scale(${(1 + 0.16 * bump).toFixed(3)})`;
      S.chip.style.opacity = prog(t, T.pan1 - 0.1, 0.25) * (1 - prog(t, T.out0 - 0.05, 0.3));

      S.band.set(prog(t, T.band, 0.45, ease.io));
    }
  });
})();
