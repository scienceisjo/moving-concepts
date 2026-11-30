/* 동물과 에너지 10쪽 · 혈관
   적혈구가 동맥에서는 빠르게(박동에 맞춰 밀려 나가듯), 모세혈관에서는 한 줄로 느리게, 정맥에서는 다시 빨라지며 흐른다.
   모세혈관에서 산소·영양소는 위쪽 조직세포로 나가고, 이산화 탄소·노폐물은 아래쪽 조직세포에서 혈액으로 들어와 정맥으로 실려 간다.
   적혈구 색은 산소를 내준 뒤 어두워진다. 정맥 판막은 심장 쪽(오른쪽)으로만 열리고, 열릴 때 혈액이 앞으로 나아간다(뒤로 가지 않는다).
   카메라: 동맥 → 모세혈관 → 정맥 순서로 옮겨 간 뒤 전체 카드로. 끝 장면은 카드와 같다.
   덧그리는 그림은 카드 px(900×720) 좌표로 그리고 묶음에 0.75 를 곱해 pt 로 바꾼다. */
(function () {
  const K = 0.75;
  const Y = 272;                                   // 혈관 가운데 높이(카드 px)
  const XA = 240, XC0 = 296, XC1 = 588, XV = 654, XEND = 862;
  const VA = 255, VC = 44, VV = 150;               // 동맥 > 정맥 > 모세혈관 (px/s)
  const DT = 1 / 60, T0 = -13, TEND = 10.2, GAP = 0.34;
  const T = { pan1: [2.2, 3.0], pan2: [5.7, 6.5], out: [8.3, 9.1], fade: 8.9, swap: 9.25 };
  const VAL = '#5b6aa0', VALX = [712, 800];
  const O2C = '#386c88', NUT = '#28695f', CO2C = '#a35746', WASTE = '#966e2f';
  let S = null;

  const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, u) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join(''); };
  const sm = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
  // 심장 박동(동맥 속 빠르기가 출렁임)과 정맥 판막이 열린 정도(0 닫힘 쪽 ~ 1 활짝)
  const beat = t => Math.pow(0.5 + 0.5 * Math.cos(2 * Math.PI * 1.15 * t), 2);
  const valve = (t, k) => 0.5 + 0.5 * Math.sin(2 * Math.PI * (t / 1.5) - k * 0.9);
  function speed(x, t) {
    const va = VA * (0.72 + 0.6 * beat(t)), vv = VV * (0.45 + 0.55 * (valve(t, 0) + valve(t, 1)) / 2);
    if (x < XA) return va;
    if (x < XC0) return va + (VC - va) * sm((x - XA) / (XC0 - XA));
    if (x < XC1) return VC;
    if (x < XV) return VC + (vv - VC) * sm((x - XC1) / (XV - XC1));
    return vv;
  }

  Motion.scene({
    id: 'a10', duration: 10.0, fps: 30,

    setup(M) {
      const R = M.region, isP = o => o.tag === 'path';
      R('valves', [530, 178, 622, 230], { hide: true, filter: o => isP(o) && o.stroke === VAL });
      M.autoText({ badge: false });
      M.show('valves', T.swap, 0.1, 'fade');

      const V1 = [130, 206.5, 200], V2 = [340, 206.5, 200], V3 = [540, 206.5, 200];
      M.camera([{ t: 0, v: V1 }, { t: T.pan1[0], v: V1 }, { t: T.pan1[1], v: V2 }, { t: T.pan2[0], v: V2 }, { t: T.pan2[1], v: V3 },
        { t: T.out[0], v: V3 }, { t: T.out[1], v: M.FULL }]);

      S = { g: M.el('g', { transform: `scale(${K})` }) };
      const g = S.g, rnd = M.rng(1010);
      // 적혈구: 같은 시간 눈금에서 x 를 미리 적분해 둔다(t 만 보고 그릴 수 있게)
      const N = Math.round((TEND - T0) / DT) + 1;
      S.rbc = [];
      // kind: 0 = 이 모세혈관을 지나는 적혈구, 1 = 동맥에서 다른 갈래(그림 밖)로 가는 적혈구, 2 = 다른 갈래에서 정맥으로 모이는 적혈구
      const add = (e, kind) => {
        const xs = new Float32Array(N), x0 = kind === 2 ? 646 : 52, xstop = kind === 1 ? 262 : XEND;
        let x = x0, started = false;
        for (let i = 0; i < N; i++) {
          const t = T0 + i * DT;
          if (t < e) { xs[i] = -1; continue; }
          if (!started) { started = true; x = x0; }
          xs[i] = x;
          if (x < xstop) x += speed(x, t) * DT;
        }
        const r = { e, kind, xs, la: (rnd() * 2 - 1) * 9.5, lv: (rnd() * 2 - 1) * 17, rot: (rnd() * 2 - 1) * 18 };
        r.el = M.el('ellipse', { rx: 4.8, ry: 3, 'stroke-width': 1 }, g);
        S.rbc.push(r);
      };
      for (let e = T0; e < 9.0; e += GAP) add(e, 0);
      for (let e = -1.5; e < 9.0; e += 0.1) add(e, 1);
      for (let e = -3.0; e < 9.0; e += 0.16) add(e, 2);
      // 산소·영양소(위 조직세포로), 이산화 탄소·노폐물(아래 조직세포에서 혈액으로)
      S.up = []; S.dn = [];
      for (let e = -2, k = 0; e < 8.6; e += 0.42, k++) {
        S.up.push({ e, dx: (rnd() * 2 - 1) * 9, col: k % 3 === 2 ? NUT : O2C, el: M.el('circle', { r: 3.3, stroke: '#ffffff', 'stroke-width': 0.8 }, g) });
      }
      for (let e = -6, k = 0; e < 8.6; e += 0.5, k++) {
        S.dn.push({ e, dx: (rnd() * 2 - 1) * 9, col: k % 3 === 2 ? WASTE : CO2C, el: M.el('circle', { r: 3.3, stroke: '#ffffff', 'stroke-width': 0.8 }, g) });
      }
      // 정맥 판막(다시 그림)
      S.val = VALX.map(() => [0, 1].map(() => M.el('path', { fill: 'none', stroke: VAL, 'stroke-width': 2.6, 'stroke-linecap': 'round' }, g)));
    },

    frame(M, t) {
      const { clamp, lerp, prog } = M;
      const fade = 1 - prog(t, T.fade, 0.35);
      S.g.style.opacity = t < T.swap + 0.1 ? 1 : 0;
      const idx = Math.max(0, Math.min(S.rbc[0].xs.length - 2, Math.floor((t - T0) / DT)));
      const fr = (t - T0) / DT - idx;
      // 정맥 판막: 끝에서는 카드 모양(끝 사이 간격 16)으로
      const vOpen = k => lerp(valve(t, k), 0.35, prog(t, T.fade - 0.3, 0.5));
      const gapOf = k => 1.5 + 19 * vOpen(k);                 // 판막 끝이 가운데에서 떨어진 거리
      S.val.forEach((pair, k) => {
        const x = VALX[k], gp = gapOf(k);
        [[243, 1], [301, -1]].forEach(([y0, sg], j) => {
          const ty = Y - sg * gp, cy = y0 + 0.45 * (ty - y0) + sg * 3;
          pair[j].setAttribute('d', `M${x} ${y0}Q${x + 10} ${cy.toFixed(2)} ${x + 24} ${ty.toFixed(2)}`);
        });
      });
      // 적혈구
      S.rbc.forEach(r => {
        const a = r.xs[idx], b = r.xs[idx + 1];
        if (a < 0 || b < 0 || a >= XEND - 2 || (r.kind === 1 && a >= 260)) { r.el.style.opacity = 0; return; }
        const x = a + (b - a) * fr;
        let y, rot = 0;
        if (x < XA) y = Y + r.la;
        else if (x < XC0) y = Y + r.la * (1 - sm((x - XA) / (XC0 - XA)));
        else if (x < XC1) y = Y;
        else if (x < XV) y = Y + r.lv * 0.45 * sm((x - XC1) / (XV - XC1));
        else {
          let sq = 1;                                          // 판막 사이를 지날 때는 가운데로 모인다
          VALX.forEach((vx, k) => { const d = x - (vx + 12); if (Math.abs(d) < 22) sq = Math.min(sq, lerp((gapOf(k) - 3) / 17, 1, sm(Math.abs(d) / 22))); });
          y = Y + r.lv * Math.max(0.12, sq) * (0.45 + 0.55 * sm((x - XV) / 40));
          rot = r.rot * 0.4;
        }
        if (x < XA) rot = r.rot * 0.3;
        // 산소를 내준 뒤 어두워진다
        const u = sm((x - 360) / 150);
        r.el.setAttribute('fill', mix('#d9545b', '#7c5a93', u)); r.el.setAttribute('stroke', mix('#a33a40', '#4a3f74', u));
        r.el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(1)})`);
        const k = r.kind === 1 ? clamp((258 - x) / 34) : (r.kind === 2 ? clamp((x - 648) / 26) : 1);
        r.el.style.opacity = (k * clamp((x - 54) / 10) * clamp((XEND - 4 - x) / 10) * fade).toFixed(3);
      });
      // 산소·영양소: 모세혈관 → 위 조직세포
      S.up.forEach(p => {
        const a = (t - p.e) / 1.0;
        if (a < 0 || a > 1) { p.el.style.opacity = 0; return; }
        const x = 372 + p.dx * (1 - 0.4 * a), y = lerp(268, 214, sm(a));
        p.el.setAttribute('cx', x.toFixed(2)); p.el.setAttribute('cy', y.toFixed(2)); p.el.setAttribute('fill', p.col);
        p.el.style.opacity = (clamp(a / 0.15) * clamp((1 - a) / 0.25) * fade).toFixed(3);
      });
      // 이산화 탄소·노폐물: 아래 조직세포 → 모세혈관 → 혈액을 따라 정맥으로
      S.dn.forEach(p => {
        const a = t - p.e;
        if (a < 0) { p.el.style.opacity = 0; return; }
        let x, y;
        if (a < 0.9) { x = 528 + p.dx * (1 - a / 0.9); y = lerp(330, Y, sm(a / 0.9)); }
        else {
          x = 528 + VC * (a - 0.9);
          if (x > XC1) x = XC1 + (x - XC1) * 2.6;
          y = Y + (x > XC1 ? p.dx * 1.2 * sm((x - XC1) / 60) : 0);
        }
        if (x > 760) { p.el.style.opacity = 0; return; }
        p.el.setAttribute('cx', x.toFixed(2)); p.el.setAttribute('cy', y.toFixed(2)); p.el.setAttribute('fill', p.col);
        p.el.style.opacity = (clamp(a / 0.15) * clamp((760 - x) / 40) * fade).toFixed(3);
      });
    }
  });
})();
