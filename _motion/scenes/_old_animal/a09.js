/* 동물과 에너지 9쪽 · 혈액의 성분과 기능
   혈장이 흐르며 영양소와 적혈구를 실어 나르고(큰 적혈구는 산소를 붙인 채),
   백혈구는 위족을 뻗어 세균을 끌어들여 없애고, 혈소판은 상처로 모여 엉긴다. */
(function () {
  const T = { pan0: 3.6, pan1: 4.5, out0: 7.5, out1: 8.4, settle: 8.4, fade: 8.1, swap: 9.0, fib: 7.0 };
  const V = 26, VBIG = 14, TAU0 = 1.6;             // 혈장 흐름 빠르기(pt/s), 멈출 때 느려지는 시간
  const X0 = 57, X1 = 569;                         // 혈관 안쪽 왼쪽·오른쪽 끝
  const WC = [305, 213.5], WR = 23;                // 백혈구 가운데, 반지름
  const BAC = [349, 205];                          // 세균 처음 자리
  const PLT_T = [5.2, 5.75, 6.3, 6.85], VP = 28;   // 혈소판이 상처에 닿는 때
  let S = null;

  // 남은 거리: 끝나기 TAU0 전부터 고르게 느려져 0 에서 멈춘다
  const remain = (t, te, tau0) => { const u = te - t; return u <= 0 ? 0 : u >= tau0 ? u - tau0 / 2 : u * u / (2 * tau0); };
  const wrap = x => X0 + ((((x - X0) % (X1 - X0)) + (X1 - X0)) % (X1 - X0));
  const toCard = (M, node) => M.card.getScreenCTM().inverse().multiply(node.getScreenCTM());
  function cloneTo(M, list, parent) {
    const g = M.el('g', {}, parent);
    list.slice().sort((a, b) => a.i - b.i).forEach(o => {
      const m = toCard(M, o.el.parentNode);
      const w = M.el('g', { transform: `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})` }, g);
      const c = o.el.cloneNode(true); c.style.opacity = ''; c.removeAttribute('clip-path'); w.appendChild(c);
    });
    return g;
  }
  const bboxOf = list => list.reduce((b, o) => [Math.min(b[0], o.x0), Math.min(b[1], o.y0), Math.max(b[2], o.x1), Math.max(b[3], o.y1)], [1e9, 1e9, -1e9, -1e9]);

  Motion.scene({
    id: 'a09', duration: 10, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      // 적혈구(작은 것 다섯, 큰 것 하나 + 산소)
      const small = [[92.2, 180], [173, 242.4], [211.9, 188.5], [385.5, 226.1], [523, 191.3]];
      small.forEach((c, k) => R('rbc' + k, [c[0] - 9, c[1] - 6, c[0] + 9, c[1] + 6], { hide: true, filter: isPath }));
      R('rbcBig', [175, 197, 204, 217], { hide: true, filter: isPath });
      // 백혈구, 혈소판, 섬유(엉김)
      R('wbc', [279, 189, 331, 238], { hide: true, filter: isPath });
      R('fib', [478, 274, 506, 285], { hide: true, filter: o => isPath(o) && o.stroke === '#aa7758' });
      R('plt', [478, 270, 507, 285], { hide: true, filter: isPath });
      M.autoText();
      ['rbc0', 'rbc1', 'rbc2', 'rbc3', 'rbc4', 'rbcBig', 'wbc', 'plt'].forEach(n => M.show(n, T.swap, 0.05, 'fade'));
      M.show('fib', T.fib, 0.6, 'draw');

      const VA_ = [190, 240, 360], VB_ = [426, 240, 360];
      M.camera([{ t: 0, v: VA_ }, { t: T.pan0, v: VA_ }, { t: T.pan1, v: VB_ }, { t: T.out0, v: VB_ }, { t: T.out1, v: M.FULL }]);

      S = { g: M.el('g', {}) };
      // 혈장 속 영양소 알갱이
      const rnd = M.rng(909);
      S.nut = [];
      for (let k = 0; k < 16; k++) {
        const x = X0 + (k + rnd() * 0.7) * (X1 - X0) / 16, y = 170 + rnd() * 95;
        S.nut.push({ x, y, ph: rnd() * 6.28, el: M.el('circle', { r: 1.7, fill: '#e3bd68', stroke: '#966e2f', 'stroke-width': 0.65 }, S.g) });
      }
      // 적혈구 복제
      S.rbc = [];
      small.concat([null]).forEach((c, k) => {
        const reg = M.R[k < small.length ? 'rbc' + k : 'rbcBig'], bb = bboxOf(reg.list);
        const cx = (bb[0] + bb[2]) / 2, cy = (bb[1] + bb[3]) / 2;
        S.rbc.push({ cx, cy, big: k === small.length, ph: rnd() * 6.28, g: cloneTo(M, reg.list, S.g) });
      });
      // 혈소판 복제(마름모 넷: 채움·선 짝)
      const pl = M.R.plt.list, groups = {};
      pl.forEach(o => { const key = Math.round(o.cx * 2) + ',' + Math.round(o.cy * 2); (groups[key] = groups[key] || []).push(o); });
      S.plt = Object.values(groups).sort((a, b) => a[0].i - b[0].i).map((list, j) => {
        const bb = bboxOf(list), fx = (bb[0] + bb[2]) / 2, fy = (bb[1] + bb[3]) / 2;
        return { fx, fy, ta: PLT_T[j % PLT_T.length], g: cloneTo(M, list, S.g) };
      });
      // 백혈구: 위족(선은 몸 아래, 채움은 몸 위) + 세균 + 핵
      const wl = M.R.wbc.list, nuc = wl.filter(o => o.w < 30), body = wl.filter(o => o.w >= 30);
      S.w = M.el('g', {}, S.g);
      S.lobeS = M.el('ellipse', { fill: '#886496', stroke: '#886496', 'stroke-width': 2.84 }, S.w);
      S.wBody = cloneTo(M, body, S.w);
      S.lobeF = M.el('ellipse', { fill: '#e6e0ef' }, S.w);
      S.bac = M.el('g', {}, S.w);
      M.el('rect', { x: -5.4, y: -2.6, width: 10.8, height: 5.2, rx: 2.6, fill: '#cfe3a6', stroke: '#5e7b4e', 'stroke-width': 0.9 }, S.bac);
      M.el('path', { d: 'M-2.6 -0.6h1.4M1 0.8h1.4', stroke: '#5e7b4e', 'stroke-width': 0.7, 'stroke-linecap': 'round', fill: 'none' }, S.bac);
      S.wNuc = cloneTo(M, nuc, S.w);
    },

    frame(M, t) {
      const { prog, clamp, lerp, ease } = M;
      const fade = 1 - prog(t, T.fade, 0.5), clone = t < T.swap + 0.06 ? 1 : 0;

      // 영양소: 혈장을 따라 흐른다
      const rN = V * remain(t, T.settle, TAU0);
      for (const n of S.nut) {
        const x = wrap(n.x - rN), y = n.y + 1.6 * Math.sin(0.8 * t + n.ph);
        n.el.setAttribute('cx', x.toFixed(2)); n.el.setAttribute('cy', y.toFixed(2));
        n.el.style.opacity = (clamp((x - X0) / 8) * clamp((X1 - x) / 8) * fade).toFixed(3);
      }
      // 적혈구: 같은 흐름을 타고 오른쪽으로, 끝에서 제자리에 멈춘다
      for (const r of S.rbc) {
        const d = (r.big ? VBIG : V) * remain(t, T.settle, TAU0), calm = clamp(d / 30);
        const x = r.big ? r.cx - d : wrap(r.cx - d), dx = x - r.cx;
        const dy = 2.4 * Math.sin(0.9 * t + r.ph) * calm, rot = 14 * Math.sin(0.55 * t + r.ph) * calm;
        r.g.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)}) rotate(${rot.toFixed(1)} ${r.cx.toFixed(2)} ${r.cy.toFixed(2)})`);
        r.g.style.opacity = (r.big ? clamp((x - X0 - 6) / 10) : clamp((x - X0) / 9) * clamp((X1 - x) / 9)) * clone;
      }
      // 혈소판: 흐름을 타고 오다가 상처 자리로 내려앉는다
      for (const p of S.plt) {
        const left = VP * remain(t, p.ta, 0.8);          // 남은 거리
        let x = p.fx, y = p.fy;
        if (left > 0) {
          const near = 34;                               // 마지막 34pt 는 상처 쪽으로 휘어 들어감
          if (left > near) { x = p.fx - left; y = 262.5 + (p.fy - 278) * 0.2; }
          else { const u = 1 - left / near, e = u * u * (3 - 2 * u); x = p.fx - left; y = lerp(262.5 + (p.fy - 278) * 0.2, p.fy, e); }
        }
        p.g.setAttribute('transform', `translate(${(x - p.fx).toFixed(2)} ${(y - p.fy).toFixed(2)})`);
        p.g.style.opacity = clamp((x - X0) / 9) * clone;
      }

      // 백혈구: 세균 쪽으로 기어가며 위족을 뻗어 끌어들이고, 세균은 안에서 사라진다
      const dxW = -14 * (1 - prog(t, 1.2, 3.4, ease.io));
      const c = [WC[0] + dxW, WC[1]];
      const reach = prog(t, 2.0, 1.3, ease.io);
      const bwig = 9 * Math.sin(2.4 * t);
      const pull = prog(t, 3.35, 1.4, ease.io);           // 0: 제자리, 1: 백혈구 안쪽
      const inside = [c[0] + 4, c[1] - 1];
      const bx = lerp(BAC[0], inside[0], pull), by = lerp(BAC[1], inside[1], pull);
      const digest = prog(t, 4.4, 1.0);
      S.bac.setAttribute('transform', `translate(${bx.toFixed(2)} ${by.toFixed(2)}) rotate(${(bwig * (1 - pull) + 35 * pull).toFixed(1)}) scale(${(1 - 0.45 * digest).toFixed(3)})`);
      S.bac.style.opacity = (1 - digest).toFixed(3);
      S.wBody.setAttribute('transform', `translate(${dxW.toFixed(2)} 0)`);
      S.wNuc.setAttribute('transform', `translate(${dxW.toFixed(2)} 0)`);
      // 위족 끝은 세균에 닿아 있다: 뻗을 때는 길이가 늘고, 끌어들일 때는 세균을 따라 줄어든다
      const ang = Math.atan2(by - c[1], bx - c[0]);
      const gap = Math.max(0, Math.hypot(bx - c[0], by - c[1]) - WR + 2);
      const L = pull > 0 ? gap : reach * gap;
      const lc = [c[0] + Math.cos(ang) * (WR - 5 + L / 2), c[1] + Math.sin(ang) * (WR - 5 + L / 2)];
      const lop = clamp(L / 2.5);
      [S.lobeS, S.lobeF].forEach(e => {
        M.set(e, { cx: lc[0].toFixed(2), cy: lc[1].toFixed(2), rx: (L / 2 + 6.5).toFixed(2), ry: (6.8 + 1.2 * clamp(L / 10)).toFixed(2),
          transform: `rotate(${(ang * 180 / Math.PI).toFixed(1)} ${lc[0].toFixed(2)} ${lc[1].toFixed(2)})` });
        e.style.opacity = lop * clone;
      });
      S.wBody.style.opacity = S.wNuc.style.opacity = clone;
    }
  });
})();
