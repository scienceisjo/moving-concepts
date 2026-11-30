/* 동물과 에너지 7쪽 · 침의 소화 작용
   물중탕(35~40 ℃)에서 시계가 10분 흐르는 동안 (나) 시험관(침 용액)의 녹말 사슬만 엿당(두 개씩)으로 끊긴다.
   이어서 오른쪽 검사: 아이오딘 용액을 떨어뜨리면 (가)만 청람색, (나)는 색 변화 없음(용액 색 그대로).
   베네딕트 용액을 넣고 가열하면 (나)만 청색 → 초록 → 노랑 → 황적색, (가)는 청색 그대로. 끝 장면은 카드와 같다.
   덧그리는 그림은 카드 px(900×720) 좌표로 그리고 묶음에 0.75 를 곱해 pt 로 바꾼다. */
(function () {
  const K = 0.75;
  const SF = '#d0e1c8', SS = '#28695f';
  const SAMPLE = '#f3f1e6', IOD = '#d4b983', STARCH = '#404a77', BEN = '#8db8d7', SUGAR = '#cb6e3a';
  const BENRAMP = [BEN, '#9cbf8a', '#d9c25a', '#e0a048', SUGAR];
  // (가)·(나) 시험관 속 녹말 사슬: [x0, y, 개수] (카드 px). (나)는 같은 자리에서 시작해 엿당 둘씩으로 끊긴다
  const CH_A = [[137, 312, 4], [140, 336, 4], [135, 360, 4], [146, 381, 2]];
  const CH_B = [[281, 312, 4], [284, 336, 4], [279, 360, 4], [290, 381, 2]];
  const PAIRS_B = [[[276, 312], [299, 314]], [[279, 337], [301, 335]], [[275, 360], [298, 361]], [[286, 381]]];
  const CUT = [1.0, 1.65, 2.3, 2.75];
  // 검사 시험관(카드 px): 가운데 x, 위 끝, 아래 끝, 액체 윗면
  const TUBE = { iA: [607, 218, 284, 244], iB: [745, 218, 284, 244], bA: [607, 346, 412, 372], bB: [745, 346, 412, 372] };
  const T = { warm: [0.1, 0.8], clock: [0.3, 3.3], pan: [3.55, 4.35], fill: [4.3, 4.65], iod: [4.75, 5.15], blue: [5.3, 5.95],
    ben: [6.05, 6.45], heat: [6.55, 7.75], red: [6.75, 7.65], out: [7.95, 8.75], swap: 8.85 };
  const DROP = 'M0 -7C2.6 -3.8 4.4 -1 4.4 1.4A4.4 4.4 0 0 1 -4.4 1.4C-4.4 -1 -2.6 -3.8 0 -7Z';
  let S = null;

  const hexD = r => 'M' + [0, 1, 2, 3, 4, 5].map(k => `${(r * Math.cos(Math.PI / 3 * k)).toFixed(2)} ${(r * Math.sin(Math.PI / 3 * k)).toFixed(2)}`).join('L') + 'Z';
  const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, u) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join(''); };
  const ramp = (cols, u) => { const n = cols.length - 1, x = Math.min(n, Math.max(0, u * n)), i = Math.min(n - 1, Math.floor(x)); return mix(cols[i], cols[i + 1], x - i); };
  // 카드의 시험관 속 액체 모양(src 생성 규칙과 같음: 벽 안쪽 1.6, 바닥 반지름 = 반폭)
  const liquidD = (cx, y1, w, ly) => {
    const x0 = cx - w / 2, x1 = cx + w / 2, r = w / 2, i = 1.6;
    return `M${x0 + i} ${ly}V${y1 - r}Q${x0 + i} ${y1 - i} ${cx} ${y1 - i}Q${x1 - i} ${y1 - i} ${x1 - i} ${y1 - r}V${ly}Z`;
  };

  Motion.scene({
    id: 'a07', duration: 9.3, fps: 30,

    setup(M) {
      const R = M.region, isP = o => o.tag === 'path';
      R('hexA', [92, 222, 135, 294], { hide: true, filter: o => isP(o) && (o.stroke === SS || o.fill === SF) });
      R('hexB', [200, 222, 243, 294], { hide: true, filter: o => isP(o) && (o.stroke === SS || o.fill === SF) });
      R('hands', [93, 330, 105, 347], { hide: true, filter: o => isP(o) && o.stroke === '#344a48' && o.w < 12 && o.h < 12 });
      R('thermo', [162, 220, 171, 305], { hide: true, filter: o => isP(o) && o.stroke === '#bd4c53' && !o.hasFill });
      R('liq', [440, 175, 575, 315], { hide: true, filter: o => isP(o) && !o.hasStroke && [STARCH, IOD, BEN, SUGAR].includes(o.fill) });
      M.autoText({ badge: false });
      ['hexA', 'hexB', 'hands', 'thermo', 'liq'].forEach(n => M.show(n, T.swap, 0.1, 'fade'));

      const V1 = [168, 232, 316], V2 = [484, 232, 324];
      M.camera([{ t: 0, v: V1 }, { t: T.pan[0], v: V1 }, { t: T.pan[1], v: V2 }, { t: T.out[0], v: V2 }, { t: T.out[1], v: M.FULL }]);

      S = { g: M.el('g', { transform: `scale(${K})` }) };
      const g = S.g, defs = M.el('defs', {}, g);
      // 온도계 눈금 액체, 시계 바늘
      S.thermo = M.el('line', { x1: 222, x2: 222, y1: 402, 'stroke-width': 4.5, stroke: '#bd4c53', 'stroke-linecap': 'round' }, g);
      S.minute = M.el('path', { d: 'M128 455V444', fill: 'none', stroke: '#344a48', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
      S.hour = M.el('path', { d: 'M128 455L136 459', fill: 'none', stroke: '#344a48', 'stroke-width': 2, 'stroke-linecap': 'round' }, g);
      // 녹말 사슬
      const hex = () => M.el('path', { d: hexD(4.6), fill: SF, stroke: SS, 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, g);
      S.A = CH_A.map(c => ({ c, hex: [...Array(c[2])].map(hex) }));
      S.B = CH_B.map((c, k) => ({ c, k, hex: [...Array(c[2])].map(hex) }));
      // 침 속 아밀레이스(작은 점): (나)에서만 돌아다니며 사슬을 끊는다
      S.enz = [0, 1, 2].map(() => M.el('circle', { r: 3, fill: SS, stroke: '#ffffff', 'stroke-width': 0.8 }, g));
      S.spk = [0, 1, 2].map(() => M.el('path', { fill: 'none', stroke: SS, 'stroke-width': 1.5, 'stroke-linecap': 'round' }, g));
      // 검사 시험관의 액체: 아래에서부터 차오르게 자른다
      S.tubes = {};
      Object.entries(TUBE).forEach(([k, v]) => {
        const cp = M.el('clipPath', { id: 'a07c' + k, clipPathUnits: 'userSpaceOnUse' }, defs);
        const rc = M.el('rect', { x: v[0] - 14, y: v[2], width: 28, height: 0 }, cp);
        const liq = M.el('path', { d: liquidD(v[0], v[2], 26, v[3]), fill: SAMPLE, 'clip-path': `url(#a07c${k})` }, g);
        const drop = M.el('path', { d: DROP, fill: k[0] === 'i' ? '#a77338' : '#4f7fb0', stroke: '#ffffff', 'stroke-width': 0.8 }, g);
        S.tubes[k] = { v, rc, liq, drop };
      });
      // 가열 표시(베네딕트 시험관 아래 물결)
      S.heat = [];
      [TUBE.bA[0], TUBE.bB[0]].forEach(cx => [-7, 0, 7].forEach(dx => S.heat.push({ x: cx + dx, el: M.el('path', { fill: 'none', stroke: '#d9893a', 'stroke-width': 1.8, 'stroke-linecap': 'round' }, g) })));

      M.hud.innerHTML = '<div class="chip" id="a07c"><svg viewBox="0 0 50 50"><circle cx="25" cy="25" r="20"/><path id="a07h" d="M25 25V10"/></svg><b id="a07m">0</b><span>분</span></div>';
      S.chip = document.getElementById('a07c'); S.min = document.getElementById('a07m'); S.hand = document.getElementById('a07h');
    },

    frame(M, t) {
      const { prog, clamp, ease, lerp } = M;
      const TAU = Math.PI * 2;
      const keep = t < T.swap + 0.1 ? 1 : 0;
      S.g.style.opacity = keep;

      // 물중탕 온도 맞추기, 10분 흐름
      S.thermo.setAttribute('y2', lerp(372, 300, prog(t, T.warm[0], T.warm[1] - T.warm[0], ease.io)).toFixed(1));
      const ck = prog(t, T.clock[0], T.clock[1] - T.clock[0]);
      S.minute.setAttribute('transform', `rotate(${(-60 * (1 - ck)).toFixed(2)} 128 455)`);
      S.hour.setAttribute('transform', `rotate(${(-5 * (1 - ck)).toFixed(2)} 128 455)`);
      S.min.textContent = Math.floor(10 * ck + 1e-6);
      S.hand.setAttribute('transform', `rotate(${(60 * ck).toFixed(1)} 25 25)`);
      S.chip.style.opacity = (prog(t, 0.05, 0.2) * (1 - prog(t, T.pan[0] - 0.1, 0.3))).toFixed(3);

      // 따뜻한 물속에서 사슬이 살짝 흔들림(10분이 지나면 잦아들어 제자리)
      const amp = 1 - prog(t, T.clock[1] - 0.2, 0.4);
      const wob = (k, i) => [1.2 * amp * Math.sin(TAU * (0.8 + 0.13 * k) * t + k * 1.9 + i * 0.3), 1.0 * amp * Math.sin(TAU * (1.05 + 0.1 * k) * t + k)];
      S.A.forEach((ch, k) => {
        const [x0, y] = ch.c, w = wob(k, 0);
        ch.hex.forEach((e, j) => e.setAttribute('transform', `translate(${(x0 + 8.2 * j + w[0]).toFixed(2)} ${(y + w[1]).toFixed(2)})`));
      });
      let sp = 0;
      S.B.forEach((ch, k) => {
        const [x0, y] = ch.c, w = wob(k + 4, 0);
        const u = prog(t, CUT[k], 0.45, ease.back);
        ch.hex.forEach((e, j) => {
          const p = PAIRS_B[k][Math.floor(j / 2)], fx = p[0] + 8.2 * (j % 2), fy = p[1];
          const sx = x0 + 8.2 * j, sy = y;
          e.setAttribute('transform', `translate(${(lerp(sx, fx, u) + w[0]).toFixed(2)} ${(lerp(sy, fy, u) + w[1]).toFixed(2)})`);
        });
        if (ch.c[2] === 4) {                                   // 끊기는 자리의 반짝임
          const e = S.spk[sp++], a = clamp((t - CUT[k]) / 0.45);
          if (a <= 0 || a >= 1) e.style.opacity = 0;
          else {
            const cx = x0 + 12.3, r0 = 2 + 5 * a, r1 = 5 + 8 * a;
            e.setAttribute('d', [0, 1, 2, 3].map(q => { const an = Math.PI / 4 + q * Math.PI / 2; return `M${(cx + r0 * Math.cos(an)).toFixed(1)} ${(y + r0 * Math.sin(an)).toFixed(1)}L${(cx + r1 * Math.cos(an)).toFixed(1)} ${(y + r1 * Math.sin(an)).toFixed(1)}`; }).join(''));
            e.style.opacity = (1 - a).toFixed(2);
          }
        }
      });
      // 아밀레이스: 끊을 자리로 다가갔다가 다음 사슬로
      S.enz.forEach((e, i) => {
        let x, y;
        const tgt = CH_B[i], cx = tgt[0] + 12.3, cy = tgt[1] - 7;
        const a = prog(t, CUT[i] - 0.65, 0.6, ease.io);
        const hx0 = 270 + 18 * i + 6 * Math.sin(TAU * 0.5 * t + i * 2), hy0 = 300 + 30 * i + 8 * Math.sin(TAU * 0.4 * t + i);
        x = lerp(hx0, cx, a); y = lerp(hy0, cy, a);
        const away = prog(t, CUT[i] + 0.2, 0.6, ease.io);
        x = lerp(x, 270 + 22 * i + 5 * Math.sin(TAU * 0.45 * t + i), away); y = lerp(y, 304 + 30 * ((i + 1) % 3) + 6 * Math.cos(TAU * 0.4 * t + i), away);
        e.setAttribute('cx', x.toFixed(2)); e.setAttribute('cy', y.toFixed(2));
        e.style.opacity = (prog(t, 0.1, 0.3) * (1 - prog(t, T.clock[1], 0.35))).toFixed(3);
      });

      // ── 오른쪽 검사
      const fill = prog(t, T.fill[0], T.fill[1] - T.fill[0], ease.out);
      Object.entries(S.tubes).forEach(([k, o]) => {
        const v = o.v, top = v[3], bot = v[2];
        const f = t >= T.swap ? 1 : fill;
        o.rc.setAttribute('y', (bot - (bot - top + 1) * f).toFixed(2)); o.rc.setAttribute('height', ((bot - top + 1) * f + 0.5).toFixed(2));
        const isI = k[0] === 'i', W = isI ? T.iod : T.ben;
        const fd = prog(t, W[0], W[1] - W[0], ease.in);
        o.drop.setAttribute('transform', `translate(${v[0]} ${(v[1] - 26 + (top - v[1] + 30) * fd).toFixed(2)})`);
        o.drop.style.opacity = t > W[0] && t < W[1] ? 1 : 0;
        let c = mix(SAMPLE, isI ? IOD : BEN, prog(t, W[1], 0.25));
        if (k === 'iA') c = mix(c, STARCH, prog(t, T.blue[0], T.blue[1] - T.blue[0], ease.io));
        if (k === 'bB') { const h = prog(t, T.red[0], T.red[1] - T.red[0], ease.io); if (h > 0) c = ramp(BENRAMP, h); }
        o.liq.setAttribute('fill', c);
      });
      const hon = prog(t, T.heat[0], 0.25) * (1 - prog(t, T.heat[1] - 0.3, 0.3));
      S.heat.forEach((h, i) => {
        const ph = ((t - T.heat[0]) * 1.2 + (i % 3) * 0.33) % 1, yb = 429 - 8 * ph;
        h.el.setAttribute('d', `M${h.x} ${yb.toFixed(1)}q2.5 -2.5 0 -5t0 -5`);
        h.el.style.opacity = t < T.heat[0] ? 0 : (hon * Math.sin(Math.PI * ph)).toFixed(3);
      });
    }
  });
})();
