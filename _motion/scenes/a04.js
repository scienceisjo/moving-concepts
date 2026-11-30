/* 동물과 에너지 4쪽 · 소화와 소화계
   ① 큰 영양소 사슬은 세포막에 부딪혀 튕겨 나고(×), 작은 단위로 끊어진 알갱이는 구멍을 지나 세포 안으로 들어간다.
   ② 음식물 알갱이가 입 → 식도 → 위 → 작은창자 → 큰창자 → 항문으로 내려간다. 작은창자 앞쪽으로 쓸개즙·이자액이 들어오고,
      작은창자에서 일부 알갱이는 흡수되어 사라지며, 남은 찌꺼기는 큰창자를 지나 항문으로 나간다. 좌표는 카드 pt. */
(function () {
  const T = { pan0: 3.35, pan1: 4.15, gut: 3.95, out0: 8.2, out1: 9.05, swap: 9.2 };
  // 그림 ②의 길: GPT A04 좌표 → 카드 px(+240,+105) → pt(×0.75)
  const A = p => [(p[0] + 240) * 0.75, (p[1] + 105) * 0.75];
  const P1 = [[200, 188], [200, 196], [200, 238], [206, 252], [220, 262], [238, 268], [244, 282], [230, 294], [214, 302], [207, 309], [205, 311]].map(A);
  const P2 = [[205, 311], [199, 320], [197, 330], [205, 336], [227, 337], [250, 337], [256, 344], [240, 350], [201, 351], [170, 351], [159, 357], [175, 362], [218, 362], [242, 363], [249, 368], [235, 376], [201, 377], [170, 378], [164, 385], [175, 389], [212, 387], [235, 387], [240, 394], [220, 401], [185, 402], [160, 400], [139, 390]].map(A);
  const P3 = [[139, 390], [140, 334], [143, 325], [154, 322], [261, 322], [272, 326], [276, 338], [276, 392], [272, 408], [258, 415], [231, 415], [214, 421], [209, 434], [209, 456]].map(A);
  const BILE = [[174, 290], [176, 297], [181, 303], [190, 308], [203, 311]].map(A);
  const PANC = [[262, 305], [240, 308], [222, 310], [207, 312]].map(A);
  const V = [130, 320, 220];                       // 구간별 빠르기(pt/초): 입~위, 작은창자, 큰창자
  const FOOD = [{ t: 0, waste: false }, { t: 0.42, waste: true }, { t: 0.84, waste: false }, { t: 1.26, waste: true }];
  // 그림 ①: 작은 단위 네 개의 처음(이어진 사슬)과 끝(카드) 자리
  const UNITS = [{ n: 'u0', x0: 145, x1: 168, y1: 182.25 }, { n: 'u1', x0: 155.5, x1: 186.75, y1: 182.25 },
    { n: 'u2', x0: 162.4, x1: 199.5, y1: 183 }, { n: 'u3', x0: 171.55, x1: 223.5, y1: 180.75 }];
  const MOVE = [[2.45, 0.6], [2.25, 0.65], [2.05, 0.75], [1.85, 0.95]];   // 단위별 이동 시작·걸리는 시간(u3 가 먼저 구멍을 지난다)
  let S = null;

  function poly(pts) {
    const L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return {
      L, len: L[L.length - 1],
      at(s) {
        let i = 1; while (i < L.length - 1 && s > L[i]) i++;
        const u = Math.min(1, Math.max(0, (s - L[i - 1]) / (L[i] - L[i - 1])));
        return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u];
      }
    };
  }
  function cloneRegion(M, name) {
    const g = M.el('g', {}), inner = M.el('g', {}, g);
    const probe = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    M.card.appendChild(probe);
    const P = probe.getScreenCTM().inverse();
    M.R[name].list.slice().sort((a, b) => a.i - b.i).forEach(o => {
      const c = o.el.cloneNode(true), m = P.multiply(o.el.getScreenCTM());
      c.setAttribute('transform', `matrix(${m.a},${m.b},${m.c},${m.d},${m.e},${m.f})`);
      c.removeAttribute('clip-path'); c.removeAttribute('style');
      inner.appendChild(c);
    });
    probe.remove();
    return { g, inner };
  }
  const hexC = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mixC = (a, b, u) => { const p = hexC(a), q = hexC(b); return 'rgb(' + p.map((v, i) => Math.round(v + (q[i] - v) * u)).join(',') + ')'; };

  Motion.scene({
    id: 'a04', duration: 9.5, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      const unit = o => isPath(o) && (o.stroke === '#28695f' || o.fill === '#d3e8dc' || o.fill === '#cfe6d8');
      R('chain', [140, 143, 192, 157], { hide: true, filter: unit });
      R('cross', [186, 131, 196, 142], { hide: true, filter: o => isPath(o) && o.stroke === '#c8323f' });
      R('u0', [161, 175, 175, 189], { hide: true, filter: unit });
      R('u1', [182, 178, 191, 187], { hide: true, filter: unit });
      R('u2', [196, 179.5, 203, 186.5], { hide: true, filter: unit });
      R('u3', [216, 174, 231, 188], { hide: true, filter: unit });
      M.autoText({ badge: false });
      ['chain', 'cross', 'u0', 'u1', 'u2', 'u3'].forEach(n => M.show(n, T.swap, 0.12, 'fade'));

      const V1 = [183, 152, 300], V2 = [424, 318, 312];
      M.camera([{ t: 0, v: V1 }, { t: T.pan0, v: V1 }, { t: T.pan1, v: V2 }, { t: T.out0, v: V2 }, { t: T.out1, v: M.FULL }]);

      S = { root: M.el('g', {}) };
      S.chain = cloneRegion(M, 'chain'); S.cross = cloneRegion(M, 'cross');
      S.units = UNITS.map(u => cloneRegion(M, u.n));
      S.sparks = [0, 1, 2].map(() => M.el('path', { fill: 'none', stroke: '#894833', 'stroke-width': 0.9, 'stroke-linecap': 'round', opacity: 0 }));
      // 부딪힐 때 막에 생기는 짧은 금(충격)
      S.hit = M.el('path', { d: 'M193 145 l-3 -3 M193 155 l-3 3 M194 150 h-4', fill: 'none', stroke: '#a35746', 'stroke-width': 0.9, 'stroke-linecap': 'round', opacity: 0 });

      // 그림 ②
      S.P = [poly(P1), poly(P2), poly(P3)];
      S.food = FOOD.map(() => M.el('circle', { r: 4, fill: '#e8c47b', stroke: '#966e2f', 'stroke-width': 1, opacity: 0 }, S.root));
      S.bile = poly(BILE); S.panc = poly(PANC);
      S.juice = [0, 1, 2].map(i => ({ t: T.gut + 0.55 + 0.5 * i, b: M.el('circle', { r: 1.7, fill: '#7aa86a', opacity: 0 }, S.root), p: M.el('circle', { r: 1.7, fill: '#d6b04a', opacity: 0 }, S.root) }));
    },

    frame(M, t) {
      const { prog, clamp, lerp, ease } = M;
      const keep = t < T.swap + 0.12 ? 1 : 0;

      // ① 큰 사슬: 다가가 부딪히고 튕겨 났다가 다시 부딪힘, 끝에는 카드 자리(0)
      const K = [[0, -12], [0.45, 5], [0.75, -9], [1.15, 5], [1.45, -4], [1.85, 0]];
      let dx = K[K.length - 1][1];
      for (let i = 1; i < K.length; i++) if (t < K[i][0]) {
        const a = K[i - 1], b = K[i], u = (t - a[0]) / (b[0] - a[0]);
        dx = lerp(a[1], b[1], b[1] > a[1] ? ease.in(u) : ease.out(u)); break;
      }
      S.chain.inner.setAttribute('transform', `translate(${dx.toFixed(2)} 0)`);
      S.chain.g.style.opacity = keep;
      const hitA = Math.max(1 - clamp(Math.abs(t - 0.45) / 0.18), 1 - clamp(Math.abs(t - 1.15) / 0.18));
      S.hit.style.opacity = (hitA * keep).toFixed(3);
      const cp = prog(t, 0.48, 0.35, ease.back);
      S.cross.inner.setAttribute('transform', `translate(191.2 136.5) scale(${Math.max(0.001, cp).toFixed(3)}) translate(-191.2 -136.5)`);
      S.cross.g.style.opacity = keep;

      // ① 작은 단위: 이어진 사슬이 끊어진 뒤(불꽃) 하나씩 구멍을 지나 들어감
      const brk = prog(t, 1.45, 0.3, ease.out);
      UNITS.forEach((u, i) => {
        const [m0, md] = MOVE[i];
        const mv = prog(t, m0, md, ease.io);
        const spread = 2.2 * (i - 1.5) * brk * (1 - mv);
        const x = lerp(u.x0, u.x1, mv) + spread;
        // 구멍(y 183) 높이로 맞춰 들어가고, 끝에는 카드 자리로
        const y = lerp(182.25, u.y1, mv);
        S.units[i].inner.setAttribute('transform', `translate(${(x - u.x1).toFixed(2)} ${(y - u.y1).toFixed(2)})`);
        S.units[i].g.style.opacity = keep;
      });
      S.sparks.forEach((sp, i) => {
        const a = (UNITS[i].x0 + UNITS[i + 1].x0) / 2 + 2.2 * (i - 1) * brk, y = 182.25;
        const u = prog(t, 1.45, 0.4);
        sp.setAttribute('d', `M${(a - 2).toFixed(2)} ${(y - 6 - 3 * u).toFixed(2)}l-2 -2.6M${a.toFixed(2)} ${(y - 6.5 - 3 * u).toFixed(2)}v-3M${(a + 2).toFixed(2)} ${(y - 6 - 3 * u).toFixed(2)}l2 -2.6`);
        sp.style.opacity = (u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0).toFixed(3);
      });

      // ② 소화관을 따라 내려가는 음식물 알갱이
      S.root.style.opacity = keep;
      const tau1 = S.P[0].len / V[0], tau2 = tau1 + S.P[1].len / V[1], tau3 = tau2 + S.P[2].len / V[2];
      FOOD.forEach((f, i) => {
        const el = S.food[i], tt = t - T.gut - f.t;
        if (tt < 0 || tt > tau3) { el.style.opacity = 0; return; }
        let q, r = 4, col = '#e8c47b', op = 1;
        if (tt < tau1) {
          q = S.P[0].at(V[0] * tt);
          const u = clamp((tt - 0.45 * tau1) / (0.55 * tau1));          // 위에서 잘게
          r = lerp(4, 3, u); op = clamp(tt / 0.15);
        } else if (tt < tau2) {
          const u = (tt - tau1) / (tau2 - tau1);
          q = S.P[1].at(V[1] * (tt - tau1));
          if (f.waste) { r = lerp(3, 2.6, u); col = mixC('#e8c47b', '#9a7650', clamp(u * 1.4)); }
          else { r = lerp(3, 2.2, u); col = mixC('#e8c47b', '#28695f', clamp(u * 1.6)); op = 1 - clamp((u - 0.45) / 0.3); }
        } else {
          if (!f.waste) { el.style.opacity = 0; return; }
          const u = (tt - tau2) / (tau3 - tau2);
          q = S.P[2].at(V[2] * (tt - tau2)); r = 2.6; col = '#9a7650'; op = 1 - clamp((u - 0.9) / 0.1);
        }
        el.setAttribute('cx', q[0].toFixed(2)); el.setAttribute('cy', q[1].toFixed(2)); el.setAttribute('r', r.toFixed(2));
        el.setAttribute('fill', col); el.setAttribute('stroke', f.waste && tt > tau1 ? '#6e5236' : (tt > tau1 ? '#28695f' : '#966e2f'));
        el.style.opacity = op.toFixed(3);
      });
      // 쓸개즙(초록)·이자액(노랑) 방울이 작은창자 앞쪽으로
      S.juice.forEach(j => {
        [[j.b, S.bile], [j.p, S.panc]].forEach(([el, P]) => {
          const u = clamp((t - j.t) / 0.75);
          if (u <= 0 || u >= 1) { el.style.opacity = 0; return; }
          const q = P.at(P.len * u);
          el.setAttribute('cx', q[0].toFixed(2)); el.setAttribute('cy', q[1].toFixed(2));
          el.style.opacity = (Math.min(1, u * 6, (1 - u) * 6)).toFixed(3);
        });
      });
    }
  });
})();
