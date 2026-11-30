/* 식물과 에너지 7쪽 · 광합성량과 환경요인 (세 그래프를 차례로 긋는다) */
(function () {
  // 그래프는 카드 그림과 같은 900×720 좌표로 그린다(묶음에 0.7086588 배를 걸어 pt 로 바꾼다).
  // 곡선 식은 카드 원본과 같다: 빛·이산화 탄소는 올라가다 z=0.69 부터 일정, 온도는 꼭대기 뒤 내려감.
  const K = 50;
  const sat = z => Math.sin(Math.min(z / 0.69, 1) * Math.PI / 2);
  const hill = z => Math.sin(Math.PI * Math.pow(z, 1.36)) * 0.9 + 0.065;
  const G = '#47744c', RD = '#a25a40';
  const GR = [
    { x: 77, f: sat, col: G, dots: [220, 262] },
    { x: 350, f: sat, col: G, dots: [493, 535] },
    { x: 623, f: hill, col: RD, peak: [739.2, 285.36] }
  ];
  const T = {
    draw: [[0.1, 1.25], [2.55, 1.25], [5.0, 1.25]],   // 곡선 긋기 [시작, 걸리는 시간]
    emph: [1.4, 3.85],                                  // 평평한 구간 강조
    dash: [6.3, 0.35], fall: 6.45,                      // 온도: 꼭대기 점선, 내려가는 부분 강조
    swap: 7.7
  };
  // 확대 화면: 제목부터 '증가 → …'까지, 옆 그래프의 축이 걸리지 않는 폭
  const V = [[124, 238.15, 240], [318.5, 238.15, 240], [513.5, 238.15, 240]];
  let S = null;

  const pts = g => { const p = []; for (let k = 0; k <= K; k++) { const z = k / K; p.push([g.x + 4 + 187 * z, 378 - 96 * g.f(z)]); } return p; };
  const f2 = n => n.toFixed(2);
  const poly = (p) => 'M' + p.map(q => f2(q[0]) + ' ' + f2(q[1])).join('L');
  // 가로로 고르게(요인이 일정하게 커지듯) u 만큼 그은 곡선과 그 끝점
  function partial(p, u) {
    const f = u * K, k = Math.min(K - 1, Math.floor(f)), r = f - k;
    const head = [p[k][0] + (p[k + 1][0] - p[k][0]) * r, p[k][1] + (p[k + 1][1] - p[k][1]) * r];
    return { d: poly(p.slice(0, k + 1).concat([head])), head };
  }

  Motion.scene({
    id: 'p07', duration: 9, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      const own = col => o => isPath(o) && ((o.stroke === col && o.sw > 3) || (o.fill === col && !o.hasStroke));
      // 곡선과 그 위의 점(점선 포함)은 숨기고 다시 그린다
      R('g1', [54, 190, 200, 272], { hide: true, filter: own(G) });
      R('g2', [246, 190, 394, 272], { hide: true, filter: own(G) });
      R('g3', [440, 195, 590, 272], { hide: true, filter: own(RD) });
      M.autoText();
      ['g1', 'g2', 'g3'].forEach(n => M.show(n, T.swap, 0.1, 'fade'));

      M.camera([{ t: 0, v: V[0] }, { t: 2.0, v: V[0] }, { t: 2.65, v: V[1] }, { t: 4.45, v: V[1] }, { t: 5.1, v: V[2] },
        { t: 6.9, v: V[2] }, { t: 7.6, v: M.FULL }]);

      const ref = M.R.g1.list.find(o => o.stroke === G);
      const tf = (ref && ref.el.getAttribute('transform')) || 'matrix(.7086588,0,0,.7086588,0,0)';
      S = { root: M.el('g', { transform: tf }), gr: [] };
      const line = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      GR.forEach((g, i) => {
        const o = { g, p: pts(g) };
        o.band = M.el('path', Object.assign({ stroke: g.col, 'stroke-width': 12, opacity: 0 }, line), S.root);
        if (g.dots) {
          o.level = M.el('path', Object.assign({ stroke: g.col, 'stroke-width': 1.6, 'stroke-dasharray': '2.5 6' }, line), S.root);
          o.band.setAttribute('d', `M${g.dots[0] - 7} 282H${g.x + 191}`);
        } else {
          o.band.setAttribute('d', poly(o.p.slice(30)));
          o.vdash = M.el('path', Object.assign({ stroke: g.col, 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }, line), S.root);
        }
        o.curve = M.el('path', Object.assign({ stroke: g.col, 'stroke-width': 3.6 }, line), S.root);
        o.dotEls = (g.dots ? g.dots.map(x => [x, 282, 4.3]) : [[g.peak[0], g.peak[1], 5]])
          .map(d => ({ d, el: M.el('circle', { cx: d[0], cy: d[1], r: 0, fill: g.col }, S.root) }));
        o.halo = M.el('circle', { r: 9, fill: g.col, opacity: 0 }, S.root);
        o.head = M.el('circle', { r: 4.6, fill: g.col, opacity: 0 }, S.root);
        S.gr.push(o);
      });
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      S.root.style.opacity = t < T.swap + 0.1 ? 1 : 0;
      S.gr.forEach((o, i) => {
        const g = o.g, [t0, dur] = T.draw[i];
        const u = prog(t, t0, dur);
        if (u <= 0) { o.curve.setAttribute('d', ''); o.curve.style.opacity = 0; }
        else { o.curve.style.opacity = 1; o.curve.setAttribute('d', u >= 1 ? poly(o.p) : partial(o.p, u).d); }
        // 긋는 펜 끝
        const hv = u > 0 && u < 1 ? 1 : (u >= 1 ? 1 - prog(t, t0 + dur, 0.25) : 0);
        const h = partial(o.p, Math.min(u, 0.9999)).head;
        [o.head, o.halo].forEach(e => { e.setAttribute('cx', f2(h[0])); e.setAttribute('cy', f2(h[1])); });
        o.head.style.opacity = hv; o.halo.style.opacity = 0.22 * hv;
        // 곡선 위의 점: 펜 끝이 지나갈 때 톡 나타남
        o.dotEls.forEach(d => {
          const tp = t0 + dur * (d.d[0] - (g.x + 4)) / 187;
          const k = prog(t, tp, 0.3, ease.back);
          d.el.setAttribute('r', f2(Math.max(0, d.d[2] * k)));
        });
        if (g.dots) {
          // 두 점 높이가 같다: 점선을 세로축까지 긋고, 평평한 구간을 한 번 밝힌다
          const e0 = T.emph[i], fade = 1 - prog(t, e0 + 0.75, 0.3);
          const lu = prog(t, e0, 0.4, ease.io);
          const x1 = g.dots[1], x0 = x1 - (x1 - (g.x + 3)) * lu;
          o.level.setAttribute('d', lu > 0 ? `M${f2(x1)} 282H${f2(x0)}` : '');
          o.level.style.opacity = (lu > 0 ? 0.85 : 0) * fade;
          const bu = prog(t, e0 + 0.05, 0.35, ease.io);
          M.dash(o.band, bu);
          o.band.style.opacity = bu > 0.004 ? 0.26 * fade : 0;
        } else {
          const [d0, dd] = T.dash, du = prog(t, d0, dd, ease.out);
          o.vdash.setAttribute('d', du > 0 ? `M739.2 291.36V${f2(291.36 + (381 - 291.36) * du)}` : '');
          // 꼭대기 뒤 내려가는 부분을 따라 한 번 훑는다
          const bu = prog(t, T.fall, 0.5, ease.io);
          M.dash(o.band, bu);
          o.band.style.opacity = bu > 0.004 ? 0.3 * (1 - prog(t, T.fall + 0.75, 0.35)) : 0;
        }
      });
    }
  });
})();
