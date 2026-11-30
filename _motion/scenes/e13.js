/* 전기와 자기 13쪽 · 코일의 자기장과 전자석 */
(function () {
  const TAU = Math.PI * 2, DT = 1 / 240;
  // 왼쪽 코일(나선): 한 바퀴에 23.571pt 나아간다. u 가 늘어나는 쪽이 카드에 그려진 전류 방향(앞쪽 도선에서 위로)
  const HX = u => 111.5 + 23.571 * u + 9.9 * Math.sin(TAU * u), HY = u => 307 - 29.7 * Math.cos(TAU * u), TURNS = 7;
  // 전류 I(t): +1 이 카드 그림 상태. 세게 → 반대로 → 끊음 → 다시 원래대로
  const IK = [[0, 0], [0.3, 0], [1.5, 1], [2.2, 1], [3.0, -1], [3.6, -1], [3.9, 0], [4.75, 0], [5.15, 1]];
  // 전자석 회로 전류 J(t): 0 → 절반 → 최대 → 끊음
  const JK = [[0, 0], [5.25, 0], [5.5, 0.5], [6.25, 0.5], [6.5, 1], [7.25, 1], [7.38, 0]];
  const T = { pan0: 4.35, pan1: 5.1, on1: 5.38, on2: 6.4, off: 7.3, out0: 7.85, out1: 8.65, band: 10.2, swap: 11.5 };
  // 자기력선이 나타나는 전류 세기(약할 때는 적게, 셀수록 많이 = 촘촘하게)
  const LV = { c: [0.06, 0.28], l1: [0.10, 0.34], s: [0.40, 0.62], l2: [0.68, 0.92] };
  const INNER = [[307, 'c'], [295.45, 's'], [318.55, 's']];
  const LOOPS = [[-66, 257.5, 'l1'], [66, 356.5, 'l1'], [-89.1, 240.18, 'l2'], [89.1, 373.82, 'l2']];
  // 클립: 바닥에 놓인 자리 → 못 머리에 붙는 자리 [x, y, 각도]
  const CLIPS = [
    { rest: [444, 347.4, 0], att: [459.2, 277.2, 155], lvl: 1, d: 0 },
    { rest: [427, 347.4, 0], att: [460.3, 296.8, 140], lvl: 1, d: 0.1 },
    { rest: [436, 342.5, -5], att: [448.6, 286.8, 120], lvl: 2, d: 0 },
    { rest: [410, 347.4, 0], att: [452.6, 308.8, 105], lvl: 2, d: 0.1 }
  ];
  const PI = [], PJ = [];
  let S = null;

  function keyVal(K, t, ease) {
    if (t <= K[0][0]) return K[0][1];
    for (let i = 0; i < K.length - 1; i++) {
      const a = K[i], b = K[i + 1];
      if (t < b[0]) return a[1] + (b[1] - a[1]) * ease((t - a[0]) / (b[0] - a[0]));
    }
    return K[K.length - 1][1];
  }
  const look = (tab, t) => { const x = t / DT, i = Math.min(tab.length - 2, Math.floor(x)); return tab[i] + (tab[i + 1] - tab[i]) * (x - i); };

  Motion.scene({
    id: 'e13', duration: 12, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path', isUse = o => o.tag === 'use';
      let a = 0, b = 0;
      for (let i = 0; i <= this.duration / DT + 1; i++) {
        PI.push(a); PJ.push(b);
        a += keyVal(IK, i * DT, M.ease.io) * DT; b += keyVal(JK, i * DT, M.ease.io) * DT;
      }

      // ── 왼쪽 코일 그림: 다시 그릴 것은 숨긴다
      R('fld0', [95, 236, 292, 378], { hide: true, filter: o => isPath(o) && o.stroke === '#3f7a62' });
      R('carr0', [138, 293, 243, 319], { hide: true, filter: o => isPath(o) && o.stroke === '#a44c44' && o.sw > 2 });
      R('N0', [74, 294, 93, 322], { hide: true, filter: isUse }); R('S0', [296, 294, 312, 322], { hide: true, filter: isUse });
      R('curPtr', [89, 253, 126, 288], { filter: o => isPath(o) && o.stroke === '#a44c44' && o.sw < 1.2 });
      R('lblCur', [45, 232, 76, 258], { filter: isUse });
      // ── 오른쪽 전자석 그림의 이름표
      R('coilPtr', [574, 251, 642, 263], { filter: o => isPath(o) && o.stroke === '#a44c44' && o.sw < 1.2 });
      R('corePtr', [619, 283, 645, 305], { filter: o => isPath(o) && o.stroke === '#6a767c' && o.sw < 1.1 });
      R('lblCoil', [639, 234, 671, 260], { filter: isUse }); R('lblCore', [646, 290, 676, 316], { filter: isUse });
      M.autoText();

      // ── 나타나는 때
      show('lblCur', 0.12, 0.25); show('curPtr', 0.25, 0.3, 'draw');
      M.showText('코일 내부 자기장', 0.95, 0.55); M.showText('엄지 쪽', 1.6, 0.55);
      M.showText('전자석 = 코일', 4.95, 0.5);
      show('lblCoil', 5.05, 0.2); show('coilPtr', 5.1, 0.25, 'draw'); show('lblCore', 5.2, 0.2); show('corePtr', 5.25, 0.25, 'draw');
      M.showText('흐를 때만', 5.65, 0.6); M.showText('막대자석처럼', 6.55, 0.6);
      M.writeRest(8.5, 10.1);
      ['fld0', 'carr0', 'N0', 'S0'].forEach(n => show(n, T.swap, 0.15, 'fade'));

      M.camera([{ t: 0, v: [180, 322, 310] }, { t: T.pan0, v: [180, 322, 310] }, { t: T.pan1, v: [545, 262, 330] },
        { t: T.out0, v: [545, 262, 330] }, { t: T.out1, v: M.FULL }]);

      // ── 왼쪽: 다시 그리는 자기력선, 화살표, 극 글자, 전류 알갱이
      S = {};
      const gL = S.gL = M.el('g', {});
      const fl = { fill: 'none', stroke: '#3f7a62', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      S.inner = INNER.map(([y, lv]) => ({ y, lv, line: M.el('path', Object.assign({ 'stroke-width': 1.15 }, fl), gL), head: M.el('path', Object.assign({ 'stroke-width': 1.15 }, fl), gL) }));
      S.loops = LOOPS.map(([h, yp, lv]) => ({ h, yp, lv, line: M.el('path', Object.assign({ 'stroke-width': 1.32 }, fl), gL), head: M.el('path', Object.assign({ 'stroke-width': 1.32 }, fl), gL) }));
      S.carr = [0, 94.28].map(dx => ({ dx, el: M.el('path', { fill: 'none', stroke: '#a44c44', 'stroke-width': 2.23, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gL) }));
      // 극 글자는 원본 글자를 그대로 베껴 쓴다(굵기가 같다). 바뀐 자리는 옆으로 옮긴 사본
      const copy = (name, dx) => {
        const g = M.el('g', { transform: `translate(${dx},0)` }, gL);
        M.R[name].list.forEach(o => { const c = o.el.cloneNode(true); c.style.opacity = ''; g.appendChild(c); });
        return g;
      };
      S.nL = copy('N0', 0); S.sR = copy('S0', 0); S.sL = copy('S0', -221.1); S.nR = copy('N0', 221.1);
      S.dots = []; for (let i = 0; i < 16; i++) S.dots.push(M.el('circle', { r: 1.5, fill: '#d2402f' }));

      // ── 오른쪽: 회로를 도는 전류 알갱이와 클립
      let d = 'M545.4 333.8L601.4 333.8L601.4 293.2';
      for (let k = 6; k >= 0; k--) {
        const x = 16.8 * k;
        d += `C${(503.4 + x).toFixed(1)} 244.2 ${(476.8 + x).toFixed(1)} 244.2 ${(485.2 + x).toFixed(1)} 293.2`;
        if (k > 0) d += `L${(500.6 + x - 16.8).toFixed(1)} 293.2`;
      }
      d += 'L485.2 333.8L528.6 333.8';
      S.track = M.el('path', { d, fill: 'none', stroke: 'none' });
      S.trackLen = S.track.getTotalLength();
      S.cdots = []; for (let i = 0; i < Math.ceil(S.trackLen / 17); i++) S.cdots.push(M.el('circle', { r: 1.45, fill: '#d2402f' }));
      const gC = S.gC = M.el('g', {});
      S.clips = CLIPS.map(c => {
        const g = M.el('g', {}, gC);
        M.el('rect', { x: -7.5, y: -2.5, width: 15, height: 5, rx: 2.5, fill: '#fffcf7', stroke: '#6a767c', 'stroke-width': 0.95 }, g);
        M.el('path', { d: 'M-3.6 -0.85H4.7a0.85 0.85 0 0 1 0 1.7H-3.6', fill: 'none', stroke: '#6a767c', 'stroke-width': 0.8, 'stroke-linecap': 'round' }, g);
        return Object.assign({ g }, c);
      });

      S.band = M.bandBehind('흐를 때만', '#b0e98d');

      M.hud.innerHTML = '<div class="chip" id="curChip"><span>전류 세기</span><span class="gauge"><i id="gFill"></i></span>' +
        '<span id="dirBox"><span>방향</span><svg viewBox="0 0 40 56"><path id="dirArr" d="M20 50V8M7 23L20 8L33 23"/></svg></span></div>';
      S.chip = document.getElementById('curChip'); S.fill = document.getElementById('gFill');
      S.dirBox = document.getElementById('dirBox'); S.dirArr = document.getElementById('dirArr');
    },

    frame(M, t) {
      const { prog, clamp, lerp, ease } = M;
      const I = keyVal(IK, t, ease.io), B = Math.abs(I), pos = I >= 0;
      const sw = 1 - prog(t, T.swap, 0.15);
      const lvA = k => clamp((B - LV[k][0]) / (LV[k][1] - LV[k][0]));

      // ── 왼쪽 코일: 자기력선(안쪽은 S→N, 바깥은 N→S). 전류가 반대면 선을 반대쪽에서 긋고 화살촉도 뒤집는다
      for (const o of S.inner) {
        const u = lvA(o.lv), y = o.y.toFixed(2);
        o.line.setAttribute('d', pos ? `M276.5 ${y}L111.5 ${y}` : `M111.5 ${y}L276.5 ${y}`);
        M.dash(o.line, u); o.line.style.opacity = (u > 0.004 ? 1 : 0) * sw;
        o.head.setAttribute('d', pos ? `M116.62 ${(o.y - 2.67).toFixed(2)}L111.5 ${y}L116.62 ${(o.y + 2.67).toFixed(2)}` : `M271.38 ${(o.y - 2.67).toFixed(2)}L276.5 ${y}L271.38 ${(o.y + 2.67).toFixed(2)}`);
        o.head.style.opacity = clamp(u * 4 - 3) * sw;
      }
      for (const o of S.loops) {
        const u = lvA(o.lv), cy = (307 + o.h).toFixed(2), yp = o.yp;
        o.line.setAttribute('d', pos ? `M111.5 307C30.65 ${cy} 357.35 ${cy} 276.5 307` : `M276.5 307C357.35 ${cy} 30.65 ${cy} 111.5 307`);
        M.dash(o.line, u); o.line.style.opacity = (u > 0.004 ? 1 : 0) * sw;
        o.head.setAttribute('d', `M185.8 ${yp}H205.6` + (pos ? `M200.3 ${(yp - 2.7).toFixed(2)}L205.6 ${yp}L200.3 ${(yp + 2.7).toFixed(2)}` : `M191.1 ${(yp - 2.7).toFixed(2)}L185.8 ${yp}L191.1 ${(yp + 2.7).toFixed(2)}`));
        o.head.style.opacity = clamp(u * 4 - 3) * sw;
      }
      for (const o of S.carr) {
        o.el.setAttribute('d', pos ? M.arrowD(142.85 + o.dx, 316.9, 144.5 + o.dx, 295.45) : M.arrowD(144.5 + o.dx, 295.45, 142.85 + o.dx, 316.9));
        o.el.style.opacity = clamp(B * 3.5) * sw;
      }
      const pole = clamp((B - 0.08) / 0.22) * sw;
      S.nL.style.opacity = S.sR.style.opacity = pos ? pole : 0;
      S.sL.style.opacity = S.nR.style.opacity = pos ? 0 : pole;

      const fade = 1 - prog(t, T.swap - 0.1, 0.25);
      const ph = look(PI, t) * 1.5, gapU = TURNS / S.dots.length, da = clamp(B * 5) * fade;
      S.dots.forEach((dot, i) => {
        const u = (((ph + i * gapU) % TURNS) + TURNS) % TURNS, front = (u % 1) >= 0.5;
        const edge = clamp(u / 0.12) * clamp((TURNS - u) / 0.12);
        dot.setAttribute('cx', HX(u).toFixed(2)); dot.setAttribute('cy', HY(u).toFixed(2));
        dot.setAttribute('r', front ? 1.55 : 1.15);
        dot.style.opacity = da * edge * (front ? 1 : 0.5);
      });

      // ── 오른쪽 전자석: 회로 전류와 클립
      const J = keyVal(JK, t, ease.io), pj = look(PJ, t) * 62, n = S.cdots.length, gap = S.trackLen / n;
      const ja = clamp(J * 6);
      S.cdots.forEach((dot, i) => {
        if (ja < 0.01) { dot.style.opacity = 0; return; }
        const s = (pj + i * gap) % S.trackLen, p = S.track.getPointAtLength(s);
        dot.setAttribute('cx', p.x.toFixed(2)); dot.setAttribute('cy', p.y.toFixed(2));
        dot.style.opacity = ja * clamp(s / 6) * clamp((S.trackLen - s) / 6);
      });
      const clipA = prog(t, 4.75, 0.3) * (1 - prog(t, T.out0 + 0.1, 0.35));
      for (const c of S.clips) {
        const u = prog(t, (c.lvl === 1 ? T.on1 : T.on2) + c.d, 0.3, ease.in);
        let x = lerp(c.rest[0], c.att[0], u), y = lerp(c.rest[1], c.att[1], u) - 9 * Math.sin(Math.PI * u) * (1 - u), ang = lerp(c.rest[2], c.att[2], u);
        const tau = t - T.off - c.d * 0.5;
        if (tau > 0) {                                   // 전류가 끊기면 붙어 있던 자리에서 그대로 떨어진다
          const fy = Math.min(347.4, c.att[1] + 520 * tau * tau), k = clamp((fy - c.att[1]) / (347.4 - c.att[1]));
          x = c.att[0] - 3 * k; y = fy; ang = lerp(c.att[2], 180, k);
        }
        c.g.setAttribute('transform', `translate(${x.toFixed(2)},${y.toFixed(2)}) rotate(${ang.toFixed(1)})`);
      }
      S.gC.style.opacity = clipA;

      S.band.set(prog(t, T.band, 0.5, ease.io));

      // ── 표시 칸: 왼쪽 코일일 때는 세기와 방향, 전자석일 때는 세기
      const left = t < (T.pan0 + T.pan1) / 2, val = left ? B : J;
      S.fill.style.width = (100 * val).toFixed(1) + '%';
      S.dirBox.style.display = left ? 'flex' : 'none';
      S.dirArr.style.transform = pos ? 'none' : 'rotate(180deg)';
      S.dirArr.style.opacity = B > 0.05 ? 1 : 0.15;
      S.chip.style.opacity = left ? prog(t, 0.05, 0.2) * (1 - prog(t, T.pan0 - 0.05, 0.25)) : prog(t, T.pan1 - 0.1, 0.25) * (1 - prog(t, T.out0 - 0.15, 0.3));
    }
  });
})();
