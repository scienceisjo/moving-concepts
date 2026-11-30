/* 별과 우주 2쪽 · 시차 (물체가 가까울수록, 관측 지점 사이가 멀수록 시차가 커진다) */
(function () {
  const BG = 224, EYE = 350;                               // 먼 배경 선, 눈 높이
  // 왼쪽: 두 눈은 그대로, 손가락 끝이 (188, y) 에서 눈 쪽으로 다가온다
  const L = { x: 188, eL: 123, eR: 253, far: 250, near: 296, r0: 25, r1: 30 };
  // 오른쪽: 손가락 끝은 (550, 259) 그대로, 두 눈 사이가 벌어진다(가운데에서 한쪽 눈까지 34 → 86)
  const Rt = { x: 550, y: 259, a0: 34, a1: 86, r0: 28, r1: 43, dimY: 377 };
  const T = { liveL: 1.35, mv0: 1.55, mv1: 3.15, pan0: 4.6, pan1: 5.3, liveR: 6.4, wd0: 6.6, wd1: 8.1, out0: 9.0, out1: 9.8, bandL: 11.3, bandR: 11.6, swap: 12.5 };
  const BLUE = '#286ca6', RED = '#b75032';
  let S = null;

  // 눈 (ex, EYE) 에서 물체 (ox, oy) 를 지나 먼 배경에 닿는 자리
  const hit = (ex, ox, oy) => ex + (ox - ex) * (EYE - BG) / (EYE - oy);
  // 물체에서 두 눈을 본 방향 사이의 각 = 시차(도)
  const parallax = (ox, oy, e1, e2) => (Math.atan2(e2 - ox, EYE - oy) - Math.atan2(e1 - ox, EYE - oy)) * 180 / Math.PI;
  function arcD(ox, oy, r, e1, e2) {
    const p = ex => { const dx = ex - ox, dy = EYE - oy, n = Math.hypot(dx, dy); return (ox + r * dx / n).toFixed(2) + ' ' + (oy + r * dy / n).toFixed(2); };
    return `M${p(e1)}A${r.toFixed(2)} ${r.toFixed(2)} 0 0 0 ${p(e2)}`;
  }

  Motion.scene({
    id: 's02', duration: 13.4, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      const col = (c, f) => o => isPath(o) && o.stroke === c && (!f || f(o));
      const dot = c => o => isPath(o) && (o.stroke === c || o.fill === '#fffefc');
      // ── 결론 줄의 주황 띠는 따로 떼어 끝에서 긋는다
      R('cbL', [26, 379, 354, 401], { big: true, filter: o => o.fill === '#f8c59e' });
      R('cbR', [383, 379, 714, 401], { big: true, filter: o => o.fill === '#f8c59e' });
      // ── 왼쪽 그림
      R('farLn0', [100, 220, 280, 352], { hide: true, filter: col(BLUE, o => o.sw === 1) });
      R('farDot', [166, 219, 210, 229], { filter: dot(BLUE) });
      R('farArc', [172, 268, 204, 277], { filter: col(BLUE, o => o.sw > 1.5) });
      R('ptrFar', [194, 251, 257, 264], { filter: col(BLUE) }); R('ptrSmallL', [142, 272, 182, 279], { filter: col(BLUE) });
      R('nearLn0', [100, 220, 280, 352], { hide: true, filter: col(RED, o => o.sw === 1) });
      R('nearDot0', [96, 219, 280, 229], { hide: true, filter: dot(RED) });
      R('nearArc0', [162, 313, 214, 328], { hide: true, filter: col(RED, o => o.sw > 1.5) });
      R('nearFin0', [182, 294, 194, 318], { hide: true, filter: o => isPath(o) && (o.fill === '#ffe0bc' || o.stroke === RED) });
      R('ptrNear', [194, 297, 246, 307], { filter: col(RED) }); R('ptrBigL', [122, 318, 171, 323], { filter: col(RED) });
      R('farFin', [182, 248, 194, 272], { filter: isPath });
      // ── 오른쪽 그림
      R('narLn0', [514, 222, 586, 352], { hide: true, filter: col(BLUE, o => o.sw === 1) });
      R('narDot', [533, 219, 567, 229], { filter: dot(BLUE) });
      R('narArc', [538, 283, 562, 289], { filter: col(BLUE, o => o.sw > 1.5) });
      R('ptrSmallR', [559, 283, 598, 296], { filter: col(BLUE) });
      R('widLn0', [462, 222, 638, 352], { hide: true, filter: col(RED, o => o.sw === 1) });
      R('widDot0', [513, 219, 587, 229], { hide: true, filter: dot(RED) });
      R('widArc0', [518, 288, 582, 304], { hide: true, filter: col(RED, o => o.sw > 1.5) });
      R('widEyeL0', [454, 344, 474, 356], { hide: true, filter: isPath }); R('widEyeR0', [626, 344, 646, 356], { hide: true, filter: isPath });
      R('widDim0', [462, 372, 638, 382], { hide: true, filter: col(RED) });
      R('ptrBigR', [468, 289, 523, 296], { filter: col(RED) });
      R('sameFin', [544, 257, 556, 281], { filter: isPath });
      M.autoText();

      // ── 나타나는 때
      M.keep('물체와의 거리에', '관측 지점 사이 거리는', '왼눈', '오른눈', '관측 간격 같음', '같은 손가락', '좁음', 'farFin', 'sameFin');
      M.keep(M.line('먼 배경', 1), M.line('먼 배경', 2));   // 0번은 맨 위 설명 줄('먼 배경에 대해')
      show('farDot', 0.7, 0.15, 'fade'); show('farArc', 0.8, 0.2, 'fade');
      M.showText('먼 손가락', 0.5, 0.3); show('ptrFar', 0.45, 0.25, 'draw');
      M.showText('시차 작음', 0.95, 0.3, 'write', 0); show('ptrSmallL', 0.9, 0.25, 'draw');
      M.showText('가까운 손가락', 3.2, 0.35); show('ptrNear', 3.15, 0.25, 'draw');
      M.showText('시차 큼', 3.4, 0.3, 'write', 1); show('ptrBigL', 3.35, 0.25, 'draw');
      M.showText('물체가 가까울수록', 3.75, 0.55);
      M.showText('관측 지점 사이 거리에', 4.9, 0.45); M.showText('물체까지의 거리는', 5.15, 0.35);
      show('narDot', 5.85, 0.15, 'fade'); show('narArc', 5.95, 0.2, 'fade');
      M.showText('시차 작음', 6.05, 0.3, 'write', 1); show('ptrSmallR', 6.0, 0.25, 'draw');
      M.showText('넓음', 8.1, 0.2);
      M.showText('시차 큼', 8.25, 0.3, 'write', 0); show('ptrBigR', 8.2, 0.25, 'draw');
      M.showText('관측 지점 사이가', 8.4, 0.55);
      M.writeRest(9.7, 11.2);
      show('cbL', T.bandL, 0.45, 'fade'); show('cbR', T.bandR, 0.45, 'fade');
      ['farLn0', 'nearLn0', 'nearDot0', 'nearArc0', 'nearFin0', 'narLn0', 'widLn0', 'widDot0', 'widArc0', 'widEyeL0', 'widEyeR0', 'widDim0'].forEach(n => show(n, T.swap, 0.15, 'fade'));

      M.camera([{ t: 0, v: [190, 300, 340] }, { t: T.pan0, v: [190, 300, 340] }, { t: T.pan1, v: [550, 300, 340] },
        { t: T.out0, v: [550, 300, 340] }, { t: T.out1, v: M.FULL }]);

      // ── 다시 그리는 것
      S = {};
      const all = S.all = M.el('g', {});
      const copy = (name, parent) => { const g = M.el('g', {}, parent); M.R[name].list.forEach(o => { const c = o.el.cloneNode(true); c.style.opacity = ''; g.appendChild(c); }); return g; };
      const ln = (c, dashed, w, parent) => M.el('path', Object.assign({ fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, dashed ? { 'stroke-dasharray': '3 2' } : {}), parent);
      const dotEl = parent => M.el('circle', { r: 2.6, fill: '#fffefc', stroke: RED, 'stroke-width': 0.85 }, parent);
      // 파란 시선(먼 손가락, 좁은 간격): 눈에서 배경까지 뻗는다
      S.farLn = [L.eL, L.eR].map(ex => ({ ex, el: ln(BLUE, true, 1, all) }));
      S.narLn = [Rt.x - Rt.a0, Rt.x + Rt.a0].map(ex => ({ ex, el: ln(BLUE, true, 1, all) }));
      S.farFin = copy('farFin', all); S.sameFinA = copy('sameFin', all);
      // 왼쪽에서 움직이는 것: 다가오는 손가락, 그 끝을 지나는 두 시선, 배경에 닿는 점, 시차 각
      S.gl = M.el('g', {}, all);
      S.lLn = [L.eL, L.eR].map(ex => ({ ex, el: ln(RED, false, 1, S.gl), dot: dotEl(S.gl) }));
      S.lArc = ln(RED, false, 2, S.gl);
      S.lFin = copy('nearFin0', S.gl);
      // 오른쪽에서 움직이는 것: 벌어지는 두 눈, 시선, 점, 시차 각, 간격 자
      S.gr = M.el('g', {}, all);
      S.rLn = [-1, 1].map(sg => ({ sg, el: ln(RED, false, 1, S.gr), dot: dotEl(S.gr) }));
      S.rArc = ln(RED, false, 2, S.gr);
      S.sameFinB = copy('sameFin', S.gr);
      S.rEye = [copy('widEyeL0', S.gr), copy('widEyeR0', S.gr)];
      S.rDim = ln(RED, false, 1.1, S.gr); S.rDim.setAttribute('stroke-linecap', 'butt');

      M.hud.innerHTML = '<div class="chip" id="pxChip"><span id="pxName"></span><span class="gauge"><i id="pxFill"></i></span><span class="px">시차</span><b id="pxVal"></b></div>';
      S.chip = document.getElementById('pxChip'); S.name = document.getElementById('pxName');
      S.fill = document.getElementById('pxFill'); S.val = document.getElementById('pxVal');
    },

    frame(M, t) {
      const { prog, lerp, ease } = M;
      S.all.style.opacity = 1 - prog(t, T.swap, 0.15);
      const grow = (o, ox, oy, u) => {
        const hx = hit(o.ex, ox, oy);
        o.el.setAttribute('d', `M${o.ex} ${EYE}L${lerp(o.ex, hx, u).toFixed(2)} ${lerp(EYE, BG, u).toFixed(2)}`);
        o.el.style.opacity = u > 0.01 ? 1 : 0;
      };

      // ── 왼쪽: 손가락까지의 거리 d 가 줄면 두 시선 사이 각이 커진다
      S.farLn.forEach((o, i) => grow(o, L.x, L.far, prog(t, 0.15 + 0.08 * i, 0.5, ease.io)));
      const uL = prog(t, T.mv0, T.mv1 - T.mv0, ease.io), tipY = lerp(L.far, L.near, uL);
      for (const o of S.lLn) {
        const hx = hit(o.ex, L.x, tipY);
        o.el.setAttribute('d', `M${o.ex} ${EYE}L${hx.toFixed(2)} ${BG}`);
        o.dot.setAttribute('cx', hx.toFixed(2)); o.dot.setAttribute('cy', BG);
      }
      S.lArc.setAttribute('d', arcD(L.x, tipY, lerp(L.r0, L.r1, uL), L.eL, L.eR));
      S.lFin.setAttribute('transform', `translate(0,${(tipY - L.near).toFixed(2)})`);
      S.gl.style.opacity = prog(t, T.liveL, 0.15);

      // ── 오른쪽: 두 눈 사이가 벌어지면 두 시선 사이 각이 커진다
      S.narLn.forEach((o, i) => grow(o, Rt.x, Rt.y, prog(t, 5.35 + 0.08 * i, 0.5, ease.io)));
      const uR = prog(t, T.wd0, T.wd1 - T.wd0, ease.io), a = lerp(Rt.a0, Rt.a1, uR);
      for (const o of S.rLn) {
        const ex = Rt.x + o.sg * a, hx = hit(ex, Rt.x, Rt.y);
        o.el.setAttribute('d', `M${ex.toFixed(2)} ${EYE}L${hx.toFixed(2)} ${BG}`);
        o.dot.setAttribute('cx', hx.toFixed(2)); o.dot.setAttribute('cy', BG);
      }
      S.rArc.setAttribute('d', arcD(Rt.x, Rt.y, lerp(Rt.r0, Rt.r1, uR), Rt.x - a, Rt.x + a));
      S.rEye[0].setAttribute('transform', `translate(${(Rt.a1 - a).toFixed(2)},0)`);
      S.rEye[1].setAttribute('transform', `translate(${(a - Rt.a1).toFixed(2)},0)`);
      const x0 = (Rt.x - a).toFixed(2), x1 = (Rt.x + a).toFixed(2), y = Rt.dimY;
      S.rDim.setAttribute('d', `M${x0} ${y}H${x1}M${x0} ${y - 3}V${y + 3}M${x1} ${y - 3}V${y + 3}`);
      S.gr.style.opacity = prog(t, T.liveR, 0.15);

      // ── 표시 칸: 바꾸는 값(거리 또는 간격)과 그때의 시차
      const left = t < (T.pan0 + T.pan1) / 2;
      const p = left ? parallax(L.x, tipY, L.eL, L.eR) : parallax(Rt.x, Rt.y, Rt.x - a, Rt.x + a);
      S.name.textContent = left ? '물체까지 거리' : '관측 간격';
      S.fill.style.width = (100 * (left ? (EYE - tipY) / (EYE - L.far) : a / Rt.a1)).toFixed(1) + '%';
      S.val.textContent = Math.round(p) + '°';
      S.chip.style.opacity = left ? prog(t, 0.1, 0.2) * (1 - prog(t, T.pan0 - 0.1, 0.25)) : prog(t, T.pan1 - 0.1, 0.25) * (1 - prog(t, T.out0 - 0.15, 0.3));
    }
  });
})();
