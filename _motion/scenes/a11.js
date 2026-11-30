/* 동물과 에너지 11쪽 · 혈액 (2026-11-30 새 판)
   1) 헤모글로빈 띠: 적혈구가 허파 쪽에서 산소를 붙이고, 혈관을 따라 가다가 조직 쪽에서 산소를 내놓는다.
   2) 표의 그림 칸: 백혈구가 위족을 뻗어 세균을 감싸 삼키고, 혈소판이 상처 틈으로 모여 출혈을 막는다.
   끝에서 다시 그린 것을 원본과 맞바꾼다. 그림은 카드 px(900×720) 좌표로 그리고 0.75 배로 pt 에 맞춘다. */
(function () {
  const K = 0.75;
  const T = { pan0: 4.0, pan1: 4.8, out0: 7.3, out1: 8.2, stop: 8.3, swap: 8.55 };
  // 헤모글로빈 띠(카드 px)
  const X1 = 500, DX = 164, XIN = 448, XOUT = 722, V = 62, T1 = 6.9;   // 끝에서 적혈구 둘이 카드 자리(500, 664)에 멈춘다
  const yAt = x => 522 + (x - X1) * 2 / DX;
  const OFF = [[-12, -12], [1, -15], [14, -11]];                       // 적혈구에 붙은 산소 자리
  const SRC = [[420, 512], [436, 522], [428, 540]];                    // 허파꽈리 안에서 떠나는 산소
  const DST = [[744, 530], [760, 548], [788, 548]];                    // 조직세포 안으로 들어가는 산소
  // 혈소판(카드 px): 모양, 끝 자리(상처 틈), 처음 자리(혈관 속), 닿는 때
  const PLT = [
    ['M0 0l4-3 4 1 1 4-3 3-4-1Z', [99, 420], [60, 404], 4.9],
    ['M0 0l3-4 4 0 2 4-3 3-4 0Z', [107, 425], [80, 414], 5.3],
    ['M0 0l4-2 3 2-1 4-4 1-3-2Z', [100, 428], [128, 402], 5.7],
    ['M0 0l4-2 4 2-1 4-4 1-3-2Z', [108, 414], [144, 417], 6.1],
    ['M0 0l4-2 3 3-2 3-4 0Z', [110, 430], [90, 399], 6.5]
  ];
  const LOOSE = [['M0 0l4-2 3 2-1 4-4 0Z', [70, 407]], ['M0 0l4-3 4 2-1 4-4 1Z', [134, 410]]];
  let S = null;

  // 적혈구가 지나온 거리: T1 뒤로 고르게 느려져 T.stop 에 멈춘다
  const g = t => t < T1 ? t : t < T.stop ? T1 + (t - T1) - (t - T1) * (t - T1) / (2 * (T.stop - T1)) : T1 + (T.stop - T1) / 2;
  const Q = t => V * (g(t) - g(T.stop));

  Motion.scene({
    id: 'a11', duration: 9.2, fps: 30,

    setup(M) {
      const R = M.region, col = (o, list) => list.includes(o.fill) || list.includes(o.stroke);
      // 원본에서 숨겼다가 끝에 되돌릴 것
      R('rbc1', [355, 372, 395, 402], { hide: true, filter: o => col(o, ['#e48a88', '#f2b7af', '#dcecf5', '#bd4c53', '#386c88']) });
      R('rbc2', [480, 372, 530, 404], { hide: true, filter: o => col(o, ['#e48a88', '#f2b7af', '#bd4c53', '#386c88']) });
      R('bacIn', [66, 258, 82, 274], { hide: true, filter: o => col(o, ['#b9cf7a', '#66812f', '#f6f3fa', '#b7a6c4']) });
      R('bacOut', [94, 243, 108, 256], { hide: true, filter: o => col(o, ['#b9cf7a', '#66812f']) });
      R('plt', [48, 300, 110, 328], { hide: true, filter: o => col(o, ['#e8c79c', '#936951']) });
      M.autoText();
      ['rbc1', 'rbc2', 'bacIn', 'bacOut', 'plt'].forEach(n => M.show(n, T.swap, 0.2, 'fade'));

      const VA = [444, 388, 350], VB = [102, 262, 206];
      M.camera([{ t: 0, v: VA }, { t: T.pan0, v: VA }, { t: T.pan1, v: VB }, { t: T.out0, v: VB }, { t: T.out1, v: M.FULL }]);

      S = { root: M.el('g', {}) };
      const px = M.el('g', { transform: `scale(${K})` }, S.root);
      // 적혈구 다섯(한 번에 둘까지 보인다)과 산소
      S.rbc = [0, 1, 2, 3, 4].map(k => {
        const gg = M.el('g', {}, px);
        M.el('ellipse', { cx: 0, cy: 0, rx: 17, ry: 11, fill: '#e48a88', stroke: '#bd4c53', 'stroke-width': 1.8 }, gg);
        M.el('ellipse', { cx: 0, cy: 0, rx: 7.5, ry: 4, fill: '#f2b7af' }, gg);
        const o2 = OFF.map(() => M.el('circle', { r: 4.5, fill: '#dcecf5', stroke: '#386c88', 'stroke-width': 1.5 }, px));
        return { k, g: gg, o2 };
      });
      // 백혈구: 세균, 위족, 먹은 주머니
      S.vac = M.el('circle', { cx: 98.3, cy: 354.9, r: 7.38, fill: '#f6f3fa', stroke: '#b7a6c4', 'stroke-width': 0.82 }, px);
      S.armA = M.el('path', { d: 'M108 343C118 334 132 340 131 351', fill: 'none', stroke: '#886496', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, px);
      S.armB = M.el('path', { d: 'M108 366C118 374 132 370 131 360', fill: 'none', stroke: '#886496', 'stroke-width': 2.2, 'stroke-linecap': 'round' }, px);
      const bac = (w, h) => { const gg = M.el('g', {}, px); M.el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: h / 2, fill: '#b9cf7a', stroke: '#66812f', 'stroke-width': 1.2 }, gg); return gg; };
      S.bacIn = bac(12, 6); S.bacOut = bac(14, 7);
      // 혈소판과 상처로 새는 피
      S.drop = M.el('path', { d: 'M0 -6C3 -2 5 1 5 3A5 5 0 0 1 -5 3C-5 1 -3 -2 0 -6Z', fill: '#bd4c53' }, px);
      const pl = (d) => M.el('path', { d, fill: '#e8c79c', stroke: '#936951', 'stroke-width': 1.1, 'stroke-linejoin': 'round' }, px);
      S.plt = PLT.map(p => ({ p, el: pl(p[0]) }));
      S.loose = LOOSE.map(p => ({ p, el: pl(p[0]) }));
    },

    frame(M, t) {
      const { prog, clamp, lerp, ease } = M;
      const tr = (e, x, y, r) => e.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})` + (r ? ` rotate(${r.toFixed(1)})` : ''));
      const end = 1 - prog(t, T.swap, 0.2);
      S.root.style.opacity = end;

      // ── 1) 적혈구와 산소
      const q = Q(t);
      for (const r of S.rbc) {
        const x = X1 + q + DX * r.k, y = yAt(x);
        const vis = clamp((x - XIN) / 14) * clamp((XOUT - x) / 14);
        r.g.style.opacity = vis; tr(r.g, x, y);
        r.o2.forEach((c, j) => {
          const on = [x + OFF[j][0], y + OFF[j][1]];
          const ua = clamp((x - 452 - 9 * j) / 30), ur = clamp((x - 604 - 6 * j) / 34);
          let p, a;
          if (ur > 0) { const e = ease.io(ur); p = [lerp(on[0], DST[j][0], e), lerp(on[1], DST[j][1], e)]; a = 1 - clamp((ur - 0.7) / 0.3); }
          else { const e = ease.io(ua); p = [lerp(SRC[j][0], on[0], e), lerp(SRC[j][1], on[1], e)]; a = ua > 0 ? clamp(ua / 0.12) : 0; if (ua >= 1) a = vis; }
          c.setAttribute('cx', p[0].toFixed(2)); c.setAttribute('cy', p[1].toFixed(2));
          c.style.opacity = a;
        });
      }

      // ── 2) 백혈구가 세균을 삼킨다
      const u1 = prog(t, 4.5, 1.2, ease.io), u2 = prog(t, 6.0, 0.6, ease.io);
      const bx = lerp(lerp(152, 121, u1), 100, u2), by = lerp(lerp(380, 356, u1), 353, u2);
      const wig = 7 * Math.sin(t * 7) * (1 - u2);
      tr(S.bacIn, bx, by, lerp(15, -25, u2) + wig);
      const arm = prog(t, 5.4, 0.5, ease.out) * (1 - prog(t, 6.15, 0.45, ease.in));
      M.dash(S.armA, arm); M.dash(S.armB, arm);
      S.vac.style.opacity = prog(t, 6.3, 0.3);
      const calm = 1 - prog(t, 6.6, 0.6);
      tr(S.bacOut, 135 + 2.5 * Math.sin(t * 2.3) * calm, 332.5 + 2 * Math.sin(t * 1.7 + 1) * calm, 35 + 14 * Math.sin(t * 5) * calm);

      // ── 3) 혈소판이 상처로 모인다
      S.plt.forEach(({ p, el }) => {
        const u = prog(t, p[3] - 1.1, 1.1, ease.io);
        const x = lerp(p[2][0], p[1][0], u) + 1.5 * Math.sin(t * 3 + p[3]) * (1 - u);
        const y = lerp(p[2][1], p[1][1], u) + 1.5 * Math.cos(t * 2.6 + p[3]) * (1 - u);
        tr(el, x, y);
      });
      S.loose.forEach(({ p, el }, i) => tr(el, p[1][0] + 2 * Math.sin(t * 1.9 + i * 2) * calm, p[1][1] + 1.5 * Math.cos(t * 2.2 + i) * calm));
      const leak = prog(t, 4.3, 0.5) * (1 - prog(t, 5.9, 0.9, ease.io));
      const drip = (t * 0.9) % 1;
      S.drop.style.opacity = leak;
      tr(S.drop, 106, 431 + 6 * drip);
      S.drop.setAttribute('transform', S.drop.getAttribute('transform') + ` scale(${(0.6 + 0.5 * drip) * (0.4 + 0.6 * leak)})`);
    }
  });
})();
