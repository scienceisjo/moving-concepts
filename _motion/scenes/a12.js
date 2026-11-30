/* 동물과 에너지 12쪽 · 들숨과 날숨의 원리
   들숨 칸: 날숨 모양에서 시작해 갈비뼈(가슴)가 커지고 가로막이 평평하게 내려가며 허파가 부풀고 공기가 들어온다.
            컵 모형은 고무 막이 아래로 당겨지며 풍선이 부풀고 빨대로 공기가 들어온다.
   날숨 칸: 들숨 모양에서 시작해 반대로 움직이고 공기가 나간다. 두 칸 모두 끝 모양이 카드 그림과 같다. */
(function () {
  const T = { in0: 0.25, in1: 2.55, pan0: 3.5, pan1: 4.4, ex0: 4.6, ex1: 6.9, out0: 7.3, out1: 8.2, swap: 8.45 };
  const DX = 303.3;                                        // 들숨 칸과 날숨 칸 그림 사이의 가로 거리
  // 가로막·고무 막(카드 그림의 곡선 조절점, pt)
  const DIA_IN = [[66.6, 237.4], [96.4, 234.6], [126.1, 234.6], [155.9, 237.4]];
  const DIA_EX = [[377.0, 225.4], [402.0, 207.4], [427.1, 207.4], [452.1, 225.4]];
  const MEM_IN = [[192.0, 233.1], [213.8, 239.8], [235.5, 239.8], [257.2, 233.1]];
  const MEM_EX = [[495.4, 233.1], [517.1, 223.7], [538.8, 223.7], [560.5, 233.1]];
  let S = null;

  const toCard = (M, node) => M.card.getScreenCTM().inverse().multiply(node.getScreenCTM());
  const bb = list => list.reduce((b, o) => [Math.min(b[0], o.x0), Math.min(b[1], o.y0), Math.max(b[2], o.x1), Math.max(b[3], o.y1)], [1e9, 1e9, -1e9, -1e9]);
  const lerp2 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  // 속도가 다른 구간을 이어 붙인 길
  function timed(pts, v) {
    const tt = [0];
    for (let i = 1; i < pts.length; i++) tt.push(tt[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]) / v);
    return { pts, tt, dur: tt[tt.length - 1] };
  }
  function atT(tp, a) {
    const { pts, tt } = tp;
    a = Math.max(0, Math.min(tp.dur, a));
    let i = 1; while (i < tt.length - 1 && tt[i] < a) i++;
    const u = (a - tt[i - 1]) / ((tt[i] - tt[i - 1]) || 1);
    return lerp2(pts[i - 1], pts[i], u);
  }

  // 경로 글(d)을 명령과 숫자로 나눈다. 두 모양의 명령 차례가 같으면 숫자끼리 섞어 모양을 바꾼다(가로 좌표만 옮길 수 있게 x 표시)
  function parseD(d) {
    const tok = d.match(/[A-Za-z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || [];
    const segs = []; let cur = null;
    for (const k of tok) {
      if (/[A-Za-z]/.test(k)) { cur = { c: k, n: [] }; segs.push(cur); }
      else if (cur) cur.n.push(parseFloat(k));
    }
    if (segs.some(g => /[a-zA]/.test(g.c))) return null;             // 상대 좌표·호는 다루지 않는다
    return segs.map(g => ({ c: g.c, n: g.n, x: g.n.map((_, j) => g.c === 'H' ? true : g.c === 'V' ? false : j % 2 === 0) }));
  }
  const sameShape = (A, B) => A && B && A.length === B.length && A.every((g, i) => g.c === B[i].c && g.n.length === B[i].n.length);
  const morphD = (A, dxA, B, dxB, u) => A.map((g, i) => g.c + g.n.map((v, j) => {
    const a = v + (g.x[j] ? dxA : 0), b = B[i].n[j] + (g.x[j] ? dxB : 0);
    return (a + (b - a) * u).toFixed(3);
  }).join(' ')).join('');

  // 원본 그림을 순서 그대로 over 에 복제. 각 요소 바깥에 내가 움직일 <g> 를 하나씩 둔다
  function clonePanel(M, list, kind) {
    const g = M.el('g', {}), items = [];
    list.slice().sort((a, b) => a.i - b.i).forEach(o => {
      const outer = M.el('g', {}, g), pm = toCard(M, o.el.parentNode);
      const w = M.el('g', { transform: `matrix(${pm.a} ${pm.b} ${pm.c} ${pm.d} ${pm.e} ${pm.f})` }, outer);
      const c = o.el.cloneNode(true); c.style.opacity = ''; c.removeAttribute('clip-path'); w.appendChild(c);
      let role;
      if (o.stroke === '#28695f' && o.w > 50 && o.h < 16) role = 'curve';                 // 가로막 / 고무 막
      else if (o.stroke === '#28695f' && o.w > 20 && o.h > 20) role = 'static';           // 숨관·기관지
      else if (o.stroke === '#966e2f') role = 'static';                                   // 빨대
      else if (o.w < 10.5 && o.h < 10.5) role = 'head';                                   // 화살촉
      else if (!o.hasFill && o.sw > 2.6 && o.w < 12) role = 'line';                       // 화살표 몸통
      else if (o.fill === '#f6dcd3' || o.stroke === '#a35746') role = kind === 'body' ? 'lung' : 'balloon';
      else role = kind === 'body' ? 'rib' : 'static';                                     // 갈비뼈(가슴) / 컵
      const it = { o, outer, c, role };
      if (role === 'curve') { const m = toCard(M, o.el).inverse(); it.inv = p => [m.a * p[0] + m.c * p[1] + m.e, m.b * p[0] + m.d * p[1] + m.f]; }
      if (role === 'line') it.len = c.getTotalLength();
      items.push(it);
    });
    return { g, items };
  }

  Motion.scene({
    id: 'a12', duration: 10, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      R('bodyIn', [55, 140, 165, 252], { hide: true, filter: isPath });
      R('cupIn', [185, 145, 272, 252], { hide: true, filter: isPath });
      R('bodyEx', [360, 140, 460, 252], { hide: true, filter: isPath });
      R('cupEx', [488, 145, 575, 252], { hide: true, filter: isPath });
      M.autoText();
      ['bodyIn', 'cupIn', 'bodyEx', 'cupEx'].forEach(n => M.show(n, T.swap, 0.05, 'fade'));

      const VL = [162, 211.5, 301.5], VR = [472.8, 211.5, 301.5];
      M.camera([{ t: 0, v: VL }, { t: T.pan0, v: VL }, { t: T.pan1, v: VR }, { t: T.out0, v: VR }, { t: T.out1, v: M.FULL }]);

      S = {};
      S.bIn = clonePanel(M, M.R.bodyIn.list, 'body'); S.cIn = clonePanel(M, M.R.cupIn.list, 'cup');
      S.bEx = clonePanel(M, M.R.bodyEx.list, 'body'); S.cEx = clonePanel(M, M.R.cupEx.list, 'cup');
      // 들숨 모양 / 날숨 모양의 크기 비(원본 그림에서 잰다)
      const pick = (P, role) => P.items.filter(it => it.role === role).map(it => it.o);
      const ribI = bb(pick(S.bIn, 'rib')), ribE = bb(pick(S.bEx, 'rib'));
      const lungI = bb(pick(S.bIn, 'lung')), lungE = bb(pick(S.bEx, 'lung'));
      S.rib = { sx: (ribI[2] - ribI[0]) / (ribE[2] - ribE[0]), sy: (ribI[3] - ribI[1]) / (ribE[3] - ribE[1]), aI: [(ribI[0] + ribI[2]) / 2, ribI[1]], aE: [(ribE[0] + ribE[2]) / 2, ribE[1]] };
      S.lung = { sx: (lungI[2] - lungI[0]) / (lungE[2] - lungE[0]), sy: (lungI[3] - lungI[1]) / (lungE[3] - lungE[1]), aI: [(lungI[0] + lungI[2]) / 2, lungI[1]], aE: [(lungE[0] + lungE[2]) / 2, lungE[1]] };
      // 풍선: 왼쪽·오른쪽 따로(채움·선 짝)
      const balloons = P => { const L = [], Rr = []; P.items.filter(it => it.role === 'balloon').forEach(it => ((it.o.cx < (P === S.cIn ? 224.6 : 527.9)) ? L : Rr).push(it)); return [L, Rr]; };
      S.balIn = balloons(S.cIn); S.balEx = balloons(S.cEx);
      const bI = S.balIn.map(l => bb(l.map(it => it.o))), bE = S.balEx.map(l => bb(l.map(it => it.o)));
      S.bal = [0, 1].map(j => ({ sx: (bI[j][2] - bI[j][0]) / (bE[j][2] - bE[j][0]), sy: (bI[j][3] - bI[j][1]) / (bE[j][3] - bE[j][1]),
        aI: [(bI[j][0] + bI[j][2]) / 2, bI[j][1]], aE: [(bE[j][0] + bE[j][2]) / 2, bE[j][1]] }));

      // 갈비뼈(가슴)·허파·가로막·고무 막: 들숨 칸과 날숨 칸의 같은 요소끼리 짝지어 모양을 섞는다
      [[S.bIn, S.bEx], [S.cIn, S.cEx]].forEach(([PI, PE]) => ['rib', 'lung', 'curve'].forEach(role => {
        const LI = PI.items.filter(it => it.role === role), LE = PE.items.filter(it => it.role === role);
        LI.forEach((itI, j) => {
          const itE = LE[j]; if (!itE) return;
          const A = parseD(itI.c.getAttribute('d')), B = parseD(itE.c.getAttribute('d'));
          if (!sameShape(A, B)) return;
          const dl = DX / toCard(M, itI.o.el).a;                 // 카드 pt → 요소 안 좌표
          itI.morph = { A: B, dxA: -dl, B: A, dxB: 0 };           // 들숨 칸: 날숨 모양(왼쪽으로 옮김) → 카드 모양
          itE.morph = { A: B, dxA: 0, B: A, dxB: dl };            // 날숨 칸: 카드 모양 ← 들숨 모양(오른쪽으로 옮김)
        });
      }));

      // 공기 알갱이 길
      S.air = M.el('g', {});
      const V = 34;
      S.paths = {
        bodyIn: [timed([[111.3, 152], [111.3, 172.2], [98.5, 184.4], [90, 199]], V), timed([[111.3, 152], [111.3, 172.2], [124.1, 184.4], [132.5, 199]], V)],
        cupIn: [timed([[224.6, 152], [224.6, 173.6], [214.2, 184.5], [212.6, 193.5]], V), timed([[224.6, 152], [224.6, 173.6], [235.1, 184.5], [236.7, 193.5]], V)],
        bodyEx: [timed([[396, 196], [401.7, 184.5], [414.6, 172.2], [414.6, 151]], V), timed([[433, 196], [427.4, 184.5], [414.6, 172.2], [414.6, 151]], V)],
        cupEx: [timed([[515.9, 204.5], [517.5, 195.8], [527.4, 184.5], [528, 171.5], [528, 157]], V), timed([[540, 204.5], [538.4, 195.8], [528.5, 184.5], [528, 171.5], [528, 157]], V)]
      };
      const mk = (fill, stroke) => M.el('circle', { r: 1.75, fill, stroke, 'stroke-width': 0.55 }, S.air);
      S.parts = [];
      const add = (key, t0, t1, fill, stroke) => { let j = 0; for (let e = t0; e < t1; e += 0.17, j++) S.parts.push({ e, tp: S.paths[key][j % 2], el: mk(fill, stroke) }); };
      add('bodyIn', T.in0 + 0.1, T.in1 - 0.35, '#cfe5f0', '#386c88'); add('cupIn', T.in0 + 0.15, T.in1 - 0.3, '#cfe5f0', '#386c88');
      add('bodyEx', T.ex0 + 0.1, T.ex1 - 0.35, '#f3d3ca', '#a35746'); add('cupEx', T.ex0 + 0.15, T.ex1 - 0.3, '#f3d3ca', '#a35746');
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const kIn = ease.io(prog(t, T.in0, T.in1 - T.in0));          // 들숨 칸: 0(날숨 모양) → 1(카드)
      const kEx = 1 - ease.io(prog(t, T.ex0, T.ex1 - T.ex0));      // 날숨 칸: 1(들숨 모양) → 0(카드)
      const on = t < T.swap + 0.06 ? 1 : 0;
      const sc = (a, sx, sy) => `translate(${a[0].toFixed(2)} ${a[1].toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${(-a[0]).toFixed(2)} ${(-a[1]).toFixed(2)})`;
      const cubic = P => `M${P[0][0].toFixed(2)} ${P[0][1].toFixed(2)}C${P.slice(1).map(p => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join(' ')}`;
      const shift = (P, dx) => P.map(p => [p[0] + dx, p[1]]);

      const panel = (P, k, isIn, isBody, drawAt) => {
        // isIn: 들숨 칸(카드 모양 = k 1), 아니면 날숨 칸(카드 모양 = k 0)
        P.g.style.opacity = on;
        const arrowU = prog(t, drawAt, 0.55, ease.io), headU = prog(t, drawAt + 0.45, 0.15);
        for (const it of P.items) {
          if (it.morph) it.c.setAttribute('d', morphD(it.morph.A, it.morph.dxA, it.morph.B, it.morph.dxB, k));
          else if (it.role === 'rib' || it.role === 'lung') {
            const s = it.role === 'rib' ? S.rib : S.lung;
            const sx = isIn ? 1 / s.sx + (1 - 1 / s.sx) * k : 1 + (s.sx - 1) * k, sy = isIn ? 1 / s.sy + (1 - 1 / s.sy) * k : 1 + (s.sy - 1) * k;
            it.outer.setAttribute('transform', sc(isIn ? s.aI : s.aE, sx, sy));
          } else if (it.role === 'balloon') {
            const j = (isIn ? S.balIn : S.balEx)[0].includes(it) ? 0 : 1, s = S.bal[j];
            const sx = isIn ? 1 / s.sx + (1 - 1 / s.sx) * k : 1 + (s.sx - 1) * k, sy = isIn ? 1 / s.sy + (1 - 1 / s.sy) * k : 1 + (s.sy - 1) * k;
            it.outer.setAttribute('transform', sc(isIn ? s.aI : s.aE, sx, sy));
          } else if (it.role === 'curve' && it.inv) {
            const A = isBody ? DIA_EX : MEM_EX, B = isBody ? DIA_IN : MEM_IN;
            const ex = isIn ? shift(A, -DX) : A, inn = isIn ? B : shift(B, DX);
            const pts = ex.map((p, i) => lerp2(p, inn[i], k)).map(it.inv);
            it.c.setAttribute('d', cubic(pts));
          } else if (it.role === 'line') {
            if (arrowU >= 1) { it.c.style.strokeDasharray = ''; it.c.style.strokeDashoffset = ''; it.c.style.opacity = ''; }
            else { it.c.style.strokeDasharray = it.len + ' ' + it.len; it.c.style.strokeDashoffset = (it.len * (1 - arrowU)).toFixed(2); it.c.style.opacity = arrowU > 0.004 ? 1 : 0; }
          } else if (it.role === 'head') it.c.style.opacity = headU;
        }
      };
      panel(S.bIn, kIn, true, true, T.in0); panel(S.cIn, kIn, true, false, T.in0 + 0.1);
      panel(S.bEx, kEx, false, true, T.ex0); panel(S.cEx, kEx, false, false, T.ex0 + 0.1);

      for (const q of S.parts) {
        const a = t - q.e;
        if (a < 0 || a > q.tp.dur) { q.el.style.opacity = 0; continue; }
        const p = atT(q.tp, a);
        q.el.setAttribute('cx', p[0].toFixed(2)); q.el.setAttribute('cy', p[1].toFixed(2));
        q.el.style.opacity = (clamp(a / 0.2) * clamp((q.tp.dur - a) / 0.3)).toFixed(3);
      }
    }
  });
})();
