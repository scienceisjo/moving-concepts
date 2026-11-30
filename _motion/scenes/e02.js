/* 전기와 자기 2쪽 · 전하·전기력·마찰 전기: 문지르면 전자만 옮겨 가고 원자핵은 제자리 */
(function () {
  const TAU = Math.PI * 2;
  const BLUE = '#345f8b', RED = '#a44c44', GREEN = '#3f7a62', GRAY = '#6a767c';
  const T = {
    in0: 0.15, in1: 0.6, rub0: 0.6, rub1: 2.6, hop: [1.0, 1.75], hopDur: 0.45, sep0: 2.7, sepDur: 0.5,
    pan0: 4.15, pan1: 4.85, swapBox: 5.2, rep: 5.0, att: 5.95, out0: 6.8, out1: 7.6, swapF: 7.75,
    orbit0: 7.7, orbit1: 9.0, band: 10.15
  };
  const GAP = 24, RUB = 8, RUBF = 1.25;          // 두 물체가 다가가는 거리, 문지르는 폭과 빠르기
  const EY = 413, PY = 384;                      // 전자 줄, 원자핵 줄의 높이
  const ATOM = { x: 80, y: 208, r: 34.06, a: Math.atan2(182 - 208, 58 - 80) };
  let S = null;

  Motion.scene({
    id: 'e02', duration: 12, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      R('chapter', [108, 17, 214, 41]); R('title', [106, 52, 372, 98]);
      // ── 원자 그림
      R('eArrow', [68, 180, 136, 193], { filter: o => isPath(o) && o.stroke === BLUE && o.sw > 1 });
      R('nArrow', [96, 209, 136, 227], { filter: o => isPath(o) && o.stroke === RED && o.sw > 1 });
      R('elec0', [48, 172, 68, 192], { hide: true, filter: o => isPath(o) && o.stroke === BLUE });
      R('atomRing', [44, 172, 116, 244], { filter: o => isPath(o) && o.stroke === GRAY });
      R('nucleus', [65, 193, 95, 223], { filter: o => isPath(o) && o.stroke === RED });
      R('divider', [364, 133, 368, 284], { filter: isPath });
      // ── 전기력 그림, 마찰 전·후 그림
      R('force0', [394, 183, 590, 270], { hide: true, filter: isPath });
      R('before', [27, 363, 309, 432], { filter: isPath });
      R('after0', [398, 363, 680, 432], { hide: true, filter: isPath });
      R('moveArr', [472, 468, 612, 479], { filter: isPath });
      M.autoText();

      // ── 나타나는 때
      M.showText('마찰 후', 3.0, 0.3); M.showText('잃음', 3.3, 0.35); M.showText('얻음', 3.55, 0.35);
      show('moveArr', 3.6, 0.4, 'draw'); M.showText('전자 2개', 3.75, 0.35);
      M.showText('전기력:', 4.4, 0.5);
      M.showText('같은 전하', 5.3, 0.3); M.showText('척력', 5.55, 0.35);
      M.showText('다른 전하 →', 6.15, 0.4); M.showText('끌어당김', 6.45, 0.35);
      show('badge', 7.0, 0.2); show('chapter', 7.05, 0.3); show('title', 7.15, 0.5);
      M.showText('전하와 원자', 7.3, 0.35); show('divider', 7.4, 0.4, 'draw');
      show('atomRing', 7.4, 0.35, 'draw'); show('nucleus', 7.55, 0.2, 'fade');
      M.showText('원자핵 (', 8.0, 0.4); show('nArrow', 8.3, 0.25, 'draw');
      M.showText('전자 (', 8.5, 0.4); show('eArrow', T.orbit1 + 0.05, 0.25, 'draw');
      M.showText('중성:', 9.0, 0.5);
      M.showText('서로 다른', 7.9, 0.6); M.showText('마찰 전', 8.4, 0.25); show('before', 8.5, 0.35, 'fade'); M.showText('두 물체 모두', 8.9, 0.4);
      M.showText('대전 =', 9.2, 0.6); M.showText('전자만', 9.65, 0.45);
      show('after0', T.swapBox, 0.15, 'fade'); show('force0', T.swapF, 0.15, 'fade'); show('elec0', T.orbit1 + 0.02, 0.12, 'fade');

      M.camera([{ t: 0, v: [539, 415, 310] }, { t: T.pan0, v: [539, 415, 310] }, { t: T.pan1, v: [537, 203, 320] },
        { t: T.out0, v: [537, 203, 320] }, { t: T.out1, v: M.FULL }]);

      // ── 다시 그리는 요소
      const line = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      const sym = (g, x, y, r, a, col, isPlus) => {
        M.el('circle', { cx: x, cy: y, r, fill: 'none', stroke: col, 'stroke-width': 0.7 }, g);
        M.el('path', Object.assign({ d: `M${x - a} ${y}H${x + a}` + (isPlus ? `M${x} ${y - a}V${y + a}` : ''), stroke: col, 'stroke-width': 0.8 }, line), g);
      };
      S = {};
      // 마찰: 물체 둘(네모 + 원자핵 셋)과 전자 여섯
      S.rub = M.el('g', {});
      S.box = [400, 563].map(x0 => {
        const g = M.el('g', {}, S.rub);
        M.el('rect', { x: x0, y: 365, width: 115, height: 65, fill: 'none', stroke: GRAY, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, g);
        [23, 57.5, 92].forEach(dx => sym(g, x0 + dx, PY, 7, 3.15, RED, true));
        return g;
      });
      S.elec = [...Array(6)].map((_, i) => { const g = M.el('g', {}, S.rub); sym(g, 0, 0, 6.7, 3, BLUE, false); return { g, f: 2.1 + 0.37 * i, p: 1.3 * i }; });
      // 전기력: 전하와 그 전하가 받는 힘 화살표를 한 묶음으로
      S.force = M.el('g', {});
      const charge = (x, r, a, col, isPlus, ax0, ax1, acol) => {
        const g = M.el('g', {}, S.force);
        sym(g, x, r === 9 ? 194 : 256, r, a, col, isPlus);
        const arrow = M.el('path', Object.assign({ stroke: acol, 'stroke-width': 1.5 }, line), g);
        return { g, arrow, ax0, ax1, y: r === 9 ? 194 : 256 };
      };
      S.pp = [charge(420, 9, 4, RED, true, 408, 396, RED), charge(460.5, 9, 4, RED, true, 472.5, 484.5, RED)];
      S.mm = [charge(523, 9, 4, BLUE, false, 511, 499, RED), charge(563.5, 9, 4, BLUE, false, 575.5, 587.5, RED)];
      S.pm = [charge(439, 12, 5.4, RED, true, 455, 464, GREEN), charge(493, 12, 5.4, BLUE, false, 477, 468, GREEN)];
      // 원자: 원자핵 둘레를 도는 전자
      S.orb = M.el('g', {}); sym(S.orb, 0, 0, 8, 3.6, BLUE, false);

      S.band = M.bandBehind('전자만', '#b0e98d');
      M.hud.innerHTML = '<div class="chip" id="eChip"><span>넘어간 전자</span><b id="eNum">0</b><span>개</span></div>';
      S.chip = document.getElementById('eChip'); S.num = document.getElementById('eNum');
    },

    frame(M, t) {
      const { prog, lerp, ease } = M;

      // ── 마찰: 다가가서 맞대고 문지른 뒤 다시 떨어진다
      const appr = prog(t, T.in0, T.in1 - T.in0, ease.io) * (1 - prog(t, T.sep0, T.sepDur, ease.io));
      const env = prog(t, T.rub0, 0.2) * (1 - prog(t, T.rub1 - 0.25, 0.25));
      const ry = RUB * env * Math.sin(TAU * RUBF * (t - T.rub0));
      const A = [GAP * appr, ry], B = [-GAP * appr, -ry];
      S.box[0].setAttribute('transform', `translate(${A[0].toFixed(2)},${A[1].toFixed(2)})`);
      S.box[1].setAttribute('transform', `translate(${B[0].toFixed(2)},${B[1].toFixed(2)})`);
      // 전자가 건너오면 오른쪽 물체의 전자들이 자리를 내준다: 3개 → 4개 → 5개
      const n1 = prog(t, T.hop[0] + 0.1, 0.35, ease.io), n2 = prog(t, T.hop[1] + 0.1, 0.35, ease.io);
      const u1 = prog(t, T.hop[0], T.hopDur, ease.io), u2 = prog(t, T.hop[1], T.hopDur, ease.io);
      const hopTo = (x0, u, x1) => [lerp(x0 + A[0], x1 + B[0], u), lerp(EY + A[1], EY + B[1], u) - 5 * Math.sin(Math.PI * u)];
      const P = [
        [423 + 34.5 * prog(t, T.sep0 - 0.1, 0.6, ease.io) + A[0], EY + A[1]],   // 왼쪽 물체에 남는 전자 하나
        hopTo(457.5, u2, 578),                                                  // 두 번째로 넘어가는 전자
        hopTo(492, u1, 578 + 21 * n2),                                          // 첫 번째로 넘어가는 전자
        [586 + 20 * n1 + 14 * n2 + B[0], EY + B[1]], [620.5 + 13.5 * n1 + 7 * n2 + B[0], EY + B[1]], [655 + 7 * n1 + B[0], EY + B[1]]
      ];
      const jit = 0.9 * (1 - prog(t, 3.2, 0.5));
      S.elec.forEach((e, i) => {
        const x = P[i][0] + jit * Math.sin(TAU * e.f * t + e.p), y = P[i][1] + jit * Math.cos(TAU * (e.f * 0.83) * t + 2 * e.p);
        e.g.setAttribute('transform', `translate(${x.toFixed(2)},${y.toFixed(2)})`);
      });
      S.rub.style.opacity = t < T.swapBox + 0.15 ? 1 : 0;

      // ── 전기력: 같은 전하는 밀려나고, 다른 전하는 끌려온다
      const place = (c, dx, grow) => {
        c.g.setAttribute('transform', `translate(${dx.toFixed(2)},0)`);
        c.arrow.setAttribute('d', M.arrowD(c.ax0, c.y, lerp(c.ax0, c.ax1, Math.max(grow, 0.001)), c.y, 4.965 * Math.min(1, grow * 1.6), 0.4817));
        c.arrow.style.opacity = grow > 0.02 ? 1 : 0;
      };
      [[S.pp, T.rep], [S.mm, T.rep + 0.18]].forEach(([pair, t0]) => {
        const s = prog(t, t0 + 0.12, 0.55, ease.out), g = prog(t, t0, 0.22, ease.out);
        place(pair[0], 9 * (1 - s), g); place(pair[1], -9 * (1 - s), g);
      });
      { const s = prog(t, T.att + 0.12, 0.6, ease.io), g = prog(t, T.att, 0.22, ease.out);
        place(S.pm[0], -14 * (1 - s), g); place(S.pm[1], 14 * (1 - s), g); }
      S.force.style.opacity = t < T.swapF + 0.15 ? prog(t, T.pan0 + 0.1, 0.3) : 0;

      // ── 원자: 전자는 돌고(이동), 원자핵은 그대로
      const th = ATOM.a + 2.5 * Math.PI * (1 - prog(t, T.orbit0, T.orbit1 - T.orbit0, ease.out));
      S.orb.setAttribute('transform', `translate(${(ATOM.x + ATOM.r * Math.cos(th)).toFixed(2)},${(ATOM.y + ATOM.r * Math.sin(th)).toFixed(2)})`);
      S.orb.style.opacity = t < T.orbit1 + 0.14 ? prog(t, T.orbit0 - 0.05, 0.15) : 0;

      S.band.set(prog(t, T.band, 0.5, ease.io));

      // ── 표시 칸: 넘어간 전자 수
      const done = T.hop.filter(h => t >= h + T.hopDur * 0.6);   // 경계를 넘어선 순간에 센다
      S.num.textContent = done.length;
      const bump = done.length ? 1 - prog(t, done[done.length - 1] + T.hopDur * 0.6, 0.25) : 0;
      S.chip.style.transform = `translateX(-50%) scale(${(1 + 0.08 * bump).toFixed(3)})`;
      S.chip.style.opacity = prog(t, 0.05, 0.2) * (1 - prog(t, T.pan0 - 0.1, 0.3));
    }
  });
})();
