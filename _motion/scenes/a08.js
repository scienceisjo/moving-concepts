/* 동물과 에너지 8쪽 · 영양소의 흡수
   융털 확대 그림에서 초록 알갱이(포도당·아미노산)는 융털 벽을 지나 모세혈관으로 들어가
   혈액을 따라 위로(왼쪽 갈래) 올라 끝을 돌아 오른쪽 갈래로 내려가 빠져나가고,
   노란 방울(지방산·모노글리세라이드)은 암죽관으로 들어가 융털 밑동 쪽으로 흘러 나간다.
   끝에서 전체 카드로 빠져나오고, 카드에 그려 둔 알갱이 자리로 돌아간다(끝 장면 = 카드).
   덧그리는 그림은 카드 px(900×720) 좌표로 그리고 묶음에 0.75 를 곱해 pt 로 바꾼다. */
(function () {
  const K = 0.75;
  const G = '#28695f', FF = '#f2dc9b', FS = '#b66b31';
  const CAP = 'M502 476V440C501 360 503 270 512 232C520 200 570 200 578 232C587 270 589 360 588 440V476';
  const VG = 150, VF = 62;                         // 모세혈관 속, 암죽관 속 빠르기(px/s)
  const T = { stop: 4.7, out: [6.2, 7.0], swap: 6.35 };
  let S = null;

  function track(pts) {
    const L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return {
      len: L[L.length - 1], pts, L,
      at(s) {
        s = Math.max(0, Math.min(L[L.length - 1], s));
        let lo = 0, hi = L.length - 1;
        while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= s) lo = m; else hi = m; }
        const u = (s - L[lo]) / ((L[hi] - L[lo]) || 1);
        return [pts[lo][0] + (pts[hi][0] - pts[lo][0]) * u, pts[lo][1] + (pts[hi][1] - pts[lo][1]) * u];
      }
    };
  }

  Motion.scene({
    id: 'a08', duration: 8.4, fps: 30,

    setup(M) {
      const R = M.region, isP = o => o.tag === 'path', small = o => o.w < 9 && o.h < 9;
      // 카드에 그려 둔 알갱이(융털 안 + 바깥): 움직이는 동안 숨기고 끝에서 되돌린다
      R('dotG', [330, 180, 450, 310], { hide: true, filter: o => isP(o) && small(o) && (o.fill === G || o.stroke === '#ffffff') });
      R('dotF', [330, 210, 420, 315], { hide: true, filter: o => isP(o) && small(o) && (o.fill === FF || o.stroke === FS) });
      M.autoText({ badge: false });
      ['dotG', 'dotF'].forEach(n => M.show(n, T.swap, 0.35, 'fade'));

      const V1 = [463, 237.5, 334];
      M.camera([{ t: 0, v: V1 }, { t: T.out[0], v: V1 }, { t: T.out[1], v: M.FULL }]);

      S = { g: M.el('g', { transform: `scale(${K})` }) };
      const g = S.g;
      // 모세혈관 고리를 점으로 뽑는다(카드 px)
      const probe = M.el('path', { d: CAP, fill: 'none', stroke: 'none' }, g);
      const n = 400, Lp = probe.getTotalLength(), pts = [];
      for (let i = 0; i <= n; i++) { const p = probe.getPointAtLength(Lp * i / n); pts.push([p.x, p.y]); }
      pts.push([588, 496]);                                       // 빠져나가는 길(카드의 화살표 끝까지)
      probe.remove();
      S.cap = track(pts);
      const sOf = y => { let best = 0, d = 1e9; S.cap.pts.forEach((p, i) => { if (p[0] < 545 && Math.abs(p[1] - y) < d) { d = Math.abs(p[1] - y); best = S.cap.L[i]; } }); return best; };

      const rnd = M.rng(808);
      // 초록 알갱이: 창자 안 → (초록 화살표 쪽으로) 융털 벽 → 모세혈관 왼쪽 갈래에 들어가 고리를 따라 흐른다
      S.G = [];
      for (let e = -3.4; e < T.stop; e += 0.5) {
        const y0 = 246 + 30 * rnd(), ye = 292 + 46 * rnd();
        const a = { e, x0: 444 + 18 * rnd(), y0, ye, se: sOf(ye), tin: 0.75 + 0.2 * rnd() };
        a.el = M.el('circle', { r: 4.2, fill: G, stroke: '#ffffff', 'stroke-width': 1 }, g);
        S.G.push(a);
      }
      // 노란 방울: 창자 안 → (주황 화살표 쪽으로) 암죽관 → 밑동으로
      S.F = [];
      for (let e = -3.0; e < T.stop; e += 0.62) {
        const a = { e, x0: 444 + 16 * rnd(), y0: 318 + 30 * rnd(), ye: 338 + 34 * rnd(), tin: 0.85 + 0.2 * rnd() };
        a.el = M.el('circle', { r: 4.6, fill: FF, stroke: FS, 'stroke-width': 1.3 }, g);
        S.F.push(a);
      }
    },

    frame(M, t) {
      const { clamp, ease, lerp, prog } = M;
      const fade = 1 - prog(t, T.swap - 0.05, 0.4);
      const sm = u => u * u * (3 - 2 * u);
      S.G.forEach(a => {
        const age = t - a.e;
        if (age < 0) { a.el.style.opacity = 0; return; }
        let x, y, op = 1;
        if (age < a.tin) {                                         // 창자 안에서 융털로
          const u = sm(age / a.tin);
          x = lerp(a.x0, 502, u); y = lerp(a.y0, a.ye, u) - 6 * Math.sin(Math.PI * u);
          op = clamp(age / 0.2);
        } else {                                                   // 혈액을 따라
          const s = a.se + VG * (age - a.tin);
          if (s > S.cap.len) { a.el.style.opacity = 0; return; }
          [x, y] = S.cap.at(s);
          op = clamp((S.cap.len - s) / 12);
        }
        a.el.setAttribute('cx', x.toFixed(2)); a.el.setAttribute('cy', y.toFixed(2));
        a.el.style.opacity = (op * fade).toFixed(3);
      });
      S.F.forEach(a => {
        const age = t - a.e;
        if (age < 0) { a.el.style.opacity = 0; return; }
        let x, y, op = 1;
        if (age < a.tin) {                                         // 모세혈관 그물 사이를 지나 암죽관으로
          const u = sm(age / a.tin);
          x = lerp(a.x0, 545, u); y = lerp(a.y0, a.ye, u) - 5 * Math.sin(Math.PI * u);
          op = clamp(age / 0.2);
        } else {
          x = 545; y = a.ye + VF * (age - a.tin);
          if (y > 498) { a.el.style.opacity = 0; return; }
          op = clamp((498 - y) / 14);
        }
        a.el.setAttribute('cx', x.toFixed(2)); a.el.setAttribute('cy', y.toFixed(2));
        a.el.style.opacity = (op * fade).toFixed(3);
      });
    }
  });
})();
