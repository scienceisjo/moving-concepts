/* 별과 우주 12쪽 · 대폭발에서 지금의 우주까지
   원 하나가 카드의 네 단계를 차례로 지나가며 커지고 식는다. 지나간 자리에는 카드의 원본 그림이 남는다. */
(function () {
  const TAU = Math.PI * 2, CY = 270;
  const ST = [{ x: 70, r: 11 }, { x: 245, r: 28 }, { x: 443, r: 45 }, { x: 649, r: 61 }];   // 카드에 그려진 네 단계의 원
  const ARW = [[90, 205], [282, 388], [496, 576]];                                           // 단계 사이 화살표
  const T = { dep: [0.9, 2.4, 4.7], land: [1.9, 3.5, 5.9], grow: 6.0, sw4: 6.7, out0: 6.8, out1: 7.6,
    spiral: 8.0, ell: 8.4, irr: 8.8, swS: 10.6, swE: 9.4, swI: 9.9, band: 9.6 };
  // 4단계 그림 속 은하·별(c4)이 3단계 그림에서는 어디에(c3), 몇 배 크기로(s3) 그려져 있는가
  const OBJ = [
    { c4: [634, 256], c3: [430, 257], s3: 0.786, born: 3.8, gal: true },
    { c4: [670, 281], c3: [453, 286], s3: 0.75, born: 4.0, gal: true },
    { c4: [628, 289], c3: null, s3: 1, born: 6.05, gal: true },          // 3단계에는 없던 은하
    { c4: [649, 284], c3: [438, 285], s3: 1, born: 3.55 },
    { c4: [657, 244], c3: [462, 254], s3: 1, born: 3.68 }
  ];
  const PULSE = [6.0, 6.3, 9.6, 9.9], BURST = [0.1, 0.32];
  let S = null;

  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, u) => { const p = hex(a), q = hex(b); return 'rgb(' + p.map((v, i) => Math.round(v + (q[i] - v) * u)).join(',') + ')'; };
  // 원본 요소를 그대로 베껴 묶음으로 만든다. 묶음을 c 를 축으로 옮기고 돌리고 키운다
  function clone(M, list, parent) {
    const g = M.el('g', {}, parent);
    list.forEach(o => { const c = o.el.cloneNode(true); c.removeAttribute('clip-path'); c.removeAttribute('style'); g.appendChild(c); });
    return g;
  }
  const pose = (g, c, p, s, rot) => g.setAttribute('transform',
    `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)}) rotate(${(rot || 0).toFixed(2)}) scale(${Math.max(s, 0.0001).toFixed(4)}) translate(${-c[0]} ${-c[1]})`);

  Motion.scene({
    id: 's12', duration: 11.5, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      const blue = o => isPath(o) && (o.stroke === '#325579' || o.fill === '#325579');
      const inUni = o => isPath(o) && (o.stroke === '#325579' || o.fill === '#325579' || o.stroke === '#8e4c48' || o.fill === '#8e4c48');
      // ── 그림 구역(원본은 숨겼다가 움직이는 원이 지나간 뒤에 나타낸다)
      R('c1', [66, 266, 74, 274], { hide: true, filter: o => isPath(o) && (o.fill === '#f8c59e' || o.stroke === '#a44c44') });
      R('c2', [241, 266, 249, 274], { hide: true, filter: blue });
      R('c3', [439, 266, 447, 274], { hide: true, filter: blue });
      R('c4', [645, 266, 653, 274], { hide: true, filter: blue });
      R('in3', [400, 227, 486, 313], { hide: true, filter: inUni });
      R('in4', [590, 211, 708, 329], { hide: true, filter: inUni });
      ARW.forEach((a, i) => R('a' + i, [a[0] - 2, 264, a[1] + 2, 276], { hide: true, filter: o => isPath(o) && o.stroke === '#8e4c48' }));
      R('spiral', [128, 458, 180, 500], { hide: true, filter: blue });
      R('ell', [334, 458, 402, 500], { hide: true, filter: blue });
      R('irr', [560, 454, 616, 500], { hide: true, filter: blue });
      R('hr', [26, 398, 718, 402], { big: true, filter: o => o.stroke === '#8e4c48' });
      M.autoText();

      // ── 나타나는 때 (원본은 움직이는 그림이 그 자리에 닿기 0.02초 전에 켠다)
      const on = (n, t) => show(n, t - 0.02, 0.01, 'fade');
      on('c1', T.dep[0]); on('c2', T.land[0]); on('c3', T.land[1]); on('c4', T.land[2]);
      on('a0', T.land[0]); on('a1', T.land[1]); on('a2', T.land[2]);
      on('in3', T.dep[2]); on('in4', T.sw4);
      on('spiral', T.swS); on('ell', T.swE); on('irr', T.swI);
      M.showText('뜨겁고', 0.4, 0.3); M.showText('초기 상태', 0.62, 0.22);
      M.showText('팽창하면서', 1.95, 0.25); M.showText('온도 하강', 2.15, 0.22);
      M.showText('별과 은하', 4.05, 0.25); M.showText('형성', 4.28, 0.12);
      M.showText('현재도', 5.95, 0.18); M.showText('팽창 중!', 6.15, 0.25);
      show('hr', 7.45, 0.4, 'draw');
      M.showText('외부 은하', 7.6, 0.45);
      M.showText('나선 은하', T.spiral + 0.3, 0.25); M.showText('타원 은하', T.ell + 0.3, 0.25); M.showText('불규칙 은하', T.irr + 0.3, 0.3);
      M.writeRest(6.9, 7.9);

      M.camera([{ t: 0, v: [160, 296, 320] }, { t: T.dep[1], v: [160, 296, 320] }, { t: T.land[1], v: [436, 296, 320] },
        { t: T.dep[2], v: [436, 296, 320] }, { t: T.land[2], v: [547, 292, 394] }, { t: T.out0, v: [547, 292, 394] }, { t: T.out1, v: M.FULL }]);

      // ── 다시 그리는 요소
      S = {};
      const line = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      S.halo = M.el('circle', { cy: CY, fill: '#f8c59e' });
      S.burst = BURST.map(() => M.el('circle', Object.assign({ cy: CY, cx: ST[0].x, stroke: '#a44c44', 'stroke-width': 0.9 }, line)));
      S.pulse = PULSE.map(() => M.el('circle', Object.assign({ cy: CY, cx: ST[3].x, stroke: '#325579', 'stroke-width': 1 }, line)));
      S.arw = ARW.map(() => M.el('path', Object.assign({ stroke: '#8e4c48', 'stroke-width': 1.5 }, line)));
      S.circle = M.el('circle', { cy: CY, 'stroke-width': 1.4 });
      S.liveG = M.el('g', {});
      OBJ.forEach(o => { o.list = []; });
      M.R.in4.list.forEach(e => {
        let best = OBJ[0], bd = 1e9;
        OBJ.forEach(o => { const d = Math.hypot(e.cx - o.c4[0], e.cy - o.c4[1]); if (d < bd) { bd = d; best = o; } });
        best.list.push(e);
      });
      OBJ.forEach(o => {
        o.g = clone(M, o.list, S.liveG);
        o.strokes = [...o.g.children].filter(c => c.getAttribute('stroke') && c.getAttribute('stroke') !== 'none').map(c => [c, parseFloat(c.getAttribute('stroke-width'))]);
      });

      // 외부 은하 세 종류
      S.spiral = clone(M, M.R.spiral.list);
      const byW = {}; M.R.ell.list.forEach(o => { const k = Math.round(o.w); (byW[k] = byW[k] || []).push(o); });
      S.ell = Object.keys(byW).map(Number).sort((a, b) => a - b).map(k => clone(M, byW[k]));
      const byC = {}; M.R.irr.list.forEach(o => { const k = Math.round(o.cx) + '_' + Math.round(o.cy); (byC[k] = byC[k] || { c: [o.cx, o.cy], w: o.w, list: [] }).list.push(o); });
      S.irr = Object.values(byC).sort((a, b) => (b.w - a.w) || (a.c[0] - b.c[0])).map(p => ({ c: p.c, g: clone(M, p.list) }));

      S.band = M.bandBehind('팽창 중!', '#f8c59e');
    },

    frame(M, t) {
      const { prog, clamp, lerp, ease } = M;

      // ── 움직이는 원: 어느 구간(seg)을 얼마나(u) 갔는가
      let seg = -1, u = 0, x = ST[0].x, r = ST[0].r, moving = false;
      for (let i = 0; i < 3; i++) if (t >= T.dep[i]) {
        seg = i; u = ease.io(clamp((t - T.dep[i]) / (T.land[i] - T.dep[i]))); moving = t < T.land[i];
        x = lerp(ST[i].x, ST[i + 1].x, u); r = lerp(ST[i].r, ST[i + 1].r, u);
      }
      const first = seg < 0, popk = prog(t, 0.03, 0.4, ease.back);
      if (first) r = ST[0].r * (0.4 + 0.6 * popk);        // 첫 장면부터 작은 점이 보인다
      const cool = first ? 0 : seg === 0 ? u : 1;          // 0 뜨거움 → 1 식음
      M.set(S.circle, { cx: x.toFixed(2), r: Math.max(r, 0.01).toFixed(2), stroke: mix('#a44c44', '#325579', clamp((cool - 0.1) / 0.7)),
        fill: '#f8c59e', 'fill-opacity': (1 - clamp((cool - 0.05) / 0.85)).toFixed(3) });
      S.circle.style.opacity = first || moving ? 1 : 0;
      M.set(S.halo, { cx: x.toFixed(2), r: (Math.max(r, 0.01) * (1.6 + 0.12 * Math.sin(TAU * 1.6 * t))).toFixed(2) });
      S.halo.style.opacity = 0.4 * (0.5 + 0.5 * clamp(popk)) * (1 - clamp(cool / 0.4));
      S.burst.forEach((b, i) => {
        const e = prog(t, BURST[i], 0.6, ease.out);
        b.setAttribute('r', (11 + 22 * e).toFixed(2)); b.style.opacity = t > BURST[i] && e < 1 ? 0.7 * (1 - e) : 0;
      });

      // ── 화살표: 원의 뒤를 따라 길어진다
      S.arw.forEach((a, i) => {
        if (seg !== i || !moving) { a.style.opacity = 0; return; }
        const tip = clamp(x - r - 9, ARW[i][0], ARW[i][1]);
        a.setAttribute('d', M.arrowD(ARW[i][0], CY, tip, CY, 7, 0.48)); a.style.opacity = clamp((tip - ARW[i][0] - 3) / 8);
      });

      // ── 원 안의 별과 은하: 3단계에서 생기고, 4단계로 가며 사이가 벌어진다
      const u3 = ease.io(clamp((t - T.dep[2]) / (T.land[2] - T.dep[2])));
      const lx = lerp(ST[2].x, ST[3].x, u3), g4 = prog(t, T.grow, 0.6, ease.io);
      OBJ.forEach(o => {
        const vis = t >= o.born && t < T.sw4;
        o.g.style.opacity = vis ? 1 : 0;
        if (!vis) return;
        const k = prog(t, o.born, o.gal ? 0.5 : 0.3, o.gal ? ease.out : ease.back);
        const r4 = [o.c4[0] - ST[3].x, o.c4[1] - CY], r3 = o.c3 ? [o.c3[0] - ST[2].x, o.c3[1] - CY] : r4;
        const sz = lerp(o.s3, 1, g4);
        pose(o.g, o.c4, [lx + lerp(r3[0], r4[0], u3), CY + lerp(r3[1], r4[1], u3)], sz * k, o.gal ? 140 * (1 - k) : 0);
        o.strokes.forEach(([c, w]) => c.setAttribute('stroke-width', (w / sz).toFixed(3)));
      });

      // ── 지금도 팽창 중: 4단계 원에서 옅은 테두리가 퍼져 나간다
      S.pulse.forEach((p, i) => {
        const e = prog(t, PULSE[i], 0.75, ease.out);
        p.setAttribute('r', (61 + 13 * e).toFixed(2)); p.style.opacity = t > PULSE[i] && e < 1 ? 0.55 * (1 - e) : 0;
      });

      // ── 외부 은하
      const kS = prog(t, T.spiral, 0.45, ease.back), uS = prog(t, T.spiral, 2.5);
      S.spiral.style.opacity = t >= T.spiral && t < T.swS ? 1 : 0;
      pose(S.spiral, [154, 479], [154, 479], kS, 250 * (1 - uS) * (1 - uS));     // 각이 줄어든다 = 시계 반대 방향(나선팔이 뒤로 끌린다)
      S.ell.forEach((g, i) => {
        const t0 = T.ell + 0.09 * i;
        g.style.opacity = t >= t0 && t < T.swE ? 1 : 0;
        pose(g, [368, 479], [368, 479], prog(t, t0, 0.35, ease.back));
      });
      S.irr.forEach((p, i) => {
        const t0 = i === 0 ? T.irr : T.irr + 0.22 + 0.07 * i;
        p.g.style.opacity = t >= t0 && t < T.swI ? 1 : 0;
        pose(p.g, p.c, p.c, prog(t, t0, i === 0 ? 0.4 : 0.25, ease.back));
      });

      S.band.set(prog(t, T.band, 0.5, ease.io));
    }
  });
})();
