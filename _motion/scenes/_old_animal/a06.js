/* 동물과 에너지 6쪽 · 침의 소화 작용
   녹말 용액 + 증류수 / + 침 용액을 같은 온도에 10분 두는 동안 침 쪽 녹말 사슬만 엿당으로 끊기고,
   한 방울씩 덜어 아이오딘 용액 → 증류수 쪽만 청람색, 남은 시료에 베네딕트 + 가열 → 침 쪽만 황적색. */
(function () {
  const T = { pan0: 4.45, pan1: 5.25, out0: 7.75, out1: 8.55, swap: 8.75,
    samp: 2.2, fill1: 2.95, iod: 3.25, iodLand: 3.55, blue: 3.75, red: 3.9, fill2: 5.2, ben: 5.5, benLand: 5.8, heat0: 6.0, heat1: 7.6 };
  const ROW = [172.2, 279.9];                 // 두 줄의 화살표 높이
  const SRC = [182.2, 289.9];                 // 처음 시험관 속 액체 가운데 높이
  const IX = 299.1, BX = 481.2;              // 아이오딘·베네딕트 시험관 가운데 x
  const LIQ = { i: [[176.5, 196.2], [284.2, 303.9]], b: [[176.5, 196.2], [284.2, 303.9]] };   // 액체가 차오르는 범위(위, 아래)
  const PALE = '#d9e4e6', IODC = '#d4b983', STARCH = '#45527b', BEN = '#8db8d7', SUGAR = '#cb7c40';
  const BENRAMP = [BEN, '#9cb86a', '#d9b74a', SUGAR];   // 가열하면 파랑 → 초록 → 노랑 → 황적색
  // 시험관 속 녹말 사슬(4단위): [dx, dy, 각도]
  const CHAIN = [[-1.4, -4.4, 12], [1.2, 3.8, -22]];
  const SPLIT = [0.75, 1.3];             // 침 시험관에서 사슬이 끊기는 시각
  const DROP = 'M0 -3.6C1.3 -1.9 2.2 -0.5 2.2 0.7A2.2 2.2 0 0 1 -2.2 0.7C-2.2 -0.5 -1.3 -1.9 0 -3.6Z';
  let S = null;

  function poly(pts) {
    const L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return {
      len: L[L.length - 1],
      at(s) {
        s = Math.max(0, Math.min(L[L.length - 1], s));
        let i = 1; while (i < L.length - 1 && s > L[i]) i++;
        const u = (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1);
        return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u];
      }
    };
  }
  function clones(M, name, parent) {
    const probe = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    M.card.appendChild(probe);
    const P = probe.getScreenCTM().inverse();
    const out = M.R[name].list.slice().sort((a, b) => a.i - b.i).map(o => {
      const c = o.el.cloneNode(true), m = P.multiply(o.el.getScreenCTM());
      c.setAttribute('transform', `matrix(${m.a},${m.b},${m.c},${m.d},${m.e},${m.f})`);
      c.removeAttribute('clip-path'); c.removeAttribute('style');
      parent.appendChild(c);
      return c;
    });
    probe.remove();
    return out;
  }
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, u) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join(''); };
  const ramp = (cols, u) => { const n = cols.length - 1, x = Math.min(n, Math.max(0, u * n)), i = Math.min(n - 1, Math.floor(x)); return mix(cols[i], cols[i + 1], x - i); };

  Motion.scene({
    id: 'a06', duration: 9.4, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path' && !o.hasStroke;
      R('iL0', [292, 177, 306, 196], { hide: true, filter: o => isPath(o) && o.fill === STARCH });
      R('iL1', [292, 285, 306, 304], { hide: true, filter: o => isPath(o) && o.fill === IODC });
      R('bL0', [474, 177, 488, 196], { hide: true, filter: o => isPath(o) && o.fill === BEN });
      R('bL1', [474, 285, 488, 304], { hide: true, filter: o => isPath(o) && o.fill === SUGAR });
      ['iL0', 'iL1', 'bL0', 'bL1'].forEach(n => M.show(n, T.swap, 0.12, 'fade'));

      M.camera([{ t: 0, v: [215, 246, 400] }, { t: T.pan0, v: [215, 246, 400] }, { t: T.pan1, v: [420, 246, 400] },
        { t: T.out0, v: [420, 246, 400] }, { t: T.out1, v: M.FULL }]);

      S = { rows: [] };
      const defs = M.el('defs', {});
      ROW.forEach((y, r) => {
        const row = {};
        // 두 검사 시험관의 액체: 원본 모양 복제 + 아래에서부터 차오르게 자르는 사각형
        ['i', 'b'].forEach(k => {
          const cp = M.el('clipPath', { id: `a06${k}${r}`, clipPathUnits: 'userSpaceOnUse' }, defs);
          const rc = M.el('rect', { x: (k === 'i' ? IX : BX) - 9, y: LIQ[k][r][1], width: 18, height: 0 }, cp);
          const g = M.el('g', { 'clip-path': `url(#a06${k}${r})` });
          row[k] = { g, rc, els: clones(M, `${k}L${r}`, g) };
        });
        row.samp = M.el('circle', { r: 2.7, fill: PALE, stroke: '#386c88', 'stroke-width': 0.8 });
        row.rest = M.el('circle', { r: 2.7, fill: PALE, stroke: '#386c88', 'stroke-width': 0.8 });
        row.sampP = poly([[141, y], [248, y], [272, y - 20], [IX, y - 17], [IX, y + 5]]);
        row.restP = poly([[202.7, y], [216.1, y + 36.9], [436.5, y + 36.9], [456.4, y + 14.9], [BX, y - 19], [BX, y + 5]]);
        row.iodD = M.el('path', { d: DROP, fill: '#a77338', stroke: '#7d5326', 'stroke-width': 0.5 });
        row.benD = M.el('path', { d: DROP, fill: '#5b86b5', stroke: '#33557d', 'stroke-width': 0.5 });
        row.heat = [-5, 0, 5].map(() => M.el('path', { fill: 'none', stroke: '#d9893a', 'stroke-width': 1.1, 'stroke-linecap': 'round' }));
        // 처음 시험관 속 녹말 사슬(작게): 침이 든 아래 시험관에서만 끊긴다
        row.chains = CHAIN.map(() => {
          const g = M.el('g', {});
          const a = M.el('g', {}, g), b = M.el('g', {}, g);
          [-3.9, -1.3].forEach(x => M.el('circle', { cx: x, cy: 0, r: 1.25, fill: '#e8c47b', stroke: '#966e2f', 'stroke-width': 0.45 }, a));
          [1.3, 3.9].forEach(x => M.el('circle', { cx: x, cy: 0, r: 1.25, fill: '#e8c47b', stroke: '#966e2f', 'stroke-width': 0.45 }, b));
          return { g, a, b };
        });
        row.enz = r === 1 ? [0, 1].map(() => M.el('circle', { r: 1.3, fill: '#28695f' })) : [];
        S.rows.push(row);
      });

      M.hud.innerHTML = '<div class="chip" id="a06c"><svg viewBox="0 0 50 50"><circle cx="25" cy="25" r="20"/><path id="a06h" d="M25 25V10"/><path d="M25 25L33 30"/></svg><b id="a06m">0</b><span>분</span></div>';
      S.chip = document.getElementById('a06c'); S.min = document.getElementById('a06m'); S.hand = document.getElementById('a06h');
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const keep = t < T.swap + 0.12 ? 1 : 0;
      const TAU = Math.PI * 2;
      const incub = 1 - prog(t, 2.05, 0.3);          // 10분이 지나면 시험관 속 작은 그림은 사라진다

      S.rows.forEach((row, r) => {
        const y = ROW[r];
        // 처음 시험관 속: 따뜻한 온도에서 사슬이 흔들리고, 침 쪽은 아밀레이스(초록 점)가 사슬을 끊는다
        row.chains.forEach((c, k) => {
          const [dx, dy, ang] = CHAIN[k];
          const jx = 0.4 * Math.sin(TAU * (0.9 + 0.2 * k) * t + k * 2.1), jy = 0.45 * Math.sin(TAU * (1.1 + 0.15 * k) * t + k);
          c.g.setAttribute('transform', `translate(${(115.55 + dx + jx).toFixed(2)} ${(SRC[r] + dy + jy).toFixed(2)}) rotate(${(ang + 5 * Math.sin(TAU * 0.7 * t + k)).toFixed(1)})`);
          const sp = r === 1 ? prog(t, SPLIT[k], 0.4, ease.out) : 0;
          c.a.setAttribute('transform', `translate(${(-0.9 * sp).toFixed(2)} ${(-0.9 * sp).toFixed(2)}) rotate(${(-16 * sp).toFixed(1)})`);
          c.b.setAttribute('transform', `translate(${(0.9 * sp).toFixed(2)} ${(0.9 * sp).toFixed(2)}) rotate(${(16 * sp).toFixed(1)})`);
          c.g.style.opacity = (prog(t, 0, 0.25) * incub).toFixed(3);
        });
        row.enz.forEach((e, k) => {
          const x = 115.55 + 4.0 * Math.sin(TAU * 0.45 * t + k * 2.6), yy = SRC[r] + 6.2 * Math.sin(TAU * 0.33 * t + k * 1.7 + 0.8);
          e.setAttribute('cx', x.toFixed(2)); e.setAttribute('cy', yy.toFixed(2));
          e.style.opacity = (prog(t, 0, 0.25) * incub).toFixed(3);
        });

        // 한 방울 덜어 아이오딘 시험관으로
        const u1 = prog(t, T.samp, T.fill1 - T.samp, ease.io);
        const p1 = row.sampP.at(u1 * row.sampP.len);
        row.samp.setAttribute('cx', p1[0].toFixed(2)); row.samp.setAttribute('cy', p1[1].toFixed(2));
        row.samp.style.opacity = t > T.samp && t < T.fill1 + 0.05 ? 1 : 0;
        const f1 = prog(t, T.fill1, 0.25, ease.out);
        const iTop = LIQ.i[r][0], iBot = LIQ.i[r][1];
        row.i.rc.setAttribute('y', (iBot - (iBot - iTop) * f1).toFixed(2)); row.i.rc.setAttribute('height', ((iBot - iTop) * f1 + 0.5).toFixed(2));
        // 아이오딘 용액 한 방울: 두 시험관 모두 황갈색이 되고, 녹말이 남은 증류수 쪽만 청람색으로
        const fi = prog(t, T.iod, T.iodLand - T.iod, ease.in);
        row.iodD.setAttribute('transform', `translate(${IX} ${(y - 33 + 31 * fi).toFixed(2)})`);
        row.iodD.style.opacity = t > T.iod && t < T.iodLand ? 1 : 0;
        let ci = mix(PALE, IODC, prog(t, T.iodLand, 0.2));
        if (r === 0) ci = mix(ci, STARCH, prog(t, T.blue, 0.65, ease.io));
        row.i.els.forEach(e => e.setAttribute('fill', ci));
        row.i.g.style.opacity = keep;

        // 남은 시료는 베네딕트 시험관으로
        const u2 = prog(t, T.red + r * 0.06, T.fill2 - T.red - 0.06, ease.io);
        const p2 = row.restP.at(u2 * row.restP.len);
        row.rest.setAttribute('cx', p2[0].toFixed(2)); row.rest.setAttribute('cy', p2[1].toFixed(2));
        row.rest.style.opacity = t > T.red && u2 < 1 ? 1 : 0;
        const f2 = prog(t, T.fill2, 0.25, ease.out);
        const bTop = LIQ.b[r][0], bBot = LIQ.b[r][1];
        row.b.rc.setAttribute('y', (bBot - (bBot - bTop) * f2).toFixed(2)); row.b.rc.setAttribute('height', ((bBot - bTop) * f2 + 0.5).toFixed(2));
        // 베네딕트 용액(파랑) → 가열: 엿당이 생긴 침 쪽만 황적색
        const fb = prog(t, T.ben, T.benLand - T.ben, ease.in);
        row.benD.setAttribute('transform', `translate(${BX} ${(y - 31 + 29 * fb).toFixed(2)})`);
        row.benD.style.opacity = t > T.ben && t < T.benLand ? 1 : 0;
        let cb = mix(PALE, BEN, prog(t, T.benLand, 0.2));
        if (r === 1) { const h = prog(t, T.heat0 + 0.3, 1.1, ease.io); if (h > 0) cb = ramp(BENRAMP, h); }
        row.b.els.forEach(e => e.setAttribute('fill', cb));
        row.b.g.style.opacity = keep;
        // 가열 표시: 시험관 아래에서 피어오르는 물결선
        const hon = prog(t, T.heat0, 0.25) * (1 - prog(t, T.heat1 - 0.25, 0.3));
        row.heat.forEach((hp, k) => {
          const ph = ((t - T.heat0) * 1.3 + k * 0.33) % 1, x = BX + [-5, 0, 5][k], yb = y + 41 - 9 * ph;
          hp.setAttribute('d', `M${x} ${yb.toFixed(2)}q1.6 -2 0 -4t0 -4`);
          hp.style.opacity = t < T.heat0 ? 0 : (hon * Math.sin(Math.PI * ph)).toFixed(3);
        });
      });

      // 표시 칸: 10분이 흐른다
      const mn = Math.floor(10 * prog(t, 0.3, 1.7) + 1e-6);
      S.min.textContent = mn;
      S.hand.setAttribute('transform', `rotate(${(60 * prog(t, 0.3, 1.7)).toFixed(1)} 25 25)`);
      S.chip.style.opacity = (prog(t, 0.05, 0.2) * (1 - prog(t, 2.2, 0.25))).toFixed(3);
    }
  });
})();
