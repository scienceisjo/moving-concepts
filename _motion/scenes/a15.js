/* 동물과 에너지 15쪽 · 기체 교환 (2026-11-30 새 판)
   혈액 띠는 처음에 모두 파랑(산소가 적은 혈액). 빨강은 허파꽈리 아래에서 혈액을 따라 번져 조직세포 아래(카드의 경계)에서 멈춘다 — 그 뒤 혈액은 산소를 내주어 파랑.
   허파: 산소 알갱이가 허파꽈리(농도 높음) → 혈액으로, 이산화 탄소가 혈액(농도 높음) → 허파꽈리로. 지나간 혈액이 빨강으로 바뀌며 오른쪽으로 흐른다.
   조직: 빨간 혈액이 닿으면 산소가 혈액 → 조직세포로, 이산화 탄소가 조직세포 → 혈액으로. 지나간 혈액이 다시 파랑.
   카메라: 허파 쪽 → 조직 쪽 → 전체. 끝에서 원본 띠와 맞바꾼다. 좌표는 카드 px, 0.75 배로 pt. */
(function () {
  const K = 0.75;
  const T = { red0: 0.7, pan0: 3.5, pan1: 4.3, out0: 7.4, out1: 8.4, swap: 8.6 };
  const VF = 120;                                 // 바뀐 색이 혈액을 따라 번지는 빠르기(px/s)
  const BY = 320, VR = 58;                        // 띠 가운데, 알갱이가 혈액에 실려 가는 빠르기(px/s)
  const BLUE = '#404a77', RED = '#bd4c53';
  // 알갱이 길: [[x,y]...] 꺾인 선, 시작 때, 걸리는 시간
  const O2 = ['#dcecf5', '#386c88'], CO2 = ['#f3d9cf', '#a35746'];
  const MOVERS = [];
  // 허파: 산소는 허파꽈리 → 혈액 → (실려 감)
  [[196, 236], [214, 250], [226, 226], [204, 214], [218, 240], [200, 258]].forEach((p, k) =>
    MOVERS.push({ c: O2, t0: 0.45 + 0.42 * k, pts: [p, [208, 262], [208, BY], [208 + VR * 1.3, BY]], dur: [0.35, 0.45, 1.3] }));
  // 허파: 이산화 탄소는 (실려 옴) → 혈액 → 허파꽈리
  [[262, 232], [250, 240], [266, 246], [256, 224]].forEach((p, k) =>
    MOVERS.push({ c: CO2, t0: 0.2 + 0.62 * k, pts: [[256 - VR * 1.4, BY], [256, BY], [256, 262], p], dur: [1.4, 0.45, 0.35], fadeEnd: 0.45 }));
  // 조직: 산소는 (실려 옴) → 혈액 → 조직세포
  [[630, 248], [622, 236], [648, 240], [640, 254]].forEach((p, k) =>
    MOVERS.push({ c: O2, t0: 4.25 + 0.55 * k, pts: [[640 - VR * 1.2, BY], [640, BY], [640, 266], p], dur: [1.2, 0.45, 0.35], fadeEnd: 0.45 }));
  // 조직: 이산화 탄소는 조직세포 → 혈액 → (실려 감)
  [[690, 244], [702, 256], [684, 260], [708, 240], [696, 230]].forEach((p, k) =>
    MOVERS.push({ c: CO2, t0: 4.6 + 0.45 * k, pts: [p, [696, 266], [696, BY], [696 + VR * 1.3, BY]], dur: [0.35, 0.45, 1.3] }));
  let S = null;

  Motion.scene({
    id: 'a15', duration: 9.2, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      R('band', [40, 222, 640, 258], { hide: true, big: true, filter: o => isPath(o) && (o.fill === BLUE || o.fill === RED) && o.h < 40 });
      R('chev', [60, 226, 610, 252], { hide: true, filter: o => isPath(o) && o.stroke === '#ffffff' });
      M.autoText();
      ['band', 'chev'].forEach(n => M.show(n, T.swap, 0.2, 'fade'));

      const VL = [204, 214, 300], VT = [484, 214, 304];
      M.camera([{ t: 0, v: VL }, { t: T.pan0, v: VL }, { t: T.pan1, v: VT }, { t: T.out0, v: VT }, { t: T.out1, v: M.FULL }]);

      S = { root: M.el('g', { transform: `scale(${K})` }) };
      // 띠: 파랑 바탕 위에 빨강이 번진다(조직세포 아래 665 에서 멈춤)
      M.el('rect', { x: 60, y: 302, width: 780, height: 36, fill: BLUE }, S.root);
      S.red = M.el('rect', { x: 230, y: 302, width: 0, height: 36, fill: RED }, S.root);
      // 흐르는 혈구(흐름이 보이게)
      const cg = M.el('g', {}, S.root);
      S.cells = [...Array(14)].map((_, i) => ({ i, el: M.el('ellipse', { rx: 8, ry: 4.5, fill: '#ffffff' }, cg) }));
      // 기체 알갱이
      S.mv = MOVERS.map(m => Object.assign({ el: M.el('circle', { r: 5, fill: m.c[0], stroke: m.c[1], 'stroke-width': 1.6 }, S.root) }, m));
    },

    frame(M, t) {
      const { prog, clamp, lerp, ease } = M;
      const end = 1 - prog(t, T.swap, 0.2);
      S.root.style.opacity = end;

      S.red.setAttribute('width', clamp(VF * (t - T.red0), 0, 435).toFixed(2));

      const span = 780 + 60;
      S.cells.forEach(c => {
        const x = 60 + ((c.i * span / 14 + 46 * t) % span) - 30;
        c.el.setAttribute('cx', x.toFixed(2)); c.el.setAttribute('cy', BY);
        c.el.style.opacity = (0.3 * clamp((x - 66) / 12) * clamp((834 - x) / 12)).toFixed(3);
      });

      for (const m of S.mv) {
        let tt = t - m.t0;
        const total = m.dur.reduce((a, b) => a + b, 0) + (m.fadeEnd || 0);
        if (tt <= 0 || tt >= total) { m.el.style.opacity = 0; continue; }
        let i = 0;
        while (i < m.dur.length && tt > m.dur[i]) { tt -= m.dur[i]; i++; }
        let p;
        if (i >= m.dur.length) p = m.pts[m.pts.length - 1];
        else { const u = m.dur[i] ? tt / m.dur[i] : 1, e = i === 1 ? ease.io(u) : u; p = [lerp(m.pts[i][0], m.pts[i + 1][0], e), lerp(m.pts[i][1], m.pts[i + 1][1], e)]; }
        m.el.setAttribute('cx', p[0].toFixed(2)); m.el.setAttribute('cy', p[1].toFixed(2));
        const tin = t - m.t0, last = m.dur[m.dur.length - 1];
        const fi = clamp(tin / 0.2);
        const fo = m.fadeEnd ? 1 - clamp((tin - (total - m.fadeEnd)) / m.fadeEnd) : 1 - clamp((tin - (total - last * 0.5)) / (last * 0.5));
        m.el.style.opacity = (fi * fo).toFixed(3);
      }
    }
  });
})();
