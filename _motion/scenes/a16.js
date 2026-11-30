/* 동물과 에너지 16쪽 · 노폐물과 배설계 (2026-11-30 새 카드)
   1) 갈래도: 이산화 탄소·물 알갱이가 제 화살표를 따라 나가고, 단백질 줄에서 암모니아(산호색 점)가 나와 간으로 들어간 뒤
      요소(갈색 육각형)로 바뀌어 콩팥(오줌) 쪽으로 간다. 간은 들어올 때마다 은은히 빛난다.
   2) 콩팥 단면: 혈액(적혈구)이 콩팥동맥으로 들어와 겉질을 돌고 콩팥정맥으로 나간다. 요소는 겉질에서 오줌(노란 방울)이 되어
      콩팥깔때기 → 오줌관으로 내려간다.
   3) 배설계: 양쪽 오줌관으로 오줌이 내려와 방광에 차오르고, 요도로 나가며 방광이 다시 빈다.
   그림은 카드와 같은 900×720 좌표로 그린다(묶음에 0.75 배를 걸어 pt 로 바꾼다). 글과 원본 그림은 건드리지 않는다. */
(function () {
  const T = { a1: 3.9, a2: 4.7, b1: 6.5, b2: 7.3, o1: 9.0, o2: 9.8 };
  let S = null;

  function track(pts) {
    const acc = [0];
    for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const L = acc[acc.length - 1];
    return {
      L, at(s) {
        s = Math.max(0, Math.min(L, s));
        let i = 1; while (i < acc.length - 1 && acc[i] < s) i++;
        const u = (s - acc[i - 1]) / ((acc[i] - acc[i - 1]) || 1);
        return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u];
      }
    };
  }
  const cubic = (a, b, c, d, n = 14) => [...Array(n + 1)].map((_, i) => {
    const u = i / n, v = 1 - u;
    return [v * v * v * a[0] + 3 * v * v * u * b[0] + 3 * v * u * u * c[0] + u * u * u * d[0], v * v * v * a[1] + 3 * v * v * u * b[1] + 3 * v * u * u * c[1] + u * u * u * d[1]];
  });
  const hexD = r => [...Array(6)].map((_, i) => (i ? 'L' : 'M') + (r * Math.cos(i * Math.PI / 3)).toFixed(2) + ' ' + (r * Math.sin(i * Math.PI / 3)).toFixed(2)).join('') + 'Z';

  Motion.scene({
    id: 'a16', duration: 10.3, fps: 30,

    setup(M) {
      M.autoText({ badge: false });
      const VA = [200, 214, 340], VB = [515, 192, 292], VC = [516, 340, 300];
      M.camera([{ t: 0, v: VA }, { t: T.a1, v: VA }, { t: T.a2, v: VB }, { t: T.b1, v: VB }, { t: T.b2, v: VC }, { t: T.o1, v: VC }, { t: T.o2, v: M.FULL }]);

      S = { legs: [] };
      const root = S.root = M.el('g', { transform: 'scale(0.75)' });
      const defs = M.el('defs', {}, root);
      const fl = M.el('filter', { id: 'a16blur', x: '-50%', y: '-50%', width: '200%', height: '200%' }, defs);
      M.el('feGaussianBlur', { stdDeviation: 3.2 }, fl);

      // 간이 빛남(요소로 바꿀 때)
      S.liverGlow = M.el('path', { d: 'M225 312 Q226 297 244 297 Q262 296 274 305 Q280 311 270 317 Q260 323 248 324 Q238 334 229 328 Q222 323 225 312 Z',
        fill: 'none', stroke: '#f2b25c', 'stroke-width': 9, filter: 'url(#a16blur)', opacity: 0 }, root);

      // 방광에 차는 오줌(방광 모양으로 자름)과 방광 테두리
      const BL = 'M568 503 C566 489 620 489 618 503 C619 521 606 532 593 532 C580 532 567 521 568 503 Z';
      const cp = M.el('clipPath', { id: 'a16bl', clipPathUnits: 'userSpaceOnUse' }, defs);
      M.el('path', { d: BL }, cp);
      S.level = M.el('path', { fill: '#f0cf6a', opacity: 0, 'clip-path': 'url(#a16bl)' }, root);
      S.blLine = M.el('path', { d: BL, fill: 'none', stroke: '#a35746', 'stroke-width': 2.2, 'stroke-linejoin': 'round', opacity: 0 }, root);

      const pg = M.el('g', {}, root);
      const mk = {
        co2: () => M.el('circle', { r: 3.6, fill: '#a35746', stroke: '#fff', 'stroke-width': 1 }, pg),
        h2o: () => M.el('circle', { r: 3.2, fill: '#6fa3c4', stroke: '#fff', 'stroke-width': 1 }, pg),
        nh3: () => M.el('circle', { r: 3.6, fill: '#894833', stroke: '#fff', 'stroke-width': 1 }, pg),
        urea: () => M.el('path', { d: hexD(4.4), fill: '#f0d68a', stroke: '#966e2f', 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, pg),
        rbc: () => M.el('ellipse', { rx: 3.4, ry: 2.3, fill: '#e9a091', stroke: '#a35746', 'stroke-width': 0.9 }, pg),
        drop: () => M.el('circle', { r: 3.1, fill: '#f0cf6a', stroke: '#966e2f', 'stroke-width': 0.9 }, pg)
      };
      // 다리 하나: 한 알갱이가 길 하나를 t0~t1 동안 간다(앞뒤로 흐려지며 나타나고 사라짐)
      const leg = (kind, pts, t0, t1, fi = 0.08, fo = 0.08) => S.legs.push({ el: mk[kind](), tr: track(pts), t0, t1, fi, fo });

      // 1) 갈래도 — 이산화 탄소 · 물
      [0.15, 0.6, 1.05].forEach(e => {
        leg('co2', [[192, 233], [218, 233]], e, e + 0.28);
        leg('co2', [[316, 233], [405, 233]], e + 0.5, e + 1.15);
      });
      [0.35, 0.8, 1.25].forEach(e => {
        leg('h2o', [[192, 237], [218, 265]], e, e + 0.3);
        leg('h2o', [[252, 268], [405, 268]], e + 0.42, e + 1.32);
      });
      // 단백질 → 암모니아 → (간) → 요소 → 콩팥
      S.liverAt = [];
      [0.95, 1.4, 1.85, 2.3].forEach(e => {
        leg('nh3', [[103, 317], [135, 317]], e, e + 0.36, 0.1, 0.1);
        leg('nh3', [[206, 317], [234, 317]], e + 0.56, e + 0.82, 0.08, 0.12);
        S.liverAt.push(e + 0.82);
        leg('urea', [[266, 317], [294, 317]], e + 1.06, e + 1.32, 0.12, 0.08);
        leg('urea', [[342, 317], [405, 317]], e + 1.48, e + 2.0, 0.08, 0.12);
      });

      // 2) 콩팥 단면 — 혈액은 콩팥동맥으로 들어와 겉질을 돌아 콩팥정맥으로
      const inP = [[512, 230], [632, 230], [652, 226], [676, 214], [694, 201]];
      const outP = [[694, 212], [676, 226], [652, 240], [632, 244], [512, 244]];
      for (let e = 3.7; e <= 6.0; e += 0.17) leg('rbc', inP.concat(outP), e, e + 2.3, 0.15, 0.15);
      // 요소는 겉질에서 오줌이 되어 깔때기 → 오줌관
      const urP = [[694, 206], [678, 230], [656, 247], [636, 256]].concat(cubic([632, 257], [626, 275], [624, 300], [624, 334]));
      for (let e = 4.3, k = 0; e <= 5.9; e += 0.32, k++) {
        leg('urea', inP, e, e + 1.15, 0.12, 0.1);
        leg('drop', urP, e + 1.1, e + 2.75, 0.12, 0.25);
      }

      // 3) 배설계 — 양쪽 오줌관 → 방광 → 요도
      const L = [[547, 409], [551, 419], [561, 417]].concat(cubic([561, 417], [574, 440], [578, 468], [582, 497]), [[585, 508]]);
      const R = [[639, 409], [635, 419], [625, 417]].concat(cubic([625, 417], [612, 440], [608, 468], [604, 497]), [[601, 508]]);
      for (let e = 6.55, k = 0; e <= 7.85; e += 0.13, k++) leg('drop', k % 2 ? R : L, e, e + 1.15, 0.12, 0.15);
      for (let e = 8.5; e <= 9.15; e += 0.11) leg('drop', [[593, 532], [593, 566]], e, e + 0.42, 0.06, 0.16);
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      for (const g of S.legs) {
        if (t < g.t0 || t > g.t1) { g.el.style.opacity = 0; continue; }
        const u = (t - g.t0) / (g.t1 - g.t0), p = g.tr.at(u * g.tr.L);
        g.el.setAttribute('transform', `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)})`);
        g.el.style.opacity = (clamp((t - g.t0) / g.fi) * clamp((g.t1 - t) / g.fo)).toFixed(3);
      }
      // 간: 암모니아가 들어올 때마다 은은히 빛남
      let glow = 0;
      S.liverAt.forEach(a => { const x = (t - a) / 0.45; if (x > 0 && x < 1) glow = Math.max(glow, Math.sin(Math.PI * x)); });
      S.liverGlow.style.opacity = (0.75 * glow).toFixed(3);
      // 방광: 차오르다가 요도로 나가며 빈다
      const lv = 0.55 * (ease.io(prog(t, 7.15, 1.3)) - ease.io(prog(t, 8.5, 0.85)));
      const y0 = 489, y1 = 532, h = (y1 - y0) * lv;
      if (h > 0.2) {
        const top = y1 - h, w = 0.8 * Math.sin(t * 6) * clamp(h / 5);
        S.level.setAttribute('d', `M560 ${y1 + 2}V${(top + w).toFixed(2)}Q593 ${(top - 2 * w).toFixed(2)} 626 ${(top + w).toFixed(2)}V${y1 + 2}Z`);
        S.level.style.opacity = 0.9; S.blLine.style.opacity = 1;
      } else { S.level.style.opacity = 0; S.blLine.style.opacity = 0; }
    }
  });
})();
