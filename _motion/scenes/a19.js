/* 동물과 에너지 19쪽 · 세포호흡과 기관계 (2026-11-30 새 카드)
   네 갈래 물질이 차례로 길을 따라간다.
   ① 영양소(초록 육각형): 소화계 → 순환계 → 조직세포의 마이토콘드리아
   ② 산소(파랑): 호흡계 → 순환계 → 마이토콘드리아      (닿을 때마다 마이토콘드리아가 빛난다 = 세포호흡)
   ③ 이산화 탄소(갈색 점): 조직세포 → 순환계 → 호흡계
   ④ 암모니아(산호색 점): 조직세포 → 순환계 → 간에서 요소(노란 육각형)로 → 순환계 → 배설계
   이어서 세포 오른쪽으로 옮겨 가 마이토콘드리아가 크게 빛나고, 에너지 화살표와 다섯 갈래가 차례로 그어지며 쓰임이 하나씩 밝아진다.
   그림 좌표는 카드 900×720(묶음 0.75 배). 글은 그대로, 에너지 화살표·갈래 선만 숨겼다가 그린다. */
(function () {
  const T = { p1: 7.0, p2: 7.8, o1: 9.7, o2: 10.5, eArr: 7.95, fan: 8.35, band: 8.45, bandOff: 9.55 };
  const MITO = [474, 330];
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
  const hexD = r => [...Array(6)].map((_, i) => (i ? 'L' : 'M') + (r * Math.cos(i * Math.PI / 3)).toFixed(2) + ' ' + (r * Math.sin(i * Math.PI / 3)).toFixed(2)).join('') + 'Z';
  const bump = (t, a, d) => { const u = (t - a) / d; return u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u); };

  Motion.scene({
    id: 'a19', duration: 10.9, fps: 30,

    setup(M) {
      const R = M.region, isP = o => o.tag === 'path' && o.stroke === '#b66b31';
      // 에너지 화살표와 다섯 갈래(숨겼다가 그린다)
      R('eArr', [395, 240, 435, 256], { filter: isP });
      [222, 234.75, 247.5, 260.25, 273].forEach((y, i) => R('fan' + i, [505, y - 4, 518, y + 4], { filter: isP }));
      M.autoText({ badge: false });
      M.show('eArr', T.eArr, 0.4, 'draw');
      for (let i = 0; i < 5; i++) M.show('fan' + i, T.fan + 0.18 * i, 0.28, 'draw');

      const VA = [225, 262, 390], VB = [441, 250, 345];
      M.camera([{ t: 0, v: VA }, { t: T.p1, v: VA }, { t: T.p2, v: VB }, { t: T.o1, v: VB }, { t: T.o2, v: M.FULL }]);

      // 쓰임 다섯 줄: 글자 뒤 형광 띠(잠깐 켜졌다 꺼진다)
      S = { legs: [], pulses: [], bands: [] };
      ['근육 운동', '체온 유지', '두뇌 활동', '성장', '소리 내기'].forEach((txt, i) => {
        const before = new Set(M.card.querySelectorAll('polygon'));
        const b = M.bandBehind(txt, '#f6d4c3');
        const poly = [...M.card.querySelectorAll('polygon')].find(p => !before.has(p));
        S.bands.push({ b, poly, t0: T.band + 0.18 * i });
      });

      const root = M.el('g', { transform: 'scale(0.75)' });
      const defs = M.el('defs', {}, root);
      const fl = M.el('filter', { id: 'a19blur', x: '-60%', y: '-60%', width: '220%', height: '220%' }, defs);
      M.el('feGaussianBlur', { stdDeviation: 6 }, fl);
      S.mitoGlow = M.el('ellipse', { cx: MITO[0], cy: MITO[1], rx: 44, ry: 28, fill: '#f6c35a', filter: 'url(#a19blur)', opacity: 0 }, root);
      S.liverGlow = M.el('ellipse', { cx: 95, cy: 428, rx: 30, ry: 18, fill: '#f6c35a', filter: 'url(#a19blur)', opacity: 0 }, root);

      const pg = M.el('g', {}, root);
      const mk = {
        nut: () => M.el('path', { d: hexD(4.6), fill: '#d8ebe3', stroke: '#28695f', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, pg),
        o2: () => M.el('circle', { r: 4, fill: '#386c88', stroke: '#fff', 'stroke-width': 1.1 }, pg),
        co2: () => M.el('circle', { r: 4, fill: '#a35746', stroke: '#fff', 'stroke-width': 1.1 }, pg),
        nh3: () => M.el('circle', { r: 4, fill: '#894833', stroke: '#fff', 'stroke-width': 1.1 }, pg),
        urea: () => M.el('path', { d: hexD(4.6), fill: '#f0d68a', stroke: '#966e2f', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, pg)
      };
      const leg = (kind, pts, t0, v, fi = 0.12, fo = 0.15) => {
        const tr = track(pts), t1 = t0 + tr.L / v;
        S.legs.push({ el: mk[kind](), tr, t0, t1, fi, fo });
        return t1;
      };
      const NUT = [[134, 216], [244, 216], [270, 216], [270, 262], [296, 262], [390, 262], [440, 292], [464, 324]];
      const O2 = [[140, 314], [244, 314], [270, 314], [270, 296], [296, 296], [388, 296], [440, 314], [470, 332]];
      const CO2 = [[480, 338], [436, 348], [388, 352], [296, 352], [270, 352], [270, 344], [244, 344], [140, 344]];
      const NH3 = [[420, 396], [391, 386], [296, 386], [270, 386], [270, 418], [244, 418], [134, 418], [112, 424]];
      const UREA = [[112, 436], [134, 444], [244, 444], [270, 444], [270, 520], [244, 520], [128, 520], [110, 516]];
      [0.1, 0.45, 0.8, 1.15].forEach(e => S.pulses.push(leg('nut', NUT, e, 160)));
      [0.3, 0.65, 1.0, 1.35].forEach(e => S.pulses.push(leg('o2', O2, e, 160)));
      [2.6, 2.95, 3.3, 3.65].forEach(e => leg('co2', CO2, e, 150, 0.2, 0.15));
      S.liverAt = [];
      [2.3, 2.7, 3.1].forEach(e => {
        const t1 = leg('nh3', NH3, e, 200, 0.2, 0.12);
        S.liverAt.push(t1);
        leg('urea', UREA, t1 + 0.32, 200, 0.12, 0.18);
      });
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      for (const g of S.legs) {
        if (t < g.t0 || t > g.t1) { g.el.style.opacity = 0; continue; }
        const p = g.tr.at((t - g.t0) / (g.t1 - g.t0) * g.tr.L);
        g.el.setAttribute('transform', `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)})`);
        g.el.style.opacity = (clamp((t - g.t0) / g.fi) * clamp((g.t1 - t) / g.fo)).toFixed(3);
      }
      // 마이토콘드리아: 영양소·산소가 닿을 때마다 빛나고, 끝에서 크게 빛난 뒤 꺼진다
      let pulse = 0;
      S.pulses.forEach(a => { pulse = Math.max(pulse, bump(t, a - 0.08, 0.5)); });
      const big = prog(t, 7.6, 0.4) * (1 - prog(t, 9.4, 0.5));
      S.mitoGlow.style.opacity = Math.max(0.55 * pulse, 0.7 * big * (0.85 + 0.15 * Math.sin(t * 7))).toFixed(3);
      let lg = 0;
      S.liverAt.forEach(a => { lg = Math.max(lg, bump(t, a - 0.05, 0.5)); });
      S.liverGlow.style.opacity = (0.6 * lg).toFixed(3);
      // 쓰임 다섯 줄의 띠
      S.bands.forEach(q => {
        q.b.set(prog(t, q.t0, 0.3, ease.io));
        if (q.poly) q.poly.style.opacity = (1 - prog(t, T.bandOff, 0.35)).toFixed(3);
      });
    }
  });
})();
