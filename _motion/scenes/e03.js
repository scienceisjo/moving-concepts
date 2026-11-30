/* 전기와 자기 3쪽 · 정전기 유도: 대전체가 다가오면 자유 전자가 쏠리고, 치우면 다시 고르게 퍼진다 */
(function () {
  const TAU = Math.PI * 2;
  const BLUE = '#345f8b', RED = '#a44c44';
  const T = {
    inL: [0.15, 0.95], pan0: 2.8, pan1: 3.5, inR: [3.45, 4.25], out0: 6.0, out1: 6.8,
    away: [7.0, 7.6], back: [8.3, 8.9], redo: 8.95, calm: 9.75, swap: 10.0, band: 10.2
  };
  const FAR = 75, AWAY = 34, LAG = 0.12, EY = 287;
  // 금속 막대 둘. home = 전자가 고르게 퍼진 자리(원자핵 바로 아래), pulled = 쏠린 자리(카드 그림)
  const SIDE = [
    { rod: 28, col: RED, plus: true, tin: T.inL, home: [146, 201, 256, 311], pulled: [133, 156, 179, 202], name: '(+)대전체' },
    { rod: 386, col: BLUE, plus: false, tin: T.inR, home: [504, 559, 614, 669], pulled: [614, 637, 660, 683], name: '(-)대전체' }
  ];
  let S = null;

  // 대전체가 금속에 얼마나 가까운가(0 = 멀다, 1 = 카드 그림의 자리). 그림은 모두 이 값에서 나온다
  const gone = (M, t) => M.prog(t, T.away[0], T.away[1] - T.away[0], M.ease.io) - M.prog(t, T.back[0], T.back[1] - T.back[0], M.ease.io);
  const near = (M, sd, t) => M.prog(t, sd.tin[0], sd.tin[1] - sd.tin[0], M.ease.out) * (1 - gone(M, t));

  Motion.scene({
    id: 'e03', duration: 12, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      R('chapter', [108, 17, 214, 41]); R('title', [106, 52, 422, 98]);
      R('rodL0', [26, 231, 52, 309], { hide: true, filter: isPath }); R('rodR0', [384, 231, 410, 309], { hide: true, filter: isPath });
      R('elL0', [124, 278, 211, 296], { hide: true, filter: o => isPath(o) && o.stroke === BLUE });
      R('elR0', [605, 278, 692, 296], { hide: true, filter: o => isPath(o) && o.stroke === BLUE });
      R('arrL', [136, 324, 321, 334], { filter: isPath }); R('arrR', [494, 324, 679, 334], { filter: isPath });
      R('divider', [364, 199, 368, 416], { filter: isPath });
      M.autoText();

      // ── 나타나는 때
      M.showText('끌어당김', 0.7, 0.5); show('arrL', 1.25, 0.4, 'draw');
      M.showText('자유 전자 이동', 1.4, 0.35, 'write', 0); M.showText('가까운 쪽', 1.8, 0.3, 'write', 0); M.showText('먼 쪽', 2.15, 0.3, 'write', 0);
      M.showText('밀어냄', 4.0, 0.5); show('arrR', 4.5, 0.4, 'draw');
      M.showText('자유 전자 이동', 4.65, 0.35, 'write', 1); M.showText('가까운 쪽', 5.05, 0.3, 'write', 1); M.showText('먼 쪽', 5.4, 0.3, 'write', 1);
      show('badge', 6.2, 0.2); show('chapter', 6.25, 0.3); show('title', 6.35, 0.5); show('divider', 6.4, 0.4, 'draw');
      M.showText('대전되지 않은', 6.5, 0.6); M.showText('전기력으로', 6.9, 0.5);
      M.showText('마찰:', 7.3, 0.6); M.showText('유도:', 7.8, 0.6); M.showText('두 구 분리', 8.5, 0.5);
      M.showText('전체는 중성', 9.5, 0.6);
      ['rodL0', 'rodR0', 'elL0', 'elR0'].forEach(n => show(n, T.swap, 0.15, 'fade'));

      M.camera([{ t: 0, v: [183, 325, 350] }, { t: T.pan0, v: [183, 325, 350] }, { t: T.pan1, v: [545, 325, 350] },
        { t: T.out0, v: [545, 325, 350] }, { t: T.out1, v: M.FULL }]);

      // ── 다시 그리는 요소: 대전체 둘, 자유 전자 여덟
      const line = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      const sym = (g, x, y, col, isPlus) => {
        M.el('circle', { cx: x, cy: y, r: 6.8, fill: 'none', stroke: col, 'stroke-width': 0.7 }, g);
        M.el('path', Object.assign({ d: `M${x - 3.1} ${y}H${x + 3.1}` + (isPlus ? `M${x} ${y - 3.1}V${y + 3.1}` : ''), stroke: col, 'stroke-width': 0.8 }, line), g);
      };
      S = { side: [] };
      SIDE.forEach((sd, k) => {
        const rod = M.el('g', {});
        M.el('rect', Object.assign({ x: sd.rod, y: 233, width: 22, height: 74, stroke: sd.col, 'stroke-width': 1.5 }, line), rod);
        [248, 270, 292].forEach(y => sym(rod, sd.rod + 11, y, sd.col, sd.plus));
        const el = sd.home.map((_, i) => { const g = M.el('g', {}); sym(g, 0, 0, BLUE, false); return { g, f: 1.9 + 0.31 * ((i * 3 + k) % 5), p: 1.7 * i + 0.9 * k }; });
        // 대전체를 치웠다가 다시 가져올 때 지웠다 다시 쓰는 화살표와 이름표
        const labels = [M.line('자유 전자 이동', k), M.line('가까운 쪽', k), M.line('먼 쪽', k)];
        S.side.push({ sd, rod, el, arrow: M.R[k ? 'arrR' : 'arrL'], labels });
      });

      S.band = M.bandBehind('전체는 중성', '#b0e98d');
      M.hud.innerHTML = '<div class="chip" id="dChip"><span id="dName"></span><span class="trk"><i id="dKnob"></i></span><b id="dTxt"></b></div>';
      S.chip = document.getElementById('dChip'); S.name = document.getElementById('dName');
      S.knob = document.getElementById('dKnob'); S.txt = document.getElementById('dTxt');
    },

    frame(M, t) {
      const { prog, clamp, lerp, ease } = M;
      const mine = t < T.swap + 0.15 ? 1 : 0;
      const jit = 1.0 * (1 - prog(t, T.calm, 0.25));
      const g = gone(M, t);

      S.side.forEach((s, k) => {
        const sd = s.sd, c = near(M, sd, t);
        // 대전체: 처음에는 화면 밖에서 들어오고, 치울 때는 조금 물러나며 사라진다
        const dx = -FAR * (1 - prog(t, sd.tin[0], sd.tin[1] - sd.tin[0], ease.out)) - AWAY * g;
        s.rod.setAttribute('transform', `translate(${dx.toFixed(2)},0)`);
        s.rod.style.opacity = (t < sd.tin[0] - 0.05 ? 0 : 1 - g) * mine;
        // 자유 전자: 가까울수록 많이 쏠린다(조금 늦게 따라온다). 원자핵은 원본 그대로 제자리
        s.el.forEach((e, i) => {
          const pull = Math.pow(near(M, sd, t - LAG - 0.03 * i), 1.4);
          const x = lerp(sd.home[i], sd.pulled[i], pull) + jit * Math.sin(TAU * e.f * t + e.p);
          const y = EY + jit * Math.cos(TAU * e.f * 0.8 * t + 2 * e.p);
          e.g.setAttribute('transform', `translate(${x.toFixed(2)},${y.toFixed(2)})`);
          e.g.style.opacity = mine;
        });
        // 치우면 전하 분리가 사라지므로 화살표와 이름표도 지웠다가, 다시 가져오면 다시 쓴다
        if (t >= T.away[0]) {
          const off = 1 - prog(t, T.away[0], 0.3);
          for (const o of s.arrow.paths) {
            if (t < T.redo) { o.el.style.opacity = off; continue; }
            if (o.len > 12) {
              const u = prog(t, T.redo, 0.4, ease.io);
              o.el.style.strokeDasharray = u >= 1 ? '' : o.len + ' ' + o.len;
              o.el.style.strokeDashoffset = u >= 1 ? '' : (o.len * (1 - u)).toFixed(2);
              o.el.style.opacity = u > 0.004 ? 1 : 0;
            } else o.el.style.opacity = prog(t, T.redo + 0.4, 0.1);
          }
          s.labels.forEach((L, j) => {
            const t0 = T.redo + 0.1 + 0.25 * j;
            for (const o of L.list) o.el.style.opacity = t < t0 ? off : prog(t, t0, 0.3);     // 글자는 쓰지 않고 통째로 다시 나타난다
          });
        }
      });

      S.band.set(prog(t, T.band, 0.5, ease.io));

      // ── 표시 칸: 지금 보고 있는 쪽 대전체의 거리
      const k = t < (T.pan0 + T.pan1) / 2 ? 0 : 1, c = near(M, SIDE[k], t);
      S.name.textContent = SIDE[k].name;
      S.knob.style.transform = `translateX(${(120 * c).toFixed(1)}px)`;
      S.knob.style.background = SIDE[k].col;
      S.txt.textContent = c > 0.5 ? '가까이' : '멀리';
      S.chip.style.opacity = prog(t, 0.05, 0.2) * (1 - prog(t, T.pan0 - 0.05, 0.25) + prog(t, T.pan1 - 0.2, 0.25)) * (1 - prog(t, T.out0 - 0.15, 0.3));
    }
  });
})();
