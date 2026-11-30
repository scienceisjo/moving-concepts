/* 동물과 에너지 14쪽 · 호흡운동 (2026-11-30 새 판)
   들숨·날숨을 두 번. 들숨 칸(몸·컵 모형)이 움직일 때는 날숨 칸을 흐리게, 날숨 칸이 움직일 때는 들숨 칸을 흐리게 한다.
   들숨: 갈비뼈(아치)가 올라가며 벌어지고 가로막이 내려가 흉강·허파가 커지고, 공기가 숨관으로 들어온다.
         모형은 고무 막을 당기면 풍선이 부풀고 공기가 빨대로 들어온다.
   날숨: 반대. 흐린 칸은 그동안 다음 차례의 처음 모양으로 돌아간다.
   카메라: 몸(첫 번째 들숨·날숨) → 컵 모형(두 번째) → 전체. 끝에서 원본과 맞바꾼다.
   모양 수는 카드를 만든 생성기(a14gen.py)와 같다. 좌표는 카드 px, 0.75 배로 pt. */
(function () {
  const K = 0.75;
  const T = { i1: 0.2, e1: 2.3, i2: 4.9, e2: 7.0, D: 1.8, pan0: 4.15, pan1: 4.85, out0: 8.9, out1: 9.8, swap: 9.9 };
  const BI = { lung: [-7, 40, -26, 38, -50, 54, -55, 82, -59, 104, -58, 120, -56, 128, -38, 128, -18, 124, -7, 120], arch: [-66, 132, -70, 80, -46, 36, -12, 26], dia: [-66, 132, 0, 112, 66, 132] };
  const BE = { lung: [-7, 46, -22, 44, -42, 58, -46, 82, -49, 100, -49, 114, -48, 122, -32, 116, -16, 110, -7, 106], arch: [-58, 140, -60, 90, -40, 46, -12, 34], dia: [-58, 140, 0, 80, 58, 140] };
  const MI = { bal: [-19, 81, 13, 17], mem: [-44, 118, 0, 150, 44, 118], hdl: 134 };
  const ME = { bal: [-16, 72, 7, 9], mem: [-44, 118, 0, 110, 44, 118], hdl: 114 };
  const ARROW = {
    bodyIn: ['M80 108V80m-6 8l6-8 6 8', 'M0 128V150m-6-8l6 8 6-8', 'M16 -6V20m-6-8l6 8 6-8'],
    bodyOut: ['M80 80V108m-6-8l6 8 6-8', 'M0 152V124m-6 8l6-8 6 8', 'M16 20V-6m-6 8l6-8 6 8'],
    cupIn: ['M30 128V150m-6-8l6 8 6-8', 'M16 -8V18m-6-8l6 8 6-8'],
    cupOut: ['M30 152V130m-6 8l6-8 6 8', 'M16 18V-8m-6 8l6-8 6 8']
  };
  const AIR = '#4f8a8b', MOVE = '#894833';
  let S = null;

  const f = v => (Math.round(v * 100) / 100).toString();
  const lerpA = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
  const P = a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
  const pt = (p, s = 1) => f(s * p[0]) + ' ' + f(p[1]);

  Motion.scene({
    id: 'a14', duration: 10.4, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      const BODY = ['#f5f1e8', '#f8e6df', '#c27a6b', '#4f8a8b', '#bfae94', '#c0675a', '#894833'];
      const CUP = ['#f3f8f9', '#65777a', '#f8e6df', '#c27a6b', '#7a6a58', '#c0675a', '#ffffff', '#894833', '#4f8a8b'];
      const pick = list => o => isPath(o) && (list.includes(o.fill) || list.includes(o.stroke));
      R('bodyIn', [134, 95, 262, 226], { hide: true, filter: pick(BODY) });
      R('bodyOut', [263, 95, 392, 226], { hide: true, filter: pick(BODY) });
      R('cupIn', [415, 95, 500, 226], { hide: true, filter: pick(CUP) });
      R('cupOut', [538, 95, 625, 226], { hide: true, filter: pick(CUP) });
      M.autoText();
      ['bodyIn', 'bodyOut', 'cupIn', 'cupOut'].forEach(n => M.show(n, T.swap, 0.2, 'fade'));

      const VB = [230, 205, 322], VM = [522, 202, 252];
      M.camera([{ t: 0, v: VB }, { t: T.pan0, v: VB }, { t: T.pan1, v: VM }, { t: T.out0, v: VM }, { t: T.out1, v: M.FULL }]);

      S = { root: M.el('g', { transform: `scale(${K})` }) };
      const line = (g, stroke, w, extra) => M.el('path', Object.assign({ fill: 'none', stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, extra || {}), g);
      const airDot = g => M.el('circle', { r: 3.2, fill: '#cfe6ee', stroke: '#2f6f73', 'stroke-width': 1.2 }, g);
      const mkBody = (x, y, arrows) => {
        const g = M.el('g', { transform: `translate(${x} ${y})` }, S.root), o = { g };
        o.cav = M.el('path', { fill: '#f5f1e8' }, g);
        o.lL = M.el('path', { fill: '#f8e6df', stroke: '#c27a6b', 'stroke-width': 2, 'stroke-linejoin': 'round' }, g);
        o.lR = M.el('path', { fill: '#f8e6df', stroke: '#c27a6b', 'stroke-width': 2, 'stroke-linejoin': 'round' }, g);
        line(g, AIR, 4, { d: 'M0 4V36M0 36L-10 46M0 36L10 46' });
        o.aL = line(g, '#bfae94', 5); o.aR = line(g, '#bfae94', 5);
        o.dia = line(g, '#c0675a', 4.5);
        o.arr = arrows.map((d, i) => line(g, i === 2 ? AIR : MOVE, 2.6, { d }));
        o.dots = [...Array(8)].map(() => airDot(g));
        return o;
      };
      const mkCup = (x, y, arrows) => {
        const g = M.el('g', { transform: `translate(${x} ${y})` }, S.root), o = { g };
        M.el('path', { d: 'M-30 28H30L44 118H-44Z', fill: '#f3f8f9', stroke: '#65777a', 'stroke-width': 2, 'stroke-linejoin': 'round' }, g);
        o.bL = M.el('ellipse', { fill: '#f8e6df', stroke: '#c27a6b', 'stroke-width': 1.8 }, g);
        o.bR = M.el('ellipse', { fill: '#f8e6df', stroke: '#c27a6b', 'stroke-width': 1.8 }, g);
        line(g, '#7a6a58', 4, { d: 'M0 4V52M0 52L-15 64M0 52L15 64' });
        o.mem = line(g, '#c0675a', 4);
        o.hl = line(g, '#c0675a', 3);
        o.hc = M.el('circle', { cx: 0, r: 3.5, fill: '#ffffff', stroke: '#c0675a', 'stroke-width': 2 }, g);
        o.arr = arrows.map((d, i) => line(g, i === 1 ? AIR : MOVE, 2.6, { d }));
        o.dots = [...Array(8)].map(() => airDot(g));
        return o;
      };
      S.bIn = mkBody(253, 142, ARROW.bodyIn); S.bOut = mkBody(423, 142, ARROW.bodyOut);
      S.cIn = mkCup(610, 142, ARROW.cupIn); S.cOut = mkCup(775, 142, ARROW.cupOut);
    },

    frame(M, t) {
      const { prog, clamp, lerp, ease } = M;
      const D = T.D, io = ease.io;
      S.root.style.opacity = 1 - prog(t, T.swap, 0.2);

      // 모양값 u(1 = 들숨 모양, 0 = 날숨 모양)와 움직이는 칸(act)
      const uIn = prog(t, T.i1, D, io) - prog(t, T.e1, D, io) + prog(t, T.i2, D, io);
      const uOut = 1 - prog(t, T.e1, D, io) + prog(t, T.i2, D, io) - prog(t, T.e2, D, io);
      const win = (a, b) => prog(t, a - 0.25, 0.25) * (1 - prog(t, b, 0.25));
      const actIn = Math.max(win(-1, T.i1 + D + 0.1), win(T.i2, T.i2 + D + 0.1), prog(t, T.e2 + D, 0.3));
      const actOut = Math.max(win(T.e1, T.e1 + D + 0.1), prog(t, T.e2 - 0.25, 0.25));

      const body = (o, u, act) => {
        const L = P(lerpA(BE.lung, BI.lung, u)), A = P(lerpA(BE.arch, BI.arch, u)), Dd = P(lerpA(BE.dia, BI.dia, u));
        const lung = s => `M${pt(L[0], s)}C${pt(L[1], s)} ${pt(L[2], s)} ${pt(L[3], s)}C${pt(L[4], s)} ${pt(L[5], s)} ${pt(L[6], s)}C${pt(L[7], s)} ${pt(L[8], s)} ${pt(L[9], s)}Z`;
        const arch = s => `M${pt(A[0], s)}C${pt(A[1], s)} ${pt(A[2], s)} ${pt(A[3], s)}`;
        o.cav.setAttribute('d', `M${pt(A[0])}C${pt(A[1])} ${pt(A[2])} ${pt(A[3])}L${pt(A[3], -1)}C${pt(A[2], -1)} ${pt(A[1], -1)} ${pt(A[0], -1)}Q${pt(Dd[1])} ${pt(Dd[0])}Z`);
        o.lL.setAttribute('d', lung(1)); o.lR.setAttribute('d', lung(-1));
        o.aL.setAttribute('d', arch(1)); o.aR.setAttribute('d', arch(-1));
        o.dia.setAttribute('d', `M${pt(Dd[0])}Q${pt(Dd[1])} ${pt(Dd[2])}`);
        o.g.style.opacity = (0.28 + 0.72 * act).toFixed(3);
        o.arr.forEach(a => { a.style.opacity = act.toFixed(3); });
      };
      const cup = (o, u, act) => {
        const b = lerpA(ME.bal, MI.bal, u), m = P(lerpA(ME.mem, MI.mem, u)), h = lerp(ME.hdl, MI.hdl, u);
        M.set(o.bL, { cx: f(b[0]), cy: f(b[1]), rx: f(b[2]), ry: f(b[3]) });
        M.set(o.bR, { cx: f(-b[0]), cy: f(b[1]), rx: f(b[2]), ry: f(b[3]) });
        o.mem.setAttribute('d', `M${pt(m[0])}Q${pt(m[1])} ${pt(m[2])}`);
        o.hl.setAttribute('d', `M0 ${f(h)}V${f(h + 12)}`); o.hc.setAttribute('cy', f(h + 15));
        o.g.style.opacity = (0.28 + 0.72 * act).toFixed(3);
        o.arr.forEach(a => { a.style.opacity = act.toFixed(3); });
      };
      body(S.bIn, uIn, actIn); body(S.bOut, uOut, actOut);
      cup(S.cIn, uIn, actIn); cup(S.cOut, uOut, actOut);

      // 공기 알갱이: 들숨은 들어오고(위 → 숨관 → 허파), 날숨은 나간다(허파 → 숨관 → 위)
      const along = (pts, u) => {                       // 꺾인 선 위의 점
        const seg = []; let tot = 0;
        for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
        let s = u * tot, i = 0;
        while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
        const k = seg[i] ? s / seg[i] : 0;
        return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)];
      };
      const flow = (o, starts, inward, cupKind) => {
        o.dots.forEach((d, k) => {
          let best = null;
          for (const a of starts) { const u = (t - a - 0.17 * k) / 0.95; if (u > 0 && u < 1) best = u; }
          if (best == null) { d.style.opacity = 0; return; }
          const sx = k % 2 ? 1 : -1;
          const path = cupKind ? [[0, -18], [0, 52], [15 * sx, 64], [19 * sx, 80]] : [[0, -18], [0, 36], [10 * sx, 46], [28 * sx, 82]];
          const p = along(inward ? path : path.slice().reverse(), best);
          d.setAttribute('cx', f(p[0])); d.setAttribute('cy', f(p[1]));
          d.style.opacity = (clamp(best / 0.15) * clamp((1 - best) / 0.2)).toFixed(3);
        });
      };
      flow(S.bIn, [T.i1, T.i2], true, false); flow(S.cIn, [T.i1, T.i2], true, true);
      flow(S.bOut, [T.e1, T.e2], false, false); flow(S.cOut, [T.e1, T.e2], false, true);
    }
  });
})();
