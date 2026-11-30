/* 동물과 에너지 15쪽 · 세포호흡과 네 기관계
   포도당(소화계, 초록)과 산소(호흡계, 파랑)가 순환계를 거쳐 근육세포의 마이토콘드리아로 간다.
   둘이 닿을 때마다 세포호흡: 마이토콘드리아가 빛나며 에너지(주황 불꽃)가 나오고 근육세포가 수축한다.
   전체 화면에서 아래 줄의 이산화 탄소 → 허파, 요소 → 콩팥 화살표를 따라 알갱이가 간다. */
(function () {
  const T = { pan0: 3.8, pan1: 4.7, out0: 7.75, out1: 8.65, swap: 8.75, rowA: 7.85, rowB: 8.85 };
  const EV = []; for (let r = 4.4; r <= 7.45; r += 0.43) EV.push(r);   // 세포호흡이 일어나는 때
  const V = 58, VIN = 30;                                                // 운반 / 세포 안 빠르기
  const MITO = [411.5, 207];
  let S = null;

  const toCard = (M, node) => M.card.getScreenCTM().inverse().multiply(node.getScreenCTM());
  function cloneTo(M, list, parent) {
    const g = M.el('g', {}, parent);
    list.slice().sort((a, b) => a.i - b.i).forEach(o => {
      const m = toCard(M, o.el.parentNode);
      const w = M.el('g', { transform: `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})` }, g);
      const c = o.el.cloneNode(true); c.style.opacity = ''; c.removeAttribute('clip-path'); w.appendChild(c);
    });
    return g;
  }
  function timed(segs) {
    const pts = [], tt = [];
    segs.forEach(([p, v]) => p.forEach(q => {
      if (!pts.length) { pts.push(q); tt.push(0); return; }
      const prev = pts[pts.length - 1], d = Math.hypot(q[0] - prev[0], q[1] - prev[1]);
      if (d < 1e-6) return;
      tt.push(tt[tt.length - 1] + d / v); pts.push(q);
    }));
    return { pts, tt, dur: tt[tt.length - 1] };
  }
  function atT(tp, a) {
    const { pts, tt } = tp;
    a = Math.max(0, Math.min(tp.dur, a));
    let lo = 0, hi = tt.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (tt[mid] <= a) lo = mid; else hi = mid; }
    const p = pts[lo], q = pts[hi], u = (a - tt[lo]) / ((tt[hi] - tt[lo]) || 1);
    return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  }
  const hexD = r => [...Array(6)].map((_, i) => (i ? 'L' : 'M') + (r * Math.cos(i * Math.PI / 3)).toFixed(2) + ' ' + (r * Math.sin(i * Math.PI / 3)).toFixed(2)).join('') + 'Z';
  const bump = (t, t0, d) => { const u = (t - t0) / d; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u); };

  Motion.scene({
    id: 'a15', duration: 11, fps: 30,

    setup(M) {
      const R = M.region, isP = o => o.tag === 'path';
      R('cell', [362, 166, 476, 243], { hide: true, filter: o => isP(o) && o.w > 8 });
      R('arrIn', [295, 190, 372, 226], { hide: true, filter: isP });
      M.autoText();
      M.show('cell', T.swap, 0.05, 'fade'); M.show('arrIn', T.swap, 0.05, 'fade');

      const VA = [172, 213, 290], VB = [420, 206.5, 304];
      M.camera([{ t: 0, v: VA }, { t: T.pan0, v: VA }, { t: T.pan1, v: VB }, { t: T.out0, v: VB }, { t: T.out1, v: M.FULL }]);

      S = { g: M.el('g', {}) };
      // 근육세포 복제: 몸(수축) 안에 빛, 마이토콘드리아(맥박)
      const cl = M.R.cell.list, mito = cl.filter(o => o.w < 50 && o.cx > 388 && o.cx < 435 && o.cy > 193 && o.cy < 221);
      const body = cl.filter(o => !mito.includes(o));
      S.cellG = M.el('g', {}, S.g);
      cloneTo(M, body, S.cellG);
      const grad = M.el('radialGradient', { id: 'a15glow' }, M.el('defs', {}));
      M.el('stop', { offset: '0.45', 'stop-color': '#f6c35a', 'stop-opacity': 1 }, grad);
      M.el('stop', { offset: '1', 'stop-color': '#f6c35a', 'stop-opacity': 0 }, grad);
      S.glow = M.el('ellipse', { cx: MITO[0], cy: MITO[1], rx: 36, ry: 25, fill: 'url(#a15glow)' }, S.cellG);
      S.mito = cloneTo(M, mito, S.cellG);
      S.arr = cloneTo(M, M.R.arrIn.list, S.g);

      // 포도당·산소 길(순환계 상자 안에서는 글자를 피해 위·아래 띠로 지난다)
      const gPath = timed([[[[108, 152.4], [117.6, 152.4], [144.6, 152.4], [177.9, 188.5], [187, 181.6], [283, 181.6], [293.5, 191.5], [296.9, 196.3], [368.5, 196.3]], V],
        [[[368.5, 196.3], [384, 199.5], [MITO[0] - 6, MITO[1] - 2]], VIN]]);
      const oPath = timed([[[[106, 253], [112, 253], [146.7, 253], [176.5, 233.1], [187, 240.8], [283, 240.8], [293.5, 226], [296.9, 221.1], [368.5, 221.1]], V],
        [[[368.5, 221.1], [385, 216], [MITO[0] + 4, MITO[1] + 3]], VIN]]);
      S.gl = []; S.o2 = [];
      EV.forEach(r => {
        S.gl.push({ e: r - gPath.dur, tp: gPath, el: M.el('path', { d: hexD(2.6), fill: '#d8ebe3', stroke: '#28695f', 'stroke-width': 1.05, 'stroke-linejoin': 'round' }, S.g) });
        S.o2.push({ e: r - oPath.dur, tp: oPath, el: M.el('circle', { r: 2.4, fill: '#eef6fa', stroke: '#386c88', 'stroke-width': 1.15 }, S.g) });
      });
      // 에너지 불꽃: 사건마다 오른쪽으로 셋
      const rnd = M.rng(1515);
      S.spark = [];
      EV.forEach(r => { for (let k = 0; k < 3; k++) {
        const a = -0.5 + k * 0.5 + (rnd() - 0.5) * 0.25;
        S.spark.push({ e: r + 0.05 + k * 0.04, a, d: 46 + rnd() * 16, el: M.el('path', { d: 'M0 -2.6L0.8 -0.8L2.6 0L0.8 0.8L0 2.6L-0.8 0.8L-2.6 0L-0.8 -0.8Z', fill: '#f2a93b', stroke: '#c4761c', 'stroke-width': 0.4, 'stroke-linejoin': 'round' }, S.g) });
      } });
      // 아래 줄: 이산화 탄소 → 허파, 요소 → 콩팥
      S.row = [];
      for (let e = T.rowA; e < T.rowB; e += 0.32) {
        S.row.push({ e, x0: 206.9, x1: 243, el: M.el('circle', { r: 2.5, fill: '#a35746', stroke: '#fff4ef', 'stroke-width': 0.5 }, S.g) });
        S.row.push({ e: e + 0.16, x0: 432.3, x1: 489, el: M.el('circle', { r: 2.5, fill: '#f0d68a', stroke: '#966e2f', 'stroke-width': 0.8 }, S.g) });
      }
    },

    frame(M, t) {
      const { prog, clamp } = M;
      const on = t < T.swap + 0.06 ? 1 : 0;
      // 세포호흡 세기(사건마다 솟았다 가라앉음)
      let pulse = 0, squeeze = 0;
      EV.forEach(r => { pulse = Math.max(pulse, bump(t, r - 0.05, 0.45)); squeeze = Math.max(squeeze, bump(t, r, 0.55)); });
      const sx = 1 - 0.04 * squeeze, sy = 1 + 0.022 * squeeze, cx = 418, cy = 205;
      S.cellG.setAttribute('transform', `translate(${cx} ${cy}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${-cx} ${-cy})`);
      const ms = 1 + 0.12 * pulse;
      S.mito.setAttribute('transform', `translate(${MITO[0]} ${MITO[1]}) scale(${ms.toFixed(4)}) translate(${-MITO[0]} ${-MITO[1]})`);
      S.glow.style.opacity = (0.55 * pulse).toFixed(3);
      S.cellG.style.opacity = S.arr.style.opacity = on;

      const run = list => list.forEach(q => {
        const a = t - q.e;
        if (a < 0 || a > q.tp.dur) { q.el.style.opacity = 0; return; }
        const p = atT(q.tp, a);
        q.el.setAttribute('transform', `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)})`);
        q.el.style.opacity = (clamp(a / 0.25) * clamp((q.tp.dur - a) / 0.22)).toFixed(3);
      });
      run(S.gl); run(S.o2);
      for (const s of S.spark) {
        const a = t - s.e, d = 0.7;
        if (a < 0 || a > d) { s.el.style.opacity = 0; continue; }
        const u = a / d, r = 10 + s.d * (1 - Math.pow(1 - u, 2));
        s.el.setAttribute('transform', `translate(${(MITO[0] + 8 + Math.cos(s.a) * r).toFixed(2)} ${(MITO[1] + Math.sin(s.a) * r * 0.62).toFixed(2)}) rotate(${(u * 90).toFixed(1)})`);
        s.el.style.opacity = (clamp(a / 0.08) * (1 - clamp((u - 0.55) / 0.45))).toFixed(3);
      }
      for (const q of S.row) {
        const a = t - q.e, d = (q.x1 - q.x0) / 40;
        if (a < 0 || a > d) { q.el.style.opacity = 0; continue; }
        q.el.setAttribute('cx', (q.x0 + (q.x1 - q.x0) * a / d).toFixed(2)); q.el.setAttribute('cy', 341.6);
        q.el.style.opacity = (clamp(a / 0.15) * clamp((d - a) / 0.25)).toFixed(3);
      }
    }
  });
})();
