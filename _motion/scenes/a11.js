/* 동물과 에너지 11쪽 · 허파와 조직의 기체 교환
   산소(파랑): 허파꽈리 → 혈액 → (혈액을 타고) → 조직세포.
   이산화 탄소(빨강): 조직세포 → 혈액 → (혈액을 타고) → 허파꽈리. 카드의 화살표를 그대로 따라간다. */
(function () {
  const T = { pan0: 3.3, pan1: 4.2, out0: 6.4, out1: 7.3, fade: 7.9 };
  const VD = 30, VB = 62;               // 벽을 건너는 빠르기, 혈액을 타고 가는 빠르기(pt/s)
  const EVERY = 0.62;                   // 알갱이가 나오는 간격(초)
  let S = null;

  const toCard = (M, node) => M.card.getScreenCTM().inverse().multiply(node.getScreenCTM());
  function sampleEl(M, el, n) {
    const m = toCard(M, el), L = el.getTotalLength(), pts = [];
    for (let i = 0; i <= n; i++) { const p = el.getPointAtLength(L * i / n); pts.push([m.a * p.x + m.c * p.y + m.e, m.b * p.x + m.d * p.y + m.f]); }
    return pts;
  }
  // 속도가 다른 구간을 이어 붙인 길: 나이(초) → 점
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
  const bez = (p0, p1, p2, p3, n) => [...Array(n + 1)].map((_, i) => {
    const u = i / n, v = 1 - u;
    return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]];
  });

  Motion.scene({
    id: 'a11', duration: 9, fps: 30,

    setup(M) {
      M.autoText();
      const VL = [159, 204.8, 282], VR = [473, 204.8, 282];
      M.camera([{ t: 0, v: VL }, { t: T.pan0, v: VL }, { t: T.pan1, v: VR }, { t: T.out0, v: VR }, { t: T.out1, v: M.FULL }]);

      // 혈관 띠의 위·아래 가장자리(카드의 띠 모양에서 뽑는다)
      const bandEl = M.els.find(o => o.tag === 'path' && o.stroke === '#a35746' && o.w > 400 && o.h > 30);
      const top = {}, bot = {}, mid = bandEl.cy;
      sampleEl(M, bandEl.el, 2400).forEach(([x, y]) => {
        const k = Math.round(x);
        if (y < mid) top[k] = Math.min(top[k] == null ? 1e9 : top[k], y);
        else bot[k] = Math.max(bot[k] == null ? -1e9 : bot[k], y);
      });
      const edge = (tab, x) => { const k = Math.round(x); for (let d = 0; d < 8; d++) { if (tab[k + d] != null) return tab[k + d]; if (tab[k - d] != null) return tab[k - d]; } return 284; };
      const lane = (x0, x1, f) => { const out = [], n = Math.ceil(Math.abs(x1 - x0) / 4); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; out.push([x, f(x)]); } return out; };
      const upY = x => edge(top, x) + 6.2, dnY = x => edge(bot, x) - 6.4;

      // 산소: 허파꽈리 → 아래 화살표 → 혈액(위쪽 줄) → 오른쪽으로 → 위 화살표 → 조직세포
      const o2Lane = lane(150, 424, upY);
      S = { g: M.el('g', {}) };
      S.o2Path = timed([
        [[[135, 180], [138.2, 199.8], [138.2, 256.5]], VD],
        [bez([138.2, 256.5], [138.2, 263.5], [141.5, upY(146)], [150, upY(150)], 10), VD + 10],
        [o2Lane, VB],
        [bez([424, upY(424)], [431.5, upY(430)], [435.8, upY(434) - 1.5], [435.8, 262.9], 10), VD + 10],
        [[[435.8, 262.9], [435.8, 223.9], [451.4, 199.1], [457.5, 186]], VD]
      ]);
      // 이산화 탄소: 조직세포 → 화살표 → 혈액(아래쪽 줄) → 왼쪽으로 → 위 화살표 → 허파꽈리
      const co2Lane = lane(496, 212, dnY);
      S.co2Path = timed([
        [[[496.5, 183], [499.6, 197], [507.4, 216.8], [507.4, 259.4]], VD],
        [bez([507.4, 259.4], [507.4, 276], [505, dnY(500)], [496, dnY(496)], 12), VD + 6],
        [co2Lane, VB],
        [bez([212, dnY(212)], [203, dnY(205)], [199.8, 285], [199.8, 260.8], 12), VD + 6],
        [[[199.8, 260.8], [199.8, 200.6], [197.5, 189]], VD]
      ]);
      const span = S.o2Path.dur + 2;
      S.o2 = []; S.co2 = [];
      for (let e = -span; e < T.fade + 0.5; e += EVERY) {
        S.o2.push({ e, el: M.el('circle', { r: 2.5, fill: '#eef6fa', stroke: '#386c88', 'stroke-width': 1.25 }, S.g) });
        S.co2.push({ e: e + EVERY / 2, el: M.el('circle', { r: 2.3, fill: '#a35746', stroke: '#fff4ef', 'stroke-width': 0.5 }, S.g) });
      }
    },

    frame(M, t) {
      const { prog, clamp } = M;
      const fade = 1 - prog(t, T.fade, 0.5);
      const run = (list, tp) => {
        for (const q of list) {
          const a = t - q.e;
          if (a < 0 || a > tp.dur || fade <= 0) { q.el.style.opacity = 0; continue; }
          const p = atT(tp, a);
          q.el.setAttribute('cx', p[0].toFixed(2)); q.el.setAttribute('cy', p[1].toFixed(2));
          q.el.style.opacity = (clamp(a / 0.3) * clamp((tp.dur - a) / 0.35) * fade).toFixed(3);
        }
      };
      run(S.o2, S.o2Path);
      run(S.co2, S.co2Path);
    }
  });
})();
