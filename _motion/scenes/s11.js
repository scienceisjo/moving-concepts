/* 별과 우주 11쪽 · 우주는 팽창한다 (풍선 모형)
   풍선 크기 a 하나로 모든 자리를 계산한다. 은하 딱지 자리 = 풍선 중심 + a × (처음 자리). 딱지 크기는 그대로.
   A-B, A-C 간격은 똑같이 a배가 되므로, 처음부터 더 길던 A-C 가 같은 시간에 더 많이 늘어난다. */
(function () {
  const CL = [163, 286], CR = [519, 280], R0 = 65, A1 = 1.4;         // 왼쪽(팽창 전)·오른쪽 풍선 중심, 처음 반지름, 마지막 배율
  // 처음(a = 1) 딱지 자리: 풍선 중심에서 잰 값. 카드의 팽창 후 자리 ÷ 1.4 와 같다
  const P0 = { A: [-37.7, 8.45], B: [-8.45, -9.1], C: [33.8, 3.25] };
  const POFF = 10;                                                  // 화면 표시용: 10 pt 를 1 cm 로 읽는다
  const T = { pan0: 1.7, pan1: 2.5, puff: [2.75, 3.7, 4.65], pd: 0.78, swap: 5.5, out0: 6.2, out1: 7.0, concl: 8.6, off: 9.3 };
  const COL = { AB: '#3f7a62', AC: '#a44c44' };
  let S = null;

  const aOf = (M, t) => 1 + (A1 - 1) / 3 * T.puff.reduce((s, p) => s + M.prog(t, p, T.pd, M.ease.io), 0);
  const pos = (c, p, a) => [c[0] + p[0] * a, c[1] + p[1] * a];
  const f2 = p => p[0].toFixed(2) + ' ' + p[1].toFixed(2);

  function makeRuler(M, g, color) {
    const mk = (w, extra) => M.el('path', Object.assign({ fill: 'none', stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }, extra || {}), g);
    return { ext: mk(0.5, { stroke: '#6a767c', 'stroke-dasharray': '1.5 1.7' }), grow: mk(4.2, { 'stroke-linecap': 'butt', opacity: 0.55 }), base: mk(1.0), ticks: mk(0.8) };
  }
  /* A 에서 X 까지의 간격을 재는 자. off 만큼 옆으로 띄워 그린다. L0 = 처음 간격, u = 긋는 정도 */
  function setRuler(r, A, X, off, L0, u) {
    const L = Math.hypot(X[0] - A[0], X[1] - A[1]), d = [(X[0] - A[0]) / L, (X[1] - A[1]) / L], n = [-d[1], d[0]];
    const at = (s, h) => [A[0] + n[0] * off + d[0] * s + n[0] * h, A[1] + n[1] * off + d[1] * s + n[1] * h];
    const Lu = L * u, sg = Math.sign(off);
    r.base.setAttribute('d', `M${f2(at(0, 0))}L${f2(at(Lu, 0))}`);
    let tk = `M${f2(at(0, -3))}L${f2(at(0, 3))}`;
    for (let s = POFF; s < Lu - 1; s += POFF) tk += `M${f2(at(s, 0))}L${f2(at(s, -1.9 * sg))}`;       // 1 cm 눈금
    if (u >= 1) tk += `M${f2(at(L, -3))}L${f2(at(L, 3))}`;
    if (L > L0 + 0.4) tk += `M${f2(at(L0, -3))}L${f2(at(L0, 3))}`;
    r.ticks.setAttribute('d', tk);
    r.grow.setAttribute('d', L > L0 + 0.05 ? `M${f2(at(L0, 0))}L${f2(at(L, 0))}` : '');
    const g0 = 4.2 * sg, e = (P, s) => `M${f2([P[0] + n[0] * g0, P[1] + n[1] * g0])}L${f2(at(s, -2 * sg))}`;
    r.ext.setAttribute('d', e(A, 0) + (u >= 1 ? e(X, L) : ''));
    r.ext.style.opacity = u > 0 ? 1 : 0; r.base.style.opacity = r.ticks.style.opacity = u > 0 ? 1 : 0;
  }

  Motion.scene({
    id: 's11', duration: 11, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path', isUse = o => o.tag === 'use';
      // ── 오른쪽 풍선(팽창 후 그림)은 통째로 숨기고 다시 그려 부풀린다
      R('stkA', [460, 286, 472, 297], { hide: true, filter: o => isPath(o) && (o.stroke === '#8e4c48' || o.fill === '#8e4c48') });
      R('stkB', [501, 262, 513, 272], { hide: true, filter: o => isPath(o) && (o.stroke === '#8e4c48' || o.fill === '#8e4c48') });
      R('stkC', [560, 279, 572, 290], { hide: true, filter: o => isPath(o) && (o.stroke === '#8e4c48' || o.fill === '#8e4c48') });
      R('ltrA', [472, 279, 489, 302], { hide: true, filter: isUse });
      R('ltrB', [513, 254, 527, 278], { hide: true, filter: isUse });
      R('ltrC', [572, 271, 587, 295], { hide: true, filter: isUse });
      R('knot0', [509, 369, 528, 404], { hide: true, filter: isPath });
      R('bal0', [427, 188, 611, 372], { hide: true, filter: o => isPath(o) && (o.stroke === '#9bb5c9' || (o.stroke === '#325579' && o.w > 100)) });
      R('lA', [131, 281, 148, 305], { filter: isUse }); R('lB', [160, 264, 175, 288], { filter: isUse }); R('lC', [203, 276, 218, 300], { filter: isUse });
      R('arrow', [273, 283, 369, 295], { filter: o => isPath(o) && o.stroke === '#8e4c48' });
      R('concl', [26, 473, 715, 499], { big: true, filter: o => o.fill === '#f8c59e' || isUse(o) });
      M.autoText();

      M.keep('lA', 'lB', 'lC');
      M.showText('팽창 전', 0.15, 0.4);
      show('arrow', T.pan0 + 0.05, 0.5, 'draw'); M.showText('팽창', T.pan0 + 0.25, 0.3, 'write', 3);
      M.showText('팽창 후', T.swap - 0.1, 0.4);
      ['stkA', 'stkB', 'stkC', 'ltrA', 'ltrB', 'ltrC', 'knot0', 'bal0'].forEach(n => show(n, T.swap, 0.05, 'fade'));
      show('concl', T.concl, 0.7);
      M.writeRest(T.out0 + 0.35, T.concl + 0.1);

      const V1 = [165, 310, 330], V2 = [536, 310, 330];
      M.camera([{ t: 0, v: V1 }, { t: T.pan0, v: V1 }, { t: T.pan1, v: V2 }, { t: T.out0, v: V2 }, { t: T.out1, v: M.FULL }]);

      // ── 다시 그리는 풍선
      S = {};
      const g = S.bal = M.el('g', {});
      S.circ = M.el('circle', { cx: CR[0], cy: CR[1], fill: 'none', stroke: '#325579', 'stroke-width': 1.2 }, g);
      S.eq = M.el('ellipse', { cx: CR[0], cy: CR[1], fill: 'none', stroke: '#9bb5c9', 'stroke-width': 0.6 }, g);
      S.mer = M.el('ellipse', { cx: CR[0], cy: CR[1], fill: 'none', stroke: '#9bb5c9', 'stroke-width': 0.6 }, g);
      const copy = (names, parent) => { const gg = M.el('g', {}, parent); names.forEach(nm => M.R[nm].list.slice().sort((a, b) => a.i - b.i).forEach(o => { const c = o.el.cloneNode(true); c.removeAttribute('style'); gg.appendChild(c); })); return gg; };
      S.knot = copy(['knot0'], g);
      S.gal = { A: copy(['stkA', 'ltrA'], g), B: copy(['stkB', 'ltrB'], g), C: copy(['stkC', 'ltrC'], g) };
      // ── 간격을 재는 자: 왼쪽(팽창 전, 그대로), 오른쪽(풍선과 함께 늘어남)
      S.gr = M.el('g', {});
      S.rl = { AB: makeRuler(M, S.gr, COL.AB), AC: makeRuler(M, S.gr, COL.AC) };
      S.rr = { AB: makeRuler(M, S.gr, COL.AB), AC: makeRuler(M, S.gr, COL.AC) };

      M.hud.innerHTML = '<div class="chip" id="bal"><span>풍선 크기</span><b id="balA">1.00</b><span>배</span><em></em><span>늘어난 간격</span>' +
        '<span class="ab">A-B</span><b class="ab" id="dAB">0.0</b><small class="ab">cm</small><span class="ac gap">A-C</span><b class="ac" id="dAC">0.0</b><small class="ac">cm</small></div>';
      S.chip = document.getElementById('bal'); S.balA = document.getElementById('balA'); S.dAB = document.getElementById('dAB'); S.dAC = document.getElementById('dAC');
    },

    frame(M, t) {
      const { prog } = M;
      const a = aOf(M, t), Rr = R0 * a, k = a / A1 - 1;
      // ── 풍선과 딱지: 전부 a 로 계산
      S.circ.setAttribute('r', Rr.toFixed(3));
      S.eq.setAttribute('rx', Rr.toFixed(3)); S.eq.setAttribute('ry', (Rr * 0.22).toFixed(3));
      S.mer.setAttribute('rx', (Rr * 0.34).toFixed(3)); S.mer.setAttribute('ry', Rr.toFixed(3));
      S.knot.setAttribute('transform', `translate(0 ${(Rr - R0 * A1).toFixed(3)})`);
      for (const key of ['A', 'B', 'C']) S.gal[key].setAttribute('transform', `translate(${(P0[key][0] * A1 * k).toFixed(3)} ${(P0[key][1] * A1 * k).toFixed(3)})`);
      S.bal.style.opacity = 1 - prog(t, T.swap + 0.05, 0.05);

      // ── 자
      const L0 = { AB: Math.hypot(P0.B[0] - P0.A[0], P0.B[1] - P0.A[1]), AC: Math.hypot(P0.C[0] - P0.A[0], P0.C[1] - P0.A[1]) };
      const uAB = prog(t, 0.3, 0.45, M.ease.io), uAC = prog(t, 0.65, 0.55, M.ease.io);
      setRuler(S.rl.AB, pos(CL, P0.A, 1), pos(CL, P0.B, 1), -10, L0.AB, uAB);
      setRuler(S.rl.AC, pos(CL, P0.A, 1), pos(CL, P0.C, 1), 16, L0.AC, uAC);
      setRuler(S.rr.AB, pos(CR, P0.A, a), pos(CR, P0.B, a), -10, L0.AB, 1);
      setRuler(S.rr.AC, pos(CR, P0.A, a), pos(CR, P0.C, a), 16, L0.AC, 1);
      S.gr.style.opacity = 1 - prog(t, T.off, 0.4);

      // ── 표시 칸
      S.balA.textContent = a.toFixed(2);
      S.dAB.textContent = ((a - 1) * L0.AB / POFF).toFixed(1); S.dAC.textContent = ((a - 1) * L0.AC / POFF).toFixed(1);
      S.chip.style.opacity = prog(t, 0.15, 0.2) * (1 - prog(t, T.out0 - 0.1, 0.25));
    }
  });
})();
