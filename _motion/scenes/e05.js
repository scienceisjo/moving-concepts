/* 전기와 자기 5쪽 · 전류 · 전압 · 저항 (전자의 움직임) */
(function () {
  const TAU = Math.PI * 2;
  // 왼쪽 도선: 전자 다섯 개가 43pt 간격. 여섯째는 오른쪽 끝에서 들어올 차례를 기다린다
  const X0 = 91, GAP = 43, NE = 6, WY = 447, XL = 48, PERIOD = NE * GAP;
  const VMAX = 1.5, DRIFT = 12 * GAP, DT = 1 / 240;
  const T = { von: 1.3, pan0: 4.3, pan1: 5.1, out0: 7.6, out1: 8.4, band: 9.3, stop0: 9.6, stop1: 10.3, swap: 10.45 };
  // 오른쪽 저항 그림: 전자가 지나는 길, 원자 자리, [꺾이는 점, 그때 부딪히는 원자]
  const ZIG = [[413, 423], [445, 408], [498, 405], [554, 421], [610, 404], [688, 425]];
  const ATOMS = [[447, 395], [504, 421], [559, 393], [614, 419], [668, 393]];
  const HIT = [[1, 0], [2, 1], [4, 3]];
  const START = [5.2, 6.5, 7.8], SPEED = 130;
  const SEG = [], CUM = [0], TK = [0], SS = [];
  let ZLEN = 0, ZTIME = 0, S = null;

  for (let i = 0; i < ZIG.length - 1; i++) {
    const l = Math.hypot(ZIG[i + 1][0] - ZIG[i][0], ZIG[i + 1][1] - ZIG[i][1]);
    SEG.push(l); ZLEN += l; CUM.push(ZLEN); ZTIME += l / SPEED; TK.push(ZTIME);
  }
  // 저항 속 전자가 길을 따라간 거리. 원자에 부딪힐 때마다 느려졌다가 다시 빨라진다
  function zdist(a) {
    if (a <= 0) return 0;
    if (a >= ZTIME) return ZLEN;
    let i = 0; while (a > TK[i + 1]) i++;
    const u = (a - TK[i]) / (TK[i + 1] - TK[i]);
    return CUM[i] + SEG[i] * (0.4 * u + 0.6 * u * u);
  }
  function zpos(d) {
    let i = 0; while (i < SEG.length - 1 && d > CUM[i + 1]) i++;
    const u = (d - CUM[i]) / SEG[i];
    return [ZIG[i][0] + (ZIG[i + 1][0] - ZIG[i][0]) * u, ZIG[i][1] + (ZIG[i + 1][1] - ZIG[i][1]) * u];
  }
  const look = (tab, t) => { const x = t / DT, i = Math.min(tab.length - 2, Math.floor(x)); return tab[i] + (tab[i + 1] - tab[i]) * (x - i); };

  Motion.scene({
    id: 'e05', duration: 11, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      // 전압에 비례하는 속력을 쌓아 둔 표(끝에서 전자가 원래 자리에 딱 맞게 멈춘다)
      let acc = 0; const raw = [];
      for (let i = 0; i <= this.duration / DT + 1; i++) {
        const t = i * DT;
        raw.push(acc); acc += M.prog(t, T.von, 0.4) * (1 - M.prog(t, T.stop0, T.stop1 - T.stop0, M.ease.io)) * DT;
      }
      raw.forEach(v => SS.push(v * DRIFT / acc));

      // ── 그림 구역
      R('el0', [80, 436, 274, 458], { hide: true, filter: o => isPath(o) && (o.stroke === '#345f8b' || o.fill === '#e8f2fd') });
      R('curArr', [84, 411, 293, 423], { filter: o => isPath(o) && o.stroke === '#a44c44' });
      R('eArr', [84, 473, 293, 485], { filter: o => isPath(o) && o.stroke === '#345f8b' });
      R('atoms0', [430, 380, 682, 433], { hide: true, filter: o => isPath(o) && (o.fill === '#e6f0e5' || (o.stroke === '#3f7a62' && o.sw > 1.2)) });
      R('zig0', [410, 400, 692, 428], { hide: true, big: true, filter: o => isPath(o) && o.stroke === '#345f8b' && o.sw > 1.3 });
      R('ptrE', [416, 423, 433, 451], { filter: o => isPath(o) && o.stroke === '#345f8b' });
      R('ptrA', [652, 403, 668, 450], { filter: o => isPath(o) && o.stroke === '#3f7a62' });
      R('lblE', [400, 449, 438, 476]); R('lblA', [627, 449, 668, 476]);
      M.autoText();

      // ── 나타나는 때
      M.showText('불규칙한', 0.3, 0.7);
      M.showText('(+)', T.von - 0.1, 0.2); M.showText('(-)', T.von, 0.2);
      M.showText('일정한 방향', 1.8, 0.7);
      show('curArr', 2.6, 0.5, 'draw'); M.showText('전류의 방향', 2.7, 0.35);
      show('eArr', 3.25, 0.5, 'draw'); M.showText('전자 이동', 3.45, 0.6);
      show('lblA', 5.05, 0.2); show('ptrA', 5.1, 0.25, 'draw');
      show('lblE', 5.2, 0.2); show('ptrE', 5.25, 0.25, 'draw');
      M.showText('방해하는', 5.35, 0.6); M.showText('충돌', 6.15, 0.6);
      M.writeRest(7.7, 9.25);
      ['el0', 'atoms0', 'zig0'].forEach(n => show(n, T.swap, 0.15, 'fade'));

      M.camera([{ t: 0, v: [187, 408, 336] }, { t: T.pan0, v: [187, 408, 336] }, { t: T.pan1, v: [549, 408, 336] },
        { t: T.out0, v: [549, 408, 336] }, { t: T.out1, v: M.FULL }]);

      // ── 다시 그리는 요소
      S = {};
      const rnd = M.rng(5);
      const gL = S.gL = M.el('g', {});
      S.el = [];
      for (let j = 0; j < NE; j++) {
        const g = M.el('g', {}, gL);
        M.el('circle', { r: 8, fill: '#e8f2fd', stroke: '#345f8b', 'stroke-width': 1.1 }, g);
        M.el('path', { d: 'M-4 0H4', stroke: '#345f8b', 'stroke-width': 1.3, 'stroke-linecap': 'round', fill: 'none' }, g);
        // 제멋대로 움직임: 짧은 직선으로 가다가 갑자기 방향을 바꾼다
        const h = 0.17 + 0.07 * rnd(), way = [];
        for (let k = 0; k < this.duration / h + 3; k++) {
          const a = rnd() * TAU, r = 0.35 + 0.65 * Math.sqrt(rnd());
          way.push([11 * r * Math.cos(a), 8.5 * r * Math.sin(a)]);
        }
        S.el.push({ g, h, way });
      }
      const gR = S.gR = M.el('g', {});
      S.zig = M.el('path', { d: 'M' + ZIG.map(p => p.join(' ')).join('L'), fill: 'none', stroke: '#345f8b', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gR);
      S.head = M.el('path', { d: 'M688 425L681.2 426.6M688 425L682.8 420.3', fill: 'none', stroke: '#345f8b', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, gR);
      S.atoms = ATOMS.map(p => ({
        p, f: [5 + 2.5 * rnd(), 5 + 2.5 * rnd()], ph: [rnd() * TAU, rnd() * TAU],
        el: M.el('circle', { r: 10, fill: '#e6f0e5', stroke: '#3f7a62', 'stroke-width': 1.3 }, gR)
      }));
      S.run = START.map(() => {
        const g = M.el('g', {}, gR);
        M.el('circle', { r: 4.6, fill: '#e8f2fd', stroke: '#345f8b', 'stroke-width': 1 }, g);
        M.el('path', { d: 'M-2.4 0H2.4', stroke: '#345f8b', 'stroke-width': 1, 'stroke-linecap': 'round', fill: 'none' }, g);
        return g;
      });

      S.band = M.bandBehind('전자 이동', '#b0e98d');
      M.hud.innerHTML = '<div class="chip" id="vChip"><span>전압</span><b id="vVal">0</b><span>V</span></div>';
      S.chip = document.getElementById('vChip'); S.vVal = document.getElementById('vVal');
    },

    frame(M, t) {
      const { prog, clamp, lerp, ease } = M;
      const over = 1 - prog(t, T.swap + 0.15, 0.15);

      // ── 도선 속 전자: 전압이 0 이면 제자리에서 제멋대로, 전압이 걸리면 (-)쪽에서 (+)쪽으로
      const volt = VMAX * prog(t, T.von, 0.4);
      const s = look(SS, t);
      const amp = lerp(1, 0.22, prog(t, T.von, 0.6)) * (1 - prog(t, T.stop0, T.stop1 - T.stop0));
      S.el.forEach((e, j) => {
        const q = t / e.h, k = Math.floor(q), u = q - k, a = e.way[k], b = e.way[k + 1];
        const x = XL + ((((X0 + GAP * j - s - XL) % PERIOD) + PERIOD) % PERIOD);
        const px = x + amp * lerp(a[0], b[0], u), py = WY + amp * lerp(a[1], b[1], u);
        e.g.setAttribute('transform', `translate(${px.toFixed(2)},${py.toFixed(2)})`);
        e.g.style.opacity = clamp((x - 72) / 10) * clamp((305 - x) / 10) * over;
      });

      // ── 저항 속 전자: 원자 사이를 지나며 부딪혀 꺾인다
      const d0 = zdist(t - START[0]);
      M.dash(S.zig, d0 / ZLEN);
      S.zig.style.opacity = (d0 > 0 ? 1 : 0) * over;
      S.head.style.opacity = prog(t, START[0] + ZTIME - 0.05, 0.15) * over;
      S.run.forEach((g, e) => {
        const a = t - START[e], p = zpos(zdist(a));
        g.setAttribute('transform', `translate(${p[0].toFixed(2)},${p[1].toFixed(2)})`);
        g.style.opacity = prog(a, 0, 0.12) * (1 - prog(a, ZTIME - 0.16, 0.16)) * over;
      });
      const calm = 1 - prog(t, T.swap - 0.5, 0.4);
      S.atoms.forEach((A, i) => {
        let dx = 0.45 * Math.sin(TAU * A.f[0] * t + A.ph[0]), dy = 0.45 * Math.sin(TAU * A.f[1] * t + A.ph[1]), kick = 0;
        for (const [kn, an] of HIT) {
          if (an !== i) continue;
          const ux = A.p[0] - ZIG[kn][0], uy = A.p[1] - ZIG[kn][1], ul = Math.hypot(ux, uy);
          for (const st of START) {
            const tau = t - st - TK[kn];
            if (tau <= 0 || tau > 1) continue;
            const w = 2.6 * Math.exp(-tau / 0.16) * Math.sin(TAU * 6 * tau);
            dx += w * ux / ul; dy += w * uy / ul; kick = Math.max(kick, Math.exp(-tau / 0.14));
          }
        }
        A.el.setAttribute('cx', (A.p[0] + dx * calm).toFixed(2)); A.el.setAttribute('cy', (A.p[1] + dy * calm).toFixed(2));
        A.el.setAttribute('stroke-width', (1.3 + 0.9 * kick * calm).toFixed(2));
        A.el.style.opacity = over;
      });

      S.band.set(prog(t, T.band, 0.5, ease.io));

      // ── 표시 칸
      S.vVal.textContent = volt.toFixed(1);
      const bump = 1 - prog(t, T.von + 0.4, 0.25);
      S.chip.style.transform = `translateX(-50%) scale(${(1 + (t > T.von ? 0.06 * bump : 0)).toFixed(3)})`;
      S.chip.style.opacity = prog(t, 0.1, 0.2) * (1 - prog(t, T.pan0 - 0.1, 0.3));
    }
  });
})();
