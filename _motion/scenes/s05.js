/* 별과 우주 5쪽 · 등급 숫자가 작을수록 밝다 (6등급부터 차례로 켜지고, 밝기비가 약 2.5배씩 곱해짐) */
(function () {
  const CX = i => 53 + 54 * i, CY = 301, RAD = 13;      // i = 0~5 → 1~6등급 원
  const FILL = ['#ffdb4c', '#efd24a', '#d8c454', '#c1b65d', '#a7a36d', '#8c8f77'];
  const STEP = Math.pow(100, 1 / 5);                     // 한 등급 차의 밝기비(약 2.5)
  const T = { on0: 0.3, dOn: 0.4, pan0: 3.3, pan1: 4.0, row: 4.3, dRow: 0.36, out0: 6.2, out1: 7.0, band: 8.0, swap: 8.3 };
  const tOn = i => T.on0 + T.dOn * (5 - i);              // 6등급부터 켜진다
  const fmt = x => (x < 9.95 ? x.toFixed(1) : String(Math.round(x)));
  // 표의 줄: [등급 차 글줄, 밝기비 글줄, 옆 풀이 글줄]
  const ROWS = [['T30', 'T31', null], ['T32', 'T33', 'T34'], ['T35', 'T36', 'T37'], ['T38', 'T39', null], ['T40', 'T41', null]];
  let S = null;

  Motion.scene({
    id: 's05', duration: 9.8, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, showText = M.showText, isPath = o => o.tag === 'path';
      for (let i = 0; i < 6; i++) R('circ' + i, [CX(i) - 2, CY - 2, CX(i) + 2, CY + 2], { hide: true, filter: isPath });
      R('arrow', [50, 360, 330, 370], { big: true, filter: o => isPath(o) && o.stroke === '#325579' });
      R('rule', [394, 306, 706, 310], { big: true, filter: o => isPath(o) && o.stroke === '#8e4c48' });
      R('divider', [369, 244, 373, 530], { big: true, filter: o => isPath(o) && o.stroke === '#ded7cc' });
      M.autoText();

      // ── 나타나는 때
      for (let i = 0; i < 6; i++) { show(M.R['T' + (15 + i)], tOn(i) + 0.05, 0.1); show('circ' + i, T.swap, 0.1, 'fade'); }
      show(M.R.T21, tOn(5) + 0.12, 0.15);
      showText('한 등급 차마다', tOn(4) + 0.2, 0.5);
      showText('1등급 별은 6등급', tOn(0) + 0.35, 0.5);
      show('arrow', tOn(0) + 0.4, 0.5, 'draw'); showText('이쪽으로', tOn(0) + 0.55, 0.4);
      show('divider', T.pan0 + 0.05, 0.5, 'draw');
      showText('등급 차 ↔', T.pan0 + 0.15, 0.4); show(M.R.T28, T.pan0 + 0.45, 0.2); show(M.R.T29, T.pan0 + 0.6, 0.2);
      show('rule', T.pan0 + 0.5, 0.4, 'draw');
      ROWS.forEach((r, i) => {
        const t0 = T.row + T.dRow * i;
        show(M.R[r[0]], t0, 0.08); show(M.R[r[1]], t0 + 0.3, 0.04, 'fade');
        if (r[2]) show(M.R[r[2]], t0 + 0.42, 0.3);
      });
      M.writeRest(T.out0 + 0.1, T.out0 + 1.75);

      M.camera([{ t: 0, v: [185, 338, 330] }, { t: T.pan0, v: [185, 338, 330] }, { t: T.pan1, v: [548, 376, 350] },
        { t: T.out0, v: [548, 376, 350] }, { t: T.out1, v: M.FULL }]);

      // ── 다시 그리는 별
      S = { stars: [], rows: [] };
      const gr = M.el('radialGradient', { id: 's05glow' });
      [[0, 0.95], [0.5, 0.8], [0.72, 0.32], [1, 0]].forEach(q => M.el('stop', { offset: q[0], 'stop-color': '#ffe04a', 'stop-opacity': q[1] }, gr));
      const firstCirc = M.R.circ0.list.reduce((a, b) => (a.i < b.i ? a : b)).el;
      for (let i = 0; i < 6; i++) {
        const halo = M.el('circle', { cx: CX(i), cy: CY, r: RAD, fill: 'url(#s05glow)' });
        M.card.insertBefore(halo, firstCirc);                       // 빛은 그림·글자 아래에 깐다
        const g = M.el('g', {});
        const off = M.el('circle', { r: RAD, fill: '#f3f1ea', stroke: '#233c59', 'stroke-width': 0.75, 'stroke-opacity': 0.45 }, g);
        const on = M.el('circle', { r: RAD, fill: FILL[i], stroke: '#233c59', 'stroke-width': 0.75 }, g);
        S.stars.push({ halo, g, off, on });
      }
      // 표의 밝기비: 앞 줄 값에서 약 2.5배 곱해지며 올라가는 숫자(끝나면 카드 글자로 바뀐다)
      ROWS.forEach((r, i) => {
        const gl = M.R[r[1]].glyphs, g0 = gl.reduce((a, b) => (a.gx < b.gx ? a : b));
        S.rows.push(M.el('text', { x: g0.gx.toFixed(2), y: g0.gy.toFixed(2), 'font-size': g0.gs, fill: '#325579', stroke: '#325579', 'stroke-width': (0.025 * g0.gs).toFixed(3) }));
      });
      S.band = M.bandBehind('등급 숫자가', '#f8c59e');

      M.hud.innerHTML = '<div class="chip" id="mag"><span id="magN"></span><span>6등급 별의</span><b id="magX"></b><span>배</span></div>';
      S.chip = document.getElementById('mag'); S.chipN = document.getElementById('magN'); S.chipX = document.getElementById('magX');
    },

    frame(M, t) {
      const { prog, ease } = M;
      const haloOut = 1 - prog(t, T.swap - 0.45, 0.4), mine = 1 - prog(t, T.swap + 0.1, 0.1);
      S.stars.forEach((s, i) => {
        const u = prog(t, tOn(i), 0.22), pop = 1 + 0.2 * Math.sin(Math.PI * prog(t, tOn(i), 0.3));
        const b = (5 - i) / 5, tw = 1 + 0.05 * Math.sin(2 * Math.PI * (0.8 * t + i * 0.37));
        s.g.setAttribute('transform', `translate(${CX(i)},${CY}) scale(${pop.toFixed(3)})`);
        s.g.style.opacity = mine; s.off.style.opacity = 1 - u; s.on.style.opacity = u;
        s.halo.setAttribute('r', ((RAD + 3.5 + 12.5 * b) * tw * (0.6 + 0.4 * ease.out(u))).toFixed(2));
        s.halo.style.opacity = u * (0.42 + 0.58 * b) * haloOut;
      });

      // 표시 칸: 지금 켜진 별이 6등급 별의 몇 배인지
      let k = 0; for (let j = 1; j <= 5; j++) if (t >= tOn(5 - j)) k = j;
      if (k > 0) {
        const u = prog(t, tOn(5 - k), 0.3, ease.io);
        S.chipN.textContent = (6 - k) + '등급 별 =';
        S.chipX.textContent = (k === 5 && u >= 1 ? '' : '약 ') + fmt(Math.pow(STEP, k - 1 + u));
      }
      S.chip.style.opacity = prog(t, tOn(4) - 0.05, 0.2) * (1 - prog(t, T.pan0 - 0.2, 0.25));

      // 표의 숫자 올라가기
      S.rows.forEach((el, i) => {
        const t0 = T.row + T.dRow * i, u = (t - t0) / 0.3;
        if (u < 0 || u >= 1) { el.style.opacity = 0; return; }
        el.style.opacity = M.clamp(u / 0.15);
        el.textContent = (i === 4 ? '' : '약 ') + fmt(Math.pow(STEP, i + ease.io(u))) + '배';
      });

      S.band.set(prog(t, T.band, 0.5, ease.io));
    }
  });
})();
