/* 동물과 에너지 13쪽 · 요소의 생성과 배설
   간 속에서 암모니아(빨간 점)가 요소(초록 알갱이)로 바뀌어 화살표를 따라 혈액으로 들어가고, 혈액을 타고 콩팥으로 간다.
   콩팥에서 만들어진 오줌(노란 방울)이 양쪽 오줌관을 따라 방광에 모였다가(차오름) 요도로 나간다. */
(function () {
  const T = { pan0: 3.4, pan1: 4.3, out0: 7.7, out1: 8.6, fade: 8.3 };
  const VU = 70, VR = 46;                    // 요소 / 오줌 빠르기(pt/s)
  const LV = { rise0: 5.4, rise1: 7.05, fall1: 8.05, max: 0.46 };   // 방광 오줌 높이(비율)
  let S = null;

  const toCard = (M, node) => M.card.getScreenCTM().inverse().multiply(node.getScreenCTM());
  const mstr = m => `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})`;
  function sampleEl(M, el, n) {
    const m = toCard(M, el), L = el.getTotalLength(), pts = [];
    for (let i = 0; i <= n; i++) { const p = el.getPointAtLength(L * i / n); pts.push([m.a * p.x + m.c * p.y + m.e, m.b * p.x + m.d * p.y + m.f]); }
    return pts;
  }
  function timed(pts, v) {
    const tt = [0];
    for (let i = 1; i < pts.length; i++) tt.push(tt[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) / v);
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

  Motion.scene({
    id: 'a13', duration: 10, fps: 30,

    setup(M) {
      M.autoText();
      const VA = [183, 237.1, 300], VB = [497.9, 229.1, 280];
      M.camera([{ t: 0, v: VA }, { t: T.pan0, v: VA }, { t: T.pan1, v: VB }, { t: T.out0, v: VB }, { t: T.out1, v: M.FULL }]);

      S = { g: M.el('g', {}) };
      const isP = o => o.tag === 'path';
      // 오줌관(양쪽): 원본 선을 뽑아 끊긴 곳에서 둘로 나눈다
      const ure = M.els.find(o => isP(o) && o.stroke === '#966e2f' && o.w > 50 && o.h > 60);
      const raw = sampleEl(M, ure.el, 400), parts = [[]];
      raw.forEach((p, i) => { if (i && Math.hypot(p[0] - raw[i - 1][0], p[1] - raw[i - 1][1]) > 6) parts.push([]); parts[parts.length - 1].push(p); });
      const ureters = parts.filter(p => p.length > 10).map(p => (p[0][1] > p[p.length - 1][1] ? p.reverse() : p)).sort((a, b) => a[0][0] - b[0][0]);
      // 콩팥 깔때기(짧은 곡선) 두 개
      const pelv = M.els.filter(o => isP(o) && o.stroke === '#966e2f' && o.w < 16 && o.h > 10 && o.h < 20 && o.cy < 200).sort((a, b) => a.cx - b.cx)
        .map(o => { let p = sampleEl(M, o.el, 30); return p; });
      // 깔때기 끝 중 오줌관 시작에 가까운 쪽이 끝이 되게
      S.urine = [0, 1].map(j => {
        const u = ureters[j], pl = pelv[j], s = u[0];
        const d0 = Math.hypot(pl[0][0] - s[0], pl[0][1] - s[1]), d1 = Math.hypot(pl[pl.length - 1][0] - s[0], pl[pl.length - 1][1] - s[1]);
        const pp = d0 < d1 ? pl.slice().reverse() : pl;
        const end = u[u.length - 1];
        return timed(pp.concat(u).concat([[end[0] + (454.5 - end[0]) * 0.35, end[1] + 6]]), VR);
      });
      // 요소 길: 간 → 화살표 → 혈액(화살표를 따라) → 콩팥
      S.ureaPath = timed([[141.7, 187.1], [199.1, 187.1], [212, 188.2], [245.2, 189.9], [360, 189.9], [390.5, 185], [402, 186.5]], VU);

      // 방광: 차오르는 오줌(방광 모양으로 자름) + 테두리를 다시 위에
      const bl = M.els.filter(o => isP(o) && o.cx > 440 && o.cx < 470 && o.cy > 270 && o.cy < 300 && o.w > 40);
      const blFill = bl.find(o => o.fill === '#f6dcd3'), blLine = bl.find(o => o.stroke === '#a35746');
      S.bb = [blFill.x0, blFill.y0, blFill.x1, blFill.y1];
      const defs = M.el('defs', {});
      const cp = M.el('clipPath', { id: 'a13bladder', clipPathUnits: 'userSpaceOnUse' }, defs);
      const cpp = blFill.el.cloneNode(true); cpp.setAttribute('transform', mstr(toCard(M, blFill.el))); cpp.style.opacity = ''; cp.appendChild(cpp);
      S.level = M.el('path', { fill: '#ecc95f', opacity: 0.88, 'clip-path': 'url(#a13bladder)' }, S.g);
      const lw = M.el('g', { transform: mstr(toCard(M, blLine.el.parentNode)) }, S.g);
      S.blLine = blLine.el.cloneNode(true); S.blLine.style.opacity = ''; lw.appendChild(S.blLine);

      // 알갱이
      const rnd = M.rng(1313);
      S.urea = [];
      for (let e = 0.15, k = 0; e < 5.4; e += 0.36, k++) {
        const g = M.el('g', {}, S.g);
        S.urea.push({ e, sx: 82 + rnd() * 40, sy: 176 + rnd() * 30, g,
          nh: M.el('circle', { r: 2.3, fill: '#c0533f', stroke: '#fff4ef', 'stroke-width': 0.45 }, g),
          ur: M.el('path', { d: hexD(2.7), fill: '#d8ebe3', stroke: '#28695f', 'stroke-width': 1.05, 'stroke-linejoin': 'round' }, g) });
      }
      S.drops = [];
      for (let e = 4.55, k = 0; e < 6.75; e += 0.2, k++) S.drops.push({ e, tp: S.urine[k % 2], el: M.el('circle', { r: 1.9, fill: '#f0cf6a', stroke: '#966e2f', 'stroke-width': 0.7 }, S.g) });
      S.out = [];
      for (let e = LV.rise1 + 0.05; e < LV.fall1 - 0.05; e += 0.13) S.out.push({ e, el: M.el('circle', { r: 1.8, fill: '#f0cf6a', stroke: '#966e2f', 'stroke-width': 0.7 }, S.g) });
    },

    frame(M, t) {
      const { prog, clamp, lerp, ease } = M;
      const fade = 1 - prog(t, T.fade, 0.4);
      // 요소: 간 속에서 암모니아 → 요소로 바뀐 뒤 화살표 꼬리까지 가서 길을 따른다
      for (const q of S.urea) {
        const a = t - q.e, conv = 0.55, toTail = 0.6;
        if (a < 0 || fade <= 0) { q.g.style.opacity = 0; continue; }
        let x, y;
        if (a < conv) { x = q.sx; y = q.sy + Math.sin(a * 9) * 0.6; }
        else if (a < conv + toTail) { const u = ease.io((a - conv) / toTail); x = lerp(q.sx, 141.7, u); y = lerp(q.sy, 187.1, u); }
        else { const b = a - conv - toTail; if (b > S.ureaPath.dur) { q.g.style.opacity = 0; continue; } [x, y] = atT(S.ureaPath, b); }
        const c = prog(a, 0.3, 0.35);                     // 암모니아 → 요소
        q.nh.style.opacity = 1 - c; q.ur.style.opacity = c;
        q.ur.setAttribute('transform', `scale(${(0.5 + 0.5 * c).toFixed(3)})`);
        const end = conv + toTail + S.ureaPath.dur;
        q.g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
        q.g.style.opacity = (clamp(a / 0.2) * clamp((end - a) / 0.3) * fade).toFixed(3);
      }
      // 오줌: 콩팥 깔때기 → 오줌관 → 방광
      for (const q of S.drops) {
        const a = t - q.e;
        if (a < 0 || a > q.tp.dur) { q.el.style.opacity = 0; continue; }
        const p = atT(q.tp, a);
        q.el.setAttribute('cx', p[0].toFixed(2)); q.el.setAttribute('cy', p[1].toFixed(2));
        q.el.style.opacity = (clamp(a / 0.25) * clamp((q.tp.dur - a) / 0.3)).toFixed(3);
      }
      // 방광에 차오름 → 요도로 나감
      const lv = LV.max * (ease.io(prog(t, LV.rise0, LV.rise1 - LV.rise0)) - ease.io(prog(t, LV.rise1 + 0.05, LV.fall1 - LV.rise1 - 0.05)));
      const [x0, y0, x1, y1] = S.bb, h = (y1 - y0) * lv;
      if (h > 0.05) {
        const top = y1 - h, wv = 0.9 * Math.sin(t * 5) * clamp(h / 4);
        S.level.setAttribute('d', `M${x0 - 2} ${y1 + 2}V${(top + wv).toFixed(2)}Q${((x0 + x1) / 2).toFixed(2)} ${(top - wv * 2).toFixed(2)} ${x1 + 2} ${(top + wv).toFixed(2)}V${y1 + 2}Z`);
        S.level.style.opacity = 0.88;
      } else S.level.style.opacity = 0;
      S.blLine.style.opacity = t < T.fade ? 1 : 0;
      for (const q of S.out) {
        const a = t - q.e, d = 0.75;
        if (a < 0 || a > d) { q.el.style.opacity = 0; continue; }
        q.el.setAttribute('cx', 454.4); q.el.setAttribute('cy', (299 + 44 * a / d).toFixed(2));
        q.el.style.opacity = (clamp(a / 0.12) * (1 - clamp((a - d + 0.25) / 0.25))).toFixed(3);
      }
    }
  });
})();
