/* 동물과 에너지 18쪽 · 혈액과 오줌 비교 (2026-11-30 새 카드)
   왼쪽 작은 콩팥단위로 혈액 알갱이가 흐른다. 알갱이가 (가) → (나) → (다) 지점을 지날 때 그 지점과 표의 같은 열이 차례로 밝아진다.
   (가) 혈액: 적혈구·단백질·포도당·물·요소가 다 있다.
   (나) 여과액: 적혈구·단백질은 토리에서 혈관에 남아 보먼주머니로 오지 않는다.
   (다) 오줌: 포도당은 모두, 물은 대부분, 요소는 일부만 재흡수되어 혈관으로 돌아간다. 물이 빠진 세뇨관 아래쪽에서 요소 알갱이가 촘촘해진다(진해짐).
   알갱이 색은 표의 물질 이름 색과 같다(혈구·단백질 산호색, 포도당 초록, 물 파랑, 요소 갈색).
   열 밝힘은 표 머리 칠 바로 위(글·선 아래)에 끼워 넣어 글자를 가리지 않는다. 그림 좌표는 카드 900×720(묶음 0.75 배). */
(function () {
  const T = { o1: 7.5, o2: 8.3, stop: 6.0, fade: 7.7 };
  const V = { ves: 120, glom: 55, filt: 40, tub1: 72, tub2: 30, cross: 80 };
  const DT = 0.24, E0 = -5;
  const PAT = ['R', 'G', 'W', 'U', 'P', 'W', 'G', 'U', 'R', 'W', 'U', 'G'];
  let S = null;

  function timed(segs) {
    const pts = [], tt = [];
    segs.forEach(([p, v]) => p.forEach(q => {
      if (!pts.length) { pts.push(q); tt.push(0); return; }
      const a = pts[pts.length - 1], d = Math.hypot(q[0] - a[0], q[1] - a[1]);
      if (d < 1e-6) return;
      tt.push(tt[tt.length - 1] + d / v); pts.push(q);
    }));
    return { pts, tt, dur: tt[tt.length - 1] };
  }
  function atT(tp, a) {
    const { pts, tt } = tp;
    a = Math.max(0, Math.min(tp.dur, a));
    let lo = 0, hi = tt.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tt[m] <= a) lo = m; else hi = m; }
    const p = pts[lo], q = pts[hi], u = (a - tt[lo]) / ((tt[hi] - tt[lo]) || 1);
    return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, Math.atan2(q[1] - p[1], q[0] - p[0])];
  }
  const sample = (el, s0, s1, n) => [...Array(n + 1)].map((_, i) => { const p = el.getPointAtLength(s0 + (s1 - s0) * i / n); return [p.x, p.y]; });
  const hexD = r => [...Array(6)].map((_, i) => (i ? 'L' : 'M') + (r * Math.cos(i * Math.PI / 3 + Math.PI / 6)).toFixed(2) + ' ' + (r * Math.sin(i * Math.PI / 3 + Math.PI / 6)).toFixed(2)).join('') + 'Z';
  const win = (t, a, b, fi = 0.35, fo = 0.4) => Motion.clamp((t - a) / fi) * Motion.clamp((b - t) / fo);

  Motion.scene({
    id: 'a18', duration: 9.4, fps: 30,

    setup(M) {
      M.autoText({ badge: false });
      const VV = [255, 259, 450];
      M.camera([{ t: 0, v: VV }, { t: T.o1, v: VV }, { t: T.o2, v: M.FULL }]);
      S = { p: [], hl: [] };

      // ── 표의 열·칸 밝힘: 표 머리 칠 바로 위에 끼워 넣는다(글과 선은 그 위에 그대로 보인다)
      const head = M.els.find(o => o.tag === 'path' && o.fill === '#f6e3d8');
      const NS = 'http://www.w3.org/2000/svg';
      let after = head.el;
      const hl = (x0, y0, x1, y1, color, a, b) => {
        const r = document.createElementNS(NS, 'rect');
        M.set(r, { x: x0 * 0.75, y: y0 * 0.75, width: (x1 - x0) * 0.75, height: (y1 - y0) * 0.75, fill: color, opacity: 0 });
        after.parentNode.insertBefore(r, after.nextSibling); after = r;
        S.hl.push({ el: r, a, b });
      };
      hl(441, 141, 504, 383, '#f6d4c3', 0.3, 2.5);                 // (가) 열
      hl(506, 141, 569, 383, '#f6d4c3', 2.3, 4.6);                 // (나) 열
      hl(506, 195, 569, 235, '#efb595', 2.8, 4.6);                 // (나) 혈구·단백질 없음
      hl(571, 141, 634, 383, '#f6d4c3', 4.5, 7.35);                // (다) 열
      hl(571, 237, 634, 277, '#efb595', 5.0, 7.35);                // (다) 포도당 없음
      hl(571, 321, 634, 383, '#efb595', 5.8, 7.35);                // (다) 요소 진해짐

      const root = S.root = M.el('g', { transform: 'scale(0.75)' });
      // 세 지점의 빛
      S.spot = [[96, 182, 0.3, 2.5], [175, 236, 2.3, 4.6], [175, 492, 4.5, 7.35]].map(([x, y, a, b]) =>
        ({ el: M.el('circle', { cx: x, cy: y, r: 17, fill: '#f6d4c3', opacity: 0 }, root), a, b }));

      const glom = M.el('path', { d: 'M157 200 C158 214 162 222 169 222 C176 222 175 211 169 211 C163 211 164 227 174 228 C185 229 187 214 181 209 C175 205 172 219 181 222 C189 224 193 213 193 200', fill: 'none', stroke: 'none' }, root);
      const gL = glom.getTotalLength();
      const IN = [[36, 182], [143, 182], [153, 186], [157, 200]];
      const OUT = [[193, 200], [197, 186], [207, 182], [269, 182], [281, 186], [285, 198]];
      const GL = sample(glom, 0, gL, 30), gHalf = sample(glom, 0, gL * 0.5, 15);
      const drop = [gHalf[gHalf.length - 1], [175, 232], [175, 242]];
      const R = {
        blood: timed([[IN, V.ves], [GL, V.glom], [OUT.concat([[285, 540]]), V.ves]]),
        reabs: timed([[IN, V.ves], [gHalf, V.glom], [drop, V.filt], [[[175, 242], [175, 330]], V.tub1], [[[175, 330], [285, 330]], V.cross], [[[285, 330], [285, 540]], V.ves]]),
        urine: timed([[IN, V.ves], [gHalf, V.glom], [drop, V.filt], [[[175, 242], [175, 330]], V.tub1], [[[175, 330], [175, 528]], V.tub2]])
      };
      const look = {
        R: g => { M.el('ellipse', { rx: 4.4, ry: 3, fill: '#e9a091', stroke: '#a35746', 'stroke-width': 1 }, g); M.el('ellipse', { rx: 1.9, ry: 1.1, fill: '#f6c5b7' }, g); },
        P: g => { M.el('circle', { r: 4.4, fill: '#f6dcd3', stroke: '#a35746', 'stroke-width': 1.1 }, g); M.el('path', { d: 'M-2.1 -0.8Q0 -2.5 2.1 -0.8M-1.9 1.2Q0 2.9 2 1.1', fill: 'none', stroke: '#a35746', 'stroke-width': 0.8, 'stroke-linecap': 'round' }, g); },
        G: g => { M.el('path', { d: hexD(3.6), fill: '#d8ebe3', stroke: '#28695f', 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, g); },
        U: g => { M.el('circle', { r: 2.9, fill: '#f0d68a', stroke: '#966e2f', 'stroke-width': 1.1 }, g); },
        W: g => { M.el('circle', { r: 2.1, fill: '#d4e8f2', stroke: '#386c88', 'stroke-width': 0.9 }, g); }
      };
      const pg = M.el('g', {}, root);
      let nW = 0, nU = 0;
      for (let i = 0; E0 + i * DT < T.stop; i++) {
        const k = PAT[i % PAT.length];
        let route;
        if (k === 'R' || k === 'P') route = R.blood;                        // 여과되지 않음
        else if (k === 'G') route = R.reabs;                                 // 모두 재흡수
        else if (k === 'W') route = (nW++ % 4 === 3) ? R.urine : R.reabs;   // 대부분 재흡수
        else route = (nU++ % 2 === 1) ? R.reabs : R.urine;                   // 요소: 일부만 재흡수
        const g = M.el('g', {}, pg); look[k](g);
        S.p.push({ e: E0 + i * DT, route, g, rot: k === 'R' });
      }

    },

    frame(M, t) {
      const { prog, clamp } = M;
      const fade = 1 - prog(t, T.fade, 0.5);
      for (const q of S.p) {
        const a = t - q.e;
        if (a < 0 || a > q.route.dur || fade <= 0) { q.g.style.opacity = 0; continue; }
        const p = atT(q.route, a);
        q.g.style.opacity = (clamp(a / 0.25) * clamp((q.route.dur - a) / 0.25) * fade).toFixed(3);
        q.g.setAttribute('transform', `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)})` + (q.rot ? ` rotate(${(p[2] * 180 / Math.PI).toFixed(1)})` : ''));
      }
      S.hl.forEach(h => { h.el.style.opacity = win(t, h.a, h.b).toFixed(3); });
      S.spot.forEach(h => { h.el.style.opacity = (0.75 * win(t, h.a, h.b)).toFixed(3); });
    }
  });
})();
