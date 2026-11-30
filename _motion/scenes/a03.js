/* 동물과 에너지 3쪽 · 영양소 검출 반응: 밥물·증류수에 같은 아이오딘 용액 → 밥물만 청람색, 아래 세 검사도 색 변화 */
(function () {
  const T = {
    pan0: 2.75, pan1: 3.45, low0: 4.25, low1: 5.0, out0: 7.75, out1: 8.5, swap: 8.7,
    samp: 0.1, iod: 1.35, land: 1.75, spread: 1.95, blue: 2.5, rarr: 3.4
  };
  const ROW = [188.5, 240.2];
  const WELL = [167.95, 186.4, 204.8, 223.2];
  const SAMPLE = ['#e3dec9', '#e2edf0'];          // 밥물, 증류수
  const IOD = '#a77338', STARCH = '#404a77';     // 아이오딘 용액(황갈색), 녹말 반응(청람색)
  const EL = { cx: 289.85, rx: 19.2, ry: 8.5 };
  // 아래 세 검사: 점 중심 x, 떨어뜨리는 시각, 시약 방울 색, [처음 색 → … → 결과 색], 색이 바뀌는 시각·길이
  const TEST = [
    { name: 'dB', x: 93.5, drop: 5.05, dropC: '#5b86b5', cols: ['#efe7cf', '#5b86b5', '#7d9b55', '#cfa73c', '#b66b31'], c0: 5.25, cd: 1.35, heat: true },
    { name: 'dV', x: 283.45, drop: 5.65, dropC: '#8fb3d6', cols: ['#efe7cf', '#8fb3d6', '#87599d'], c0: 5.85, cd: 0.9 },
    { name: 'dS', x: 473.4, drop: 6.25, dropC: '#d0603a', cols: ['#efe7cf', '#e7a47e', '#bd4c53'], c0: 6.45, cd: 0.8 }
  ];
  const DY = 352.2;
  const DROP = 'M0 -4.4C1.5 -2.3 2.7 -0.6 2.7 0.9A2.7 2.7 0 0 1 -2.7 0.9C-2.7 -0.6 -1.5 -2.3 0 -4.4Z';
  let S = null;

  function clones(M, name, parent) {
    const probe = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    M.card.appendChild(probe);
    const P = probe.getScreenCTM().inverse();
    const out = M.R[name].list.slice().sort((a, b) => a.i - b.i).map(o => {
      const c = o.el.cloneNode(true), m = P.multiply(o.el.getScreenCTM());
      c.setAttribute('transform', `matrix(${m.a},${m.b},${m.c},${m.d},${m.e},${m.f})`);
      c.removeAttribute('clip-path'); c.removeAttribute('style');
      parent.appendChild(c);
      return { o, c };
    });
    probe.remove();
    return out;
  }
  const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, u) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join(''); };
  function ramp(cols, u) {               // 여러 색을 차례로 지나간다(u: 0~1)
    const n = cols.length - 1, x = Math.min(n, Math.max(0, u * n)), i = Math.min(n - 1, Math.floor(x));
    return mix(cols[i], cols[i + 1], x - i);
  }

  Motion.scene({
    id: 'a03', duration: 9.4, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      ROW.forEach((y, r) => {
        WELL.forEach((x, i) => R(`w${r}${i}`, [x - 7, y - 6, x + 7, y + 6], { hide: true, filter: o => isPath(o) && !o.hasStroke && o.fill === SAMPLE[r] }));
        R('zoom' + r, [236, y - 9, 270, y + 9], { filter: o => isPath(o) && o.stroke === '#c1cccc' });
        R('ell' + r, [268, y - 10, 311, y + 10], { hide: true, filter: isPath });
        R('ra' + r, [426, y - 6, 470, y + 6], { hide: true, filter: isPath });
        M.show('zoom' + r, T.land + 0.05, 0.4, 'draw');
      });
      TEST.forEach(d => R(d.name, [d.x - 8, DY - 8, d.x + 8, DY + 8], { hide: true, filter: isPath }));
      ['w00', 'w01', 'w02', 'w03', 'w10', 'w11', 'w12', 'w13', 'ell0', 'ell1', 'ra0', 'ra1', 'dB', 'dV', 'dS']
        .forEach(n => M.show(n, T.swap, 0.12, 'fade'));

      M.camera([{ t: 0, v: [200, 178, 350] }, { t: T.pan0, v: [200, 178, 350] }, { t: T.pan1, v: [430, 178, 350] },
        { t: T.low0, v: [430, 178, 350] }, { t: T.low1, v: [300, 334, 540] }, { t: T.out0, v: [300, 334, 540] }, { t: T.out1, v: M.FULL }]);

      S = { rows: [] };
      const defs = M.el('defs', {});
      ROW.forEach((y, r) => {
        const row = {};
        // 칸에 담기는 시료
        row.wells = WELL.map((x, i) => { const g = M.el('g', {}); clones(M, `w${r}${i}`, g); return g; });
        row.drops = WELL.map(() => M.el('circle', { r: 2.5, fill: SAMPLE[r], stroke: '#386c88', 'stroke-width': 0.8 }));
        // 확대해 본 넷째 칸(타원): 원본 모양을 복제해 색만 바꾼다
        row.ellG = M.el('g', {});
        const cl = clones(M, 'ell' + r, row.ellG);
        row.ellFill = cl.filter(q => !q.o.hasStroke).map(q => q.c);
        row.ellLine = cl.filter(q => q.o.hasStroke).map(q => q.c);
        const cp = M.el('clipPath', { id: 'a03ell' + r, clipPathUnits: 'userSpaceOnUse' }, defs);
        row.ellFill.forEach(c => cp.appendChild(c.cloneNode(true)));
        row.blob = M.el('ellipse', { cx: EL.cx, cy: y, rx: 0, ry: 0, fill: IOD, 'clip-path': `url(#a03ell${r})` }, row.ellG);
        row.ellLine.forEach(c => row.ellG.appendChild(c));          // 테두리는 맨 위로
        // 아이오딘 용액 방울과 떨어진 자리의 물결
        row.iod = M.el('path', { d: DROP, fill: IOD, stroke: '#7d5326', 'stroke-width': 0.6 });
        row.ring = M.el('circle', { cx: WELL[3], cy: y, r: 0, fill: 'none', stroke: IOD, 'stroke-width': 1.1 });
        // 해석 화살표
        row.arrG = M.el('g', {});
        row.arrLine = M.el('path', { stroke: '#28695f', 'stroke-width': 2.06, fill: 'none' }, row.arrG);
        row.arrHead = M.el('path', { d: 'M0 0L-7.1 -3.5L-5.6 0L-7.1 3.5Z', fill: '#28695f', stroke: '#28695f', 'stroke-width': 0.5, 'stroke-linejoin': 'round' }, row.arrG);
        S.rows.push(row);
      });
      S.tests = TEST.map(d => {
        const g = M.el('g', {}), cl = clones(M, d.name, g);
        return {
          g, cl,
          drop: M.el('path', { d: DROP, fill: d.dropC, stroke: '#4d5a5e', 'stroke-width': 0.5 }),
          rings: d.heat ? [0, 1, 2].map(() => M.el('circle', { cx: d.x, cy: DY, r: 7, fill: 'none', stroke: '#d9893a', 'stroke-width': 1.1 })) : []
        };
      });
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const keep = t < T.swap + 0.12 ? 1 : 0;

      S.rows.forEach((row, r) => {
        const y = ROW[r];
        // 시험관 → 홈판: 같은 양씩 네 칸에 차례로 담는다
        WELL.forEach((x, i) => {
          const t0 = T.samp + i * 0.24, s = (t - t0) * 120, path = (156 - 112) + (x - 156);
          const d = row.drops[i];
          if (s <= 0 || s >= path) d.style.opacity = 0;
          else { d.style.opacity = 1; d.setAttribute('cx', (112 + s).toFixed(2)); d.setAttribute('cy', y); }
          row.wells[i].style.opacity = prog(t, t0 + path / 120 - 0.02, 0.15) * keep;
        });
        // 넷째 칸에 아이오딘 용액을 똑같이 한 방울
        const fall = prog(t, T.iod, T.land - T.iod, ease.in);
        row.iod.setAttribute('transform', `translate(${WELL[3]} ${(y - 26 + 24 * fall).toFixed(2)})`);
        row.iod.style.opacity = t < T.iod ? 0 : (t < T.land ? prog(t, T.iod, 0.12) : 0);
        const rg = prog(t, T.land, 0.45, ease.out);
        row.ring.setAttribute('r', (2 + 9 * rg).toFixed(2));
        row.ring.style.opacity = t < T.land ? 0 : (1 - rg).toFixed(3);
        // 확대한 칸: 황갈색이 번지고, 밥물만 청람색으로 바뀐다
        const app = prog(t, T.land + 0.1, 0.25);
        const sp = prog(t, T.spread, 0.55, ease.out);
        const col = r === 0 ? mix(IOD, STARCH, prog(t, T.blue, 0.7, ease.io)) : IOD;
        row.ellFill.forEach(c => c.setAttribute('fill', SAMPLE[r]));
        row.blob.setAttribute('rx', (22 * sp).toFixed(2)); row.blob.setAttribute('ry', (11 * sp).toFixed(2));
        row.blob.setAttribute('fill', col);
        row.ellG.setAttribute('transform', `translate(${(255 * (1 - app)).toFixed(2)} 0) scale(${(app * 0.0 + 1)})`);
        row.ellG.setAttribute('transform', `translate(${EL.cx} ${y}) scale(${(0.4 + 0.6 * ease.out(app)).toFixed(4)}) translate(${-EL.cx} ${-y})`);
        row.ellG.style.opacity = app * keep;
        // 관찰 → 해석 화살표
        const ua = prog(t, T.rarr + r * 0.15, 0.45, ease.out), tip = 428 + (468.4 - 428) * ua;
        row.arrLine.setAttribute('d', `M428 ${y}H${Math.max(428, tip - 3).toFixed(2)}`);
        row.arrHead.setAttribute('transform', `translate(${tip.toFixed(2)} ${y})`);
        row.arrG.style.opacity = clamp(ua * 6) * keep;
      });

      // 아래 세 검사: 시약 방울 → 색 변화(베네딕트는 가열하는 동안 파랑 → 초록 → 노랑 → 황적색)
      TEST.forEach((d, i) => {
        const q = S.tests[i];
        const fall = prog(t, d.drop, 0.32, ease.in);
        q.drop.setAttribute('transform', `translate(${d.x} ${(DY - 17 + 13 * fall).toFixed(2)})`);
        q.drop.style.opacity = t < d.drop || fall >= 1 ? 0 : 1;
        const mixIn = prog(t, d.drop + 0.32, 0.25);
        const react = prog(t, d.c0 + 0.15, d.cd, ease.io);
        let c = mix(d.cols[0], d.cols[1], mixIn);
        if (react > 0) c = ramp(d.cols.slice(1), react);
        q.cl.forEach(({ o, c: el }) => { if (o.hasFill) el.setAttribute('fill', c); if (o.hasStroke) el.setAttribute('stroke', c); });
        q.g.style.opacity = prog(t, 4.6, 0.3) * keep;
        q.rings.forEach((ring, k) => {
          const ph = ((t - d.c0 - k * 0.33) / 1.0);
          const on = t > d.c0 && t < d.c0 + d.cd + 0.15 && ph > 0;
          const u = ph - Math.floor(ph);
          ring.setAttribute('r', (7.5 + 8 * u).toFixed(2));
          ring.style.opacity = on ? (0.85 * (1 - u)).toFixed(3) : 0;
        });
      });
    }
  });
})();
