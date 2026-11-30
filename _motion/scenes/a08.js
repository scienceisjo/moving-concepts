/* 동물과 에너지 8쪽 · 동맥·모세혈관·정맥
   적혈구가 동맥(박동) → 모세혈관(한 줄로, 천천히) → 정맥(판막 사이로)으로 흐른다.
   모세혈관에서 산소는 조직세포로, 이산화 탄소는 세포에서 혈액으로(카드 화살표 그대로). */
(function () {
  const T = { pan0: 3.5, pan1: 4.4, out0: 6.6, out1: 7.5, calm: 7.7, fade: 8.0, swap: 8.6 };
  const VA = 105, VC = 40, VV = 78;            // 동맥 > 정맥 > 모세혈관 (pt/s)
  const PA = 0.55, W = 2 * Math.PI * 1.25;      // 박동: 1초에 1.25번
  const DT = 0.12, E0 = -14;                    // 적혈구가 들어오는 간격
  const X0 = 30, XJ = 178.6, YJ = 216.1;        // 동맥 시작, 모세혈관 갈림점
  const VX0 = 435.1, VX1 = 590.3;               // 정맥 구간
  const RICH = [[220, 90, 69], [243, 164, 147]], POOR = [[125, 53, 80], [183, 112, 136]];
  let S = null;

  const P = t => t + PA / W * Math.sin(W * t);  // 박동하는 시계(빨라졌다 느려졌다)
  const Pinv = y => { let t = y; for (let k = 0; k < 10; k++) t -= (P(t) - y) / (1 + PA * Math.cos(W * t)); return t; };
  const smooth = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const mix = (c0, c1, u) => 'rgb(' + c0.map((v, i) => Math.round(v + (c1[i] - v) * u)).join(',') + ')';

  // 카드 좌표(pt)로 바꾸는 행렬, 원본 선을 점으로 뽑기, 원본을 over 에 똑같이 복제
  const toCard = (M, node) => M.card.getScreenCTM().inverse().multiply(node.getScreenCTM());
  function sampleEl(M, el, n) {
    const m = toCard(M, el), L = el.getTotalLength(), pts = [];
    for (let i = 0; i <= n; i++) { const p = el.getPointAtLength(L * i / n); pts.push([m.a * p.x + m.c * p.y + m.e, m.b * p.x + m.d * p.y + m.f]); }
    return pts;
  }
  function cloneTo(M, list, parent) {
    const g = M.el('g', {}, parent);
    list.slice().sort((a, b) => a.i - b.i).forEach(o => {
      const m = toCard(M, o.el.parentNode);
      const w = M.el('g', { transform: `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})` }, g);
      const c = o.el.cloneNode(true); c.style.opacity = ''; c.removeAttribute('clip-path'); w.appendChild(c);
    });
    return g;
  }
  // 점 목록을 따라가는 길(거리 → 점, 방향)
  function track(pts) {
    const L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts, L, len: L[L.length - 1] };
  }
  function at(tr, s) {
    const { pts, L } = tr;
    s = Math.max(0, Math.min(tr.len, s));
    let lo = 0, hi = L.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (L[mid] <= s) lo = mid; else hi = mid; }
    const a = pts[lo], b = pts[hi], u = (s - L[lo]) / ((L[hi] - L[lo]) || 1);
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0])];
  }
  // 속도가 다른 구간을 이어 붙인 길: 나이(초) → 점
  function timed(segs) {
    const pts = [], tt = [];
    segs.forEach(([p, v]) => p.forEach((q, j) => {
      if (!pts.length) { pts.push(q); tt.push(0); return; }
      if (j === 0 && Math.hypot(q[0] - pts[pts.length - 1][0], q[1] - pts[pts.length - 1][1]) < 1e-6) return;
      const prev = pts[pts.length - 1];
      tt.push(tt[tt.length - 1] + Math.hypot(q[0] - prev[0], q[1] - prev[1]) / v); pts.push(q);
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

  // 동맥 가운데 선(카드의 빨간 화살표 선을 따른다)
  const artY = x => (x < 117.6 ? 216.8 + (214 - 216.8) * (x - 47.5) / 70.1 : 214 + (YJ - 214) * Math.min(1, (x - 117.6) / 61));
  const veinY = x => 216.1 + 0.7 * (x - VX0) / 150;
  const valve = x => 1 - 0.7 * smooth(470, 486, x) * (1 - smooth(500, 514, x));   // 판막 사이로 모여 지나감

  Motion.scene({
    id: 'a08', duration: 9, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      // 동맥 벽(채움·선)과 그 안의 화살표: 원본을 숨기고 복제해서 박동시킨다
      R('art0', [40, 185, 202, 245], { hide: true, filter: isPath });
      M.autoText();
      M.show('art0', T.swap, 0.05, 'fade');

      const VA_ = [234, 244.5, 392], VB_ = [436, 244.5, 392];
      M.camera([{ t: 0, v: VA_ }, { t: T.pan0, v: VA_ }, { t: T.pan1, v: VB_ }, { t: T.out0, v: VB_ }, { t: T.out1, v: M.FULL }]);

      // 모세혈관 세 갈래(위·가운데·아래)를 원본 선에서 뽑는다
      const capEl = [];
      for (const o of M.els) {
        if (!isPath(o) || o.hasFill || Math.abs(o.x0 - XJ) > 2 || o.x1 < 430 || o.h > 60) continue;
        if (o.stroke === '#b37d70' || o.stroke === '#a35746') capEl.push(o);
      }
      capEl.sort((a, b) => a.cy - b.cy);
      const caps = capEl.map(o => { let p = sampleEl(M, o.el, 160); if (p[0][0] > p[p.length - 1][0]) p = p.reverse(); return track(p); });

      S = { caps, g: M.el('g', {}) };
      S.art = cloneTo(M, M.R.art0.list.filter(o => o.h >= 10), S.g);      // 동맥 벽(바깥·안쪽, 채움·선)
      S.arrow = cloneTo(M, M.R.art0.list.filter(o => o.h < 10), S.g);     // 동맥 속 화살표

      // 이산화 탄소: 아래 세포 → 화살표 → 혈액(가운데 갈래) → 정맥
      const co2Tip = [340.2, 235.3];
      S.co2Path = timed([
        [[[326.6, 263], [328.8, 254.4], co2Tip], 22],
        [bez(co2Tip, [343.6, 229.6], [347, YJ], [358, YJ], 20), 32],
        [[[358, YJ], [VX0, YJ]], VC],
        [[[VX0, YJ], [VX1 + 2, veinY(VX1 + 2)]], VV]
      ]);
      // 산소: 모세혈관 → 화살표 → 위 조직세포
      S.o2Path = timed([[[[289.1, 190.6], [305.4, 171.5], [311.5, 156.5]], 24]]);

      const rnd = M.rng(808);
      S.rbc = [];
      for (let i = 0; E0 + i * DT < T.fade + 0.6; i++) {
        const e = E0 + i * DT, b = [1, 0, 2][i % 3], t1 = Pinv(P(e) + (XJ - X0) / VA), t2 = t1 + caps[b].len / VC;
        const g = M.el('g', {}, S.g);
        S.rbc.push({ e, b, t1, t2, t3: t2 + (VX1 + 4 - VX0) / VV, lane: (rnd() * 2 - 1) * 5.8, vl: (rnd() * 2 - 1) * 9, g,
          body: M.el('ellipse', { rx: 3.3, ry: 2.15 }, g), core: M.el('ellipse', { rx: 1.55, ry: 0.85 }, g) });
      }
      S.co2 = [];
      for (let k = 0, e = 0.5; e < 7.6; k++, e += 0.8) S.co2.push({ e, vl: (rnd() * 2 - 1) * 5, el: M.el('circle', { r: 2.1, fill: '#a35746', stroke: '#fff7f2', 'stroke-width': 0.5 }, S.g) });
      S.o2 = [];
      for (let e = 0.15; e < 7.9; e += 0.65) S.o2.push({ e, el: M.el('circle', { r: 2.3, fill: '#f4fbf6', stroke: '#28695f', 'stroke-width': 1.15 }, S.g) });
    },

    frame(M, t) {
      const { prog, clamp } = M;
      const fade = 1 - prog(t, T.fade, 0.5);
      const amp = 1 - prog(t, T.calm, 0.4);

      // 동맥 벽 박동(가운데 선을 기준으로 위아래로 살짝 부푼다)
      const beat = Math.pow(0.5 + 0.5 * Math.cos(W * (t - 0.06)), 2);
      const sy = 1 + 0.055 * beat * amp;
      S.art.setAttribute('transform', `translate(0 ${YJ - 1}) scale(1 ${sy.toFixed(4)}) translate(0 ${-(YJ - 1)})`);
      const showClone = t < T.swap + 0.06 ? 1 : 0;
      S.art.style.opacity = S.arrow.style.opacity = showClone;

      // 적혈구
      for (const r of S.rbc) {
        if (t < r.e || t > r.t3 || fade <= 0) { r.g.style.opacity = 0; continue; }
        let x, y, ang = 0, ox = 1, op = 1;
        if (t < r.t1) {
          x = X0 + VA * (P(t) - P(r.e));
          y = artY(x) + r.lane * clamp((XJ - x) / 34);
          op = clamp((x - 45) / 8);
        } else if (t < r.t2) {
          const cap = S.caps[r.b], s = VC * (t - r.t1), p = at(cap, s);
          x = p[0]; y = p[1]; ang = p[2];
          ox = 1 - smooth(0.3, 0.72, s / cap.len);
        } else {
          const s = VV * (t - r.t2);
          x = VX0 + s; y = veinY(x) + r.vl * clamp(s / 30) * valve(x);
          ox = 0; op = 1 - clamp((x - 579) / 10);
        }
        r.g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(ang * 180 / Math.PI).toFixed(1)})`);
        r.body.setAttribute('fill', mix(POOR[0], RICH[0], ox));
        r.core.setAttribute('fill', mix(POOR[1], RICH[1], ox));
        r.g.style.opacity = (op * fade).toFixed(3);
      }
      // 이산화 탄소
      for (const c of S.co2) {
        const a = t - c.e;
        if (a < 0 || a > S.co2Path.dur) { c.el.style.opacity = 0; continue; }
        const p = atT(S.co2Path, a);
        const y = p[0] > VX0 ? p[1] + c.vl * clamp((p[0] - VX0) / 30) * valve(p[0]) : p[1];
        c.el.setAttribute('cx', p[0].toFixed(2)); c.el.setAttribute('cy', y.toFixed(2));
        c.el.style.opacity = (clamp(a / 0.25) * (1 - clamp((p[0] - 580) / 10)) * fade).toFixed(3);
      }
      // 산소
      for (const o of S.o2) {
        const a = t - o.e;
        if (a < 0 || a > S.o2Path.dur) { o.el.style.opacity = 0; continue; }
        const p = atT(S.o2Path, a);
        o.el.setAttribute('cx', p[0].toFixed(2)); o.el.setAttribute('cy', p[1].toFixed(2));
        o.el.style.opacity = (clamp(a / 0.2) * (1 - clamp((a - (S.o2Path.dur - 0.4)) / 0.4)) * fade).toFixed(3);
      }
    }
  });
})();
