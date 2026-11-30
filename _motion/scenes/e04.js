/* 전기와 자기 4쪽 · 붙여 놓은 두 금속 구의 정전기 유도: ① 가까이 → ② 구 먼저 분리 → ③ 대전체 제거, 그리고 순서를 바꾸면 중성 */
(function () {
  const TAU = Math.PI * 2;
  const BLUE = '#345f8b', RED = '#a44c44', GRAY = '#6a767c';
  const T = {
    rodIn: [0.15, 0.85], panA: [2.3, 2.9], sep: [3.15, 3.75], sum: 3.85, swap2: 4.4, panB: [4.6, 5.2], rod3: [5.5, 6.1],
    panC: [7.0, 7.7], leave: [7.9, 8.5], zoom: [10.1, 10.9], ret: [10.8, 11.4], redo: 11.5, calm: 12.0, swap1: 12.25, band: 12.2
  };
  const V1 = [125, 222, 250], V2 = [371, 222, 250], V3 = [610, 222, 250], VW = [240, 252, 480];
  const FAR = 70, AWAY = 34, LAG = 0.1, EY = 217, PY = 195, CONTACT = 128;
  // ①의 전자 여섯: 고르게 퍼진 자리(구마다 3개) → 대전체가 가까울 때 자리(A 5개, B 1개. 카드 그림)
  const HOME = [82, 99, 116, 140, 157, 174], PULLED = [79, 89, 99, 109, 119, 157];
  const DX2 = 246, DX3 = 466, B2_TOUCH = 403, B2_APART = 435;   // ②·③ 그림은 ①에서 이만큼 오른쪽
  let S = null;

  const span = (M, t, a, e) => M.prog(t, a[0], a[1] - a[0], e || M.ease.io);
  // ①의 대전체가 치워진 정도(0~1)와, 금속 구에 가까운 정도(0 = 없다, 1 = 카드 그림의 자리)
  const gone = (M, t) => span(M, t, T.leave) - span(M, t, T.ret);
  const near = (M, t) => span(M, t, T.rodIn, M.ease.out) * (1 - gone(M, t));

  Motion.scene({
    id: 'e04', duration: 13.9, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path', isUse = o => o.tag === 'use';
      R('chapter', [108, 17, 214, 41]); R('title', [106, 52, 424, 98]);
      // ── 이름표 A, B (같은 글자가 여럿이라 자리로 묶는다)
      [['A1', 99], ['B1', 157], ['A2', 345], ['B2', 435], ['A3', 565], ['B3', 655]].forEach(([n, x]) => R('lbl' + n, [x - 9, 240, x + 9, 266], { filter: isUse }));
      // ── ① 그림
      R('rod10', [29, 173, 48, 239], { hide: true, filter: isPath });
      R('el10', [72, 210, 164, 224], { hide: true, filter: o => isPath(o) && o.stroke === BLUE });
      R('arr1', [101, 266, 166, 274], { filter: isPath });
      // ── ② 그림: 구 B 는 붙어 있다가 떨어지고, 큰 전하 표시는 떨어진 뒤에 나온다
      R('sphB20', [430, 201, 440, 211], { hide: true, filter: o => isPath(o) && o.stroke === GRAY });
      R('symA2', [331, 192, 359, 220], { filter: o => isPath(o) && o.stroke === BLUE });
      R('symB2', [421, 192, 449, 220], { filter: o => isPath(o) && o.stroke === RED });
      // ── 아래쪽
      R('whyArr', [38, 342, 61, 361], { filter: isPath });
      R('hr', [26, 379, 718, 383], { big: true, filter: o => isPath(o) && o.stroke === '#a7bbae' });
      R('resArr', [305, 484, 351, 492], { filter: isPath });
      M.autoText();

      // ── 나타나는 때
      M.keep('lblA1', 'lblB1', 'lblA2', 'lblA3', 'lblB3');
      M.showText('대전체 가까이', 0.6, 0.4); show('arr1', 1.3, 0.35, 'draw'); M.showText('접촉면', 1.45, 0.45);
      M.showText('구 먼저 분리', 2.8, 0.4); show('lblB2', 3.8, 0.15);
      show('symA2', T.sum, 0.35, 'fade'); show('symB2', T.sum, 0.35, 'fade'); M.showText('로 대전', 4.1, 0.4);
      M.showText('대전체 제거', 5.1, 0.4); M.showText('오갈 수 없어', 6.15, 0.4); M.showText('대전 상태 유지', 6.55, 0.35);
      M.showText('먼저 치우면', 8.6, 0.6); show('whyArr', 9.3, 0.3, 'draw'); M.showText('돌아가기 때문', 9.4, 0.7);
      show('badge', 10.3, 0.2); show('chapter', 10.35, 0.3); show('title', 10.45, 0.5);
      show('hr', 10.6, 0.5, 'draw'); M.showText('대전열', 10.7, 0.3);
      M.writeRest(10.85, 12.05, { inside: [20, 380, 720, 535] }); show('resArr', 11.65, 0.3, 'draw');
      show('sphB20', T.swap2, 0.15, 'fade'); show('rod10', T.swap1, 0.15, 'fade'); show('el10', T.swap1, 0.15, 'fade');

      M.camera([{ t: 0, v: V1 }, { t: T.panA[0], v: V1 }, { t: T.panA[1], v: V2 }, { t: T.panB[0], v: V2 }, { t: T.panB[1], v: V3 },
        { t: T.panC[0], v: V3 }, { t: T.panC[1], v: VW }, { t: T.zoom[0], v: VW }, { t: T.zoom[1], v: M.FULL }]);

      // ── 다시 그리는 요소
      const line = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      const sym = (g, x, y, r, a, col, isPlus) => {
        M.el('circle', { cx: x, cy: y, r, fill: 'none', stroke: col, 'stroke-width': 0.7 }, g);
        M.el('path', Object.assign({ d: `M${x - a} ${y}H${x + a}` + (isPlus ? `M${x} ${y - a}V${y + a}` : ''), stroke: col, 'stroke-width': 0.8 }, line), g);
      };
      const rod = dx => {
        const g = M.el('g', {}), inner = M.el('g', { transform: `translate(${dx},0)` }, g);
        M.el('rect', Object.assign({ x: 31, y: 175, width: 15, height: 62, stroke: RED, 'stroke-width': 1.3 }, line), inner);
        [186, 206, 226].forEach(y => sym(inner, 38.5, y, 5.6, 2.5, RED, true));
        return g;
      };
      S = {};
      S.rod1 = rod(0); S.rod3 = rod(DX3);
      S.el = HOME.map((_, i) => { const g = M.el('g', {}); sym(g, 0, 0, 4.5, 2, BLUE, false); return { g, f: 2.0 + 0.29 * ((i * 2) % 5), p: 1.9 * i }; });
      // ②: 떨어지기 전의 모습(구 A 안의 전하, 구 B 와 그 안의 전하)
      S.detA = M.el('g', {});
      [82, 99, 116].forEach(x => sym(S.detA, x + DX2, PY, 4.8, 2.2, RED, true));
      [79, 89, 99, 109, 119].forEach(x => sym(S.detA, x + DX2, EY, 4.5, 2, BLUE, false));
      S.B2 = M.el('g', {});
      S.B2ring = M.el('circle', { cx: B2_APART, cy: 206, r: 29, fill: 'none', stroke: GRAY, 'stroke-width': 1.4 }, S.B2);
      S.detB = M.el('g', {}, S.B2);
      [-17, 0, 17].forEach(dx => sym(S.detB, B2_APART + dx, PY, 4.8, 2.2, RED, true));
      sym(S.detB, B2_APART, EY, 4.5, 2, BLUE, false);
      S.arrow = M.R.arr1; S.note = M.line('접촉면');

      S.band = M.bandBehind('먼저 치우면', '#b0e98d');
    },

    frame(M, t) {
      const { prog, clamp, lerp, ease } = M;

      // ── ① 대전체와 전자. 전자는 접촉면(두 구가 맞닿은 곳)을 지나 B ↔ A 로 오간다. 원자핵은 원본 그대로 제자리
      const mine1 = t < T.swap1 + 0.15 ? 1 : 0, g = gone(M, t);
      S.rod1.setAttribute('transform', `translate(${(-FAR * (1 - span(M, t, T.rodIn, ease.out)) - AWAY * g).toFixed(2)},0)`);
      S.rod1.style.opacity = (1 - g) * mine1;
      const jit = 0.5 * (1 - prog(t, T.calm, 0.2));
      S.el.forEach((e, i) => {
        const pull = Math.pow(near(M, t - LAG - 0.07 * i), 1.3);
        const x0 = lerp(HOME[i], PULLED[i], pull);
        const x = x0 + jit * Math.sin(TAU * e.f * t + e.p);
        const y = EY - 9.5 * Math.exp(-Math.pow((x0 - CONTACT) / 8, 2)) + jit * Math.cos(TAU * e.f * 0.8 * t + 2 * e.p);
        e.g.setAttribute('transform', `translate(${x.toFixed(2)},${y.toFixed(2)})`);
        e.g.style.opacity = mine1;
      });
      // 대전체를 치우는 동안에는 'B → A' 화살표와 글을 지웠다가, 다시 가져오면 다시 쓴다
      if (t >= T.leave[0]) {
        const off = 1 - prog(t, T.leave[0], 0.3);
        for (const o of S.arrow.paths) {
          if (t < T.redo) { o.el.style.opacity = off; continue; }
          if (o.len > 12) {
            const u = prog(t, T.redo, 0.35, ease.io);
            o.el.style.strokeDasharray = u >= 1 ? '' : o.len + ' ' + o.len;
            o.el.style.strokeDashoffset = u >= 1 ? '' : (o.len * (1 - u)).toFixed(2);
            o.el.style.opacity = u > 0.004 ? 1 : 0;
          } else o.el.style.opacity = prog(t, T.redo + 0.35, 0.1);
        }
        const t0 = T.redo + 0.15;
        for (const o of S.note.list) o.el.style.opacity = t < t0 ? off : prog(t, t0, 0.3);   // 글자는 쓰지 않고 통째로 다시 나타난다
      }

      // ── ② 구 B 가 떨어져 나가고, 안의 전하 그림이 큰 전하 표시로 바뀐다
      const s = span(M, t, T.sep);
      S.B2.setAttribute('transform', `translate(${((B2_TOUCH - B2_APART) * (1 - s)).toFixed(2)},0)`);
      const det = (t >= T.panA[0] ? 1 : 0) * (1 - prog(t, T.sum, 0.3));
      S.detA.style.opacity = S.detB.style.opacity = det;
      S.B2ring.style.opacity = t < T.swap2 + 0.15 ? 1 : 0;

      // ── ③ 대전체가 빠져나간다(구는 이미 떨어져 있어 전하가 그대로)
      const r3 = span(M, t, T.rod3);
      S.rod3.setAttribute('transform', `translate(${(-40 * r3).toFixed(2)},0)`);
      S.rod3.style.opacity = (t >= T.panB[0] + 0.1 ? 1 : 0) * (1 - r3);

      S.band.set(prog(t, T.band, 0.5, ease.io));
    }
  });
})();
