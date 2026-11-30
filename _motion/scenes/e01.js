/* 전기와 자기 1쪽 · 표지: 자기력선은 N극에서 나와 S극으로, 나침반 바늘은 자기장 방향으로 */
(function () {
  // 자기력선 다섯 가닥(위쪽, 왼쪽 절반): [시작 y, 조절점1 x, 조절점1 y, 조절점2 x, 꼭대기 y]. 오른쪽·아래쪽은 대칭
  const FL = [[255.6, 474.9, 246.8, 485.5, 226.1], [253.7, 462.9, 240.3, 473.5, 207.5], [251.9, 450.9, 233.8, 461.6, 188.8],
    [250.0, 439.0, 227.3, 449.6, 170.2], [248.2, 427.0, 220.8, 437.6, 151.6]];
  const MX = 1104, MY = 516;                     // 좌우·상하 대칭축 좌표의 두 배
  const T = { line0: 0.1, lineGap: 0.24, lineDur: 0.85, out0: 3.3, out1: 4.2, band: 5.6, swap: 6.6 };
  const PULSE = [2.05, 2.95, 3.85], PULSE_DUR = 1.0, PULSE_LEN = 16;
  // 나침반 바늘: 처음 각도(도), 흔들리기 시작하는 때, 진동수, 잦아드는 시간
  const NEEDLE = [{ cx: 552, cy: 188.8, a0: 78, t0: 0.15, f: 1.3, tau: 0.78 }, { cx: 552, cy: 327.2, a0: -64, t0: 0.3, f: 1.45, tau: 0.72 }];
  let S = null;

  const lineD = (k, bottom) => {
    const [sy, c1x, c1y, c2x, pk] = FL[k], y = v => (bottom ? MY - v : v).toFixed(1);
    return `M485.5 ${y(sy)}C${c1x} ${y(c1y)} ${c2x} ${y(pk)} 552 ${y(pk)}C${(MX - c2x).toFixed(1)} ${y(pk)} ${(MX - c1x).toFixed(1)} ${y(c1y)} 618.5 ${y(sy)}`;
  };
  const needleAngle = (M, n, t) => {
    const x = t - n.t0;
    if (x <= 0) return n.a0;
    const w = 2 * Math.PI * n.f;
    return n.a0 * Math.exp(-x / n.tau) * (Math.cos(w * x) + Math.sin(w * x) / (w * n.tau)) * (1 - M.prog(t, 2.3, 0.6, M.ease.io));
  };

  Motion.scene({
    id: 'e01', duration: 7.6, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      // ── 자석 둘레 그림
      R('magN', [505, 245, 530, 272], { filter: o => o.tag === 'use' }); R('magS', [573, 245, 597, 272], { filter: o => o.tag === 'use' });
      R('cmpN0', [570, 178, 592, 200], { filter: o => o.tag === 'use' }); R('cmpN1', [570, 316, 592, 338], { filter: o => o.tag === 'use' });
      const green = o => isPath(o) && o.stroke === '#3f7a62' && !o.hasFill;
      [0, 2, 4].forEach(k => {
        R('ahT' + k, [544, FL[k][4] - 2.8, 561, FL[k][4] + 2.8], { filter: green });
        R('ahB' + k, [544, MY - FL[k][4] - 2.8, 561, MY - FL[k][4] + 2.8], { filter: green });
      });
      R('lines0', [420, 145, 684, 371], { filter: green });   // 원본 선을 그대로 쓰되 frame 에서 직접 긋는다(나침반 밑에 깔려야 해서)
      NEEDLE.forEach((n, i) => R('needle' + i, [536, n.cy - 7, 568, n.cy + 7], { hide: true, filter: o => isPath(o) && o.w < 20 }));
      // ── 아래 작은 그림(전류 → 자기장)과 왼쪽 밑줄, 제목 형광펜
      R('wire', [480, 476, 580, 484], { filter: green });
      R('loop', [510, 450, 554, 510], { filter: o => isPath(o) && (o.stroke === '#c48b7a' || o.stroke === '#a44c44') });
      R('subLine', [45, 326, 308, 330], { filter: o => isPath(o) && o.stroke === '#3f7a62' });
      R('tband', [40, 278, 340, 308], { big: true, filter: o => isPath(o) && o.fill === '#b0e98d' });
      M.autoText({ badge: false });

      // ── 나타나는 때
      M.keep('SCIENCE IS JO', '모눈 손글씨', 'magN', 'magS');
      show('cmpN0', 2.75, 0.2); show('cmpN1', 2.9, 0.2);
      M.showText('보이지 않는', 3.6, 0.5); M.showText('한눈에', 4.05, 0.4);
      M.showText('기말고사', 3.55, 0.55); M.showText('전기와', 3.95, 0.3); M.showText('자기', 4.25, 0.25);
      show('subLine', 4.45, 0.4, 'draw'); M.showText('연결하는', 4.5, 0.5);
      M.writeRest(4.75, 5.55, { inside: [40, 385, 300, 505] });
      show('wire', 4.5, 0.4, 'draw'); show('loop', 4.75, 0.6, 'draw');
      M.showText('전류 →', 5.2, 0.3); M.showText('관계를', 5.0, 0.3); M.showText('이해하다', 5.25, 0.3);
      show('tband', T.band, 0.55, 'fade');
      show('lines0', 0, 0.01, 'fade'); show('needle0', T.swap, 0.15, 'fade'); show('needle1', T.swap, 0.15, 'fade');

      M.camera([{ t: 0, v: [552, 258, 300] }, { t: T.out0, v: [552, 258, 300] }, { t: T.out1, v: M.FULL }]);

      // ── 다시 그리는 요소
      S = { lines: [], needles: [] };
      // 덧그리는 화살촉과 빛은 나침반 위를 지나가지 않게 두 원을 뺀 영역에만 그린다
      const hole = cy => `M532.8 ${cy}a19.2 19.2 0 1 0 38.4 0a19.2 19.2 0 1 0 -38.4 0Z`;
      const cp = M.el('clipPath', { id: 'e01clip', clipPathUnits: 'userSpaceOnUse' });
      M.el('path', { d: 'M0 0H745V596H0Z' + hole(188.8) + hole(327.2), 'clip-rule': 'evenodd' }, cp);
      const gl = M.el('g', { 'clip-path': 'url(#e01clip)' });
      for (let k = 0; k < 5; k++) for (const bottom of [false, true]) {
        const d = lineD(k, bottom), st = { d, fill: 'none', stroke: '#3f7a62' };
        const guide = M.el('path', Object.assign({ 'stroke-width': 1, opacity: 0 }, st), gl);   // 위치 계산용(보이지 않음)
        const glow = M.el('path', Object.assign({ 'stroke-width': 2.6, opacity: 0 }, st, { stroke: '#57a585', 'stroke-linecap': 'round' }), gl);
        const head = M.el('path', { fill: 'none', stroke: '#3f7a62', 'stroke-width': 1.06, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gl);
        const pk = bottom ? MY - FL[k][4] : FL[k][4];
        const half = M.R.lines0.list.filter(o => Math.abs((bottom ? o.y1 : o.y0) - pk) < 1.2).sort((a, b) => a.x0 - b.x0);
        if (half.length !== 2) throw new Error('자기력선 원본을 못 찾음 ' + k + (bottom ? ' 아래' : ' 위'));
        S.lines.push({ k, bottom, guide, glow, head, half, len: guide.getTotalLength(), t0: T.line0 + T.lineGap * k });
      }
      // 화살촉이 꼭대기를 지나는 때에 맞춰 원본 화살촉을 나타낸다
      S.lines.forEach(L => { if (L.k % 2 === 0) show((L.bottom ? 'ahB' : 'ahT') + L.k, L.t0 + T.lineDur * 0.5, 0.12, 'fade'); });
      NEEDLE.forEach(n => {
        const g = M.el('g', {});
        const y0 = (n.cy - 4.25).toFixed(2), y1 = (n.cy + 4.25).toFixed(2);
        M.el('path', { d: `M538.7 ${n.cy}L552 ${y0}V${y1}Z`, fill: '#dfe9f1', stroke: '#345f8b', 'stroke-width': 0.86, 'stroke-linejoin': 'miter' }, g);
        M.el('path', { d: `M565.3 ${n.cy}L552 ${y0}V${y1}Z`, fill: '#a44c44', stroke: '#a44c44', 'stroke-width': 0.86, 'stroke-linejoin': 'miter' }, g);
        const pivot = M.el('circle', { cx: n.cx, cy: n.cy, r: 1.6, fill: '#fffefc', stroke: '#252d31', 'stroke-width': 0.6 });
        S.needles.push({ n, g, pivot });
      });
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const mine = t < T.swap + 0.15 ? 1 : 0;       // 원본이 다 나타난 뒤에 덧그린 것을 치운다

      for (const L of S.lines) {
        const u = prog(t, L.t0, T.lineDur, ease.io);
        L.half.forEach((o, j) => {                  // 왼쪽 절반(N극 쪽)을 먼저, 이어서 오른쪽 절반
          const f = clamp(2 * u - j);
          o.el.style.strokeDasharray = f >= 1 ? '' : o.len + ' ' + o.len;
          o.el.style.strokeDashoffset = f >= 1 ? '' : (o.len * (1 - f)).toFixed(2);
          o.el.style.opacity = f > 0.004 ? 1 : 0;
        });
        // 선 끝을 따라가는 화살촉(N극 → S극)
        if (u > 0.02 && u < 0.985) {
          const s = u * L.len, p = L.guide.getPointAtLength(s), q = L.guide.getPointAtLength(Math.max(0, s - 1.5));
          const a = Math.atan2(p.y - q.y, p.x - q.x), h = 4.9, w = 0.48;
          const pt = b => `${(p.x - h * Math.cos(b)).toFixed(2)} ${(p.y - h * Math.sin(b)).toFixed(2)}`;
          L.head.setAttribute('d', `M${pt(a - w)}L${p.x.toFixed(2)} ${p.y.toFixed(2)}L${pt(a + w)}`);
          L.head.style.opacity = clamp((u - 0.02) / 0.06) * clamp((0.985 - u) / 0.08);
        } else L.head.style.opacity = 0;
        // 다 그어진 뒤 N극에서 S극으로 훑고 지나가는 빛
        let op = 0, off = 0;
        for (const p0 of PULSE) {
          const v = (t - p0 - 0.03 * L.k) / PULSE_DUR;
          if (v > 0 && v < 1) { off = PULSE_LEN - v * (L.len + PULSE_LEN); op = 0.75 * clamp(v / 0.12) * clamp((1 - v) / 0.12); }
        }
        L.glow.style.strokeDasharray = `${PULSE_LEN} ${(L.len + 60).toFixed(1)}`;
        L.glow.style.strokeDashoffset = off.toFixed(2);
        L.glow.style.opacity = op;
      }

      for (const N of S.needles) {
        const a = needleAngle(M, N.n, t);
        N.g.setAttribute('transform', `rotate(${a.toFixed(3)} ${N.n.cx} ${N.n.cy})`);
        N.g.style.opacity = N.pivot.style.opacity = mine;
      }
    }
  });
})();
