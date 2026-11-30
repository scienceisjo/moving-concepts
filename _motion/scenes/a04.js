/* 동물과 에너지 4쪽 · 소화관과 작은창자의 흡수
   음식물 덩어리가 입 → 식도 → 위 → 작은창자로 내려가고(쓸개즙·이자액이 작은창자 앞쪽으로 들어옴),
   작은창자 벽을 확대하면 영양소가 융털의 모세혈관·암죽관으로 흡수된다. 끝에 남은 찌꺼기가 큰창자 → 항문으로. */
(function () {
  const T = { pan0: 4.35, pan1: 5.15, out0: 8.3, out1: 9.0, lead: 3.55, zl: 4.75, big0: 8.95, big1: 10.25 };
  // 카드에 그려진 음식물의 길(입 → 식도 → 위 → 작은창자). 좌표는 카드 pt
  const ROUTE = [[141.7, 133.0], [141.7, 165.8], [148.8, 180.7], [164.4, 191.3], [168.7, 200.6], [150.2, 210.5], [146.7, 223.2],
    [140.3, 232.4], [150.9, 238.8], [174.3, 239.5], [181.4, 242.4], [177.2, 245.9], [142.4, 249.4], [117.6, 250.2], [112.0, 253.0],
    [121.9, 256.5], [155.9, 256.5], [175.7, 258.7], [172.9, 262.9], [142.4, 267.2], [117.6, 267.9], [112.7, 271.4], [117.6, 274.3],
    [150.2, 274.3], [171.5, 275.7], [171.5, 279.2], [153.1, 283.5], [130.4, 284.2], [111.3, 281.3], [99.2, 276.4]];
  // 큰창자 → 항문
  const BIG = [[99.2, 276.4], [99.2, 235.3], [109.1, 228.2], [185.7, 228.2], [195.6, 238.8], [195.6, 277.1], [183.5, 294.1], [158.0, 295.5], [148.1, 306.1], [148.1, 318.5]];
  const BILE = [[123.3, 197.0], [126.1, 206.9], [144.6, 219.0]];      // 쓸개 → 작은창자 앞쪽
  const PANC = [[185.0, 214.7], [167.2, 216.8], [150.2, 221.8]];      // 이자 → 작은창자 앞쪽
  // 융털: 물에 녹는 영양소(초록 화살표) → 모세혈관, 지방 성분(갈색 화살표) → 암죽관
  const NW = [[566, 246.6], [503.9, 246.6], [458.5, 231.0], [460.6, 246], [463.2, 258], [465.6, 268.5]];
  const NF = [[568, 264.3], [507.4, 264.3], [446.5, 246.6], [447.4, 256], [447.8, 268.5]];
  let S = null;

  function poly(pts) {
    const L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return {
      L, len: L[L.length - 1],
      at(s) {
        s = Math.max(0, Math.min(L[L.length - 1], s));
        let i = 1; while (i < L.length - 1 && s > L[i]) i++;
        const u = (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1);
        return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u];
      }
    };
  }

  Motion.scene({
    id: 'a04', duration: 10.8, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      // 작은창자 위의 동그라미와 융털로 이어지는 선, 주름 → 융털 확대선: 음식물이 지나간 뒤 그어진다
      R('lead', [140, 255, 345, 310], { filter: o => isPath(o) && o.stroke === '#28695f' && o.sw < 2 });
      R('zl', [385, 170, 425, 268], { filter: o => isPath(o) && o.stroke === '#c1cccc' });
      M.show('lead', T.lead, 0.9, 'draw');
      M.show('zl', T.zl, 0.45, 'draw');

      M.camera([{ t: 0, v: [175.5, 242.08, 319] }, { t: T.pan0, v: [175.5, 242.08, 319] }, { t: T.pan1, v: [465, 241, 310] },
        { t: T.out0, v: [465, 241, 310] }, { t: T.out1, v: M.FULL }]);

      S = { route: poly(ROUTE), big: poly(BIG), bile: poly(BILE), panc: poly(PANC), nw: poly(NW), nf: poly(NF) };
      const s1 = S.route.L[3], s2 = S.route.L[6];
      S.key = [[0.15, 0], [0.55, S.route.L[1]], [1.0, s1], [1.9, s1], [2.4, s2], [4.35, S.route.len]];   // [시각, 길 위치]

      // 모세혈관 안을 도는 혈액(카드의 모세혈관 선을 따라)
      const cap = M.els.find(o => o.tag === 'path' && o.stroke === '#a35746' && !o.hasFill && Math.abs(o.x0 - 428.7) < 3 && Math.abs(o.y1 - 269.3) < 3 && o.h > 80);
      S.cap = [];
      if (cap) {
        const probe = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        M.card.appendChild(probe);
        const m = probe.getScreenCTM().inverse().multiply(cap.el.getScreenCTM());
        probe.remove();
        const len = cap.el.getTotalLength();
        for (let i = 0; i <= 160; i++) {
          const p = cap.el.getPointAtLength(len * i / 160);
          S.cap.push([m.a * p.x + m.c * p.y + m.e, m.b * p.x + m.d * p.y + m.f]);
        }
      }
      S.capP = S.cap.length ? poly(S.cap) : null;

      S.rbc = [...Array(7)].map(() => M.el('circle', { r: 1.9, fill: '#f6dcd3', stroke: '#a35746', 'stroke-width': 0.9 }));
      S.bileD = [0, 1, 2].map(() => M.el('circle', { r: 1.9, fill: '#b6cf9d', stroke: '#28695f', 'stroke-width': 0.8 }));
      S.pancD = [0, 1, 2].map(() => M.el('circle', { r: 1.9, fill: '#eed695', stroke: '#966e2f', 'stroke-width': 0.8 }));
      S.nwD = [...Array(6)].map(() => M.el('circle', { r: 2.3, fill: '#cfe6d8', stroke: '#28695f', 'stroke-width': 1 }));
      S.nfD = [...Array(6)].map(() => M.el('circle', { r: 2.3, fill: '#f3e3b0', stroke: '#966e2f', 'stroke-width': 1 }));
      S.tail = [0, 1, 2].map(k => M.el('circle', { r: 3 - k * 0.6, fill: '#eed695', opacity: 0 }));
      S.bolus = M.el('circle', { r: 4.2, fill: '#eed695', stroke: '#966e2f', 'stroke-width': 1.1 });
    },

    frame(M, t) {
      const { prog, clamp, lerp, ease } = M;
      const TAU = Math.PI * 2;
      const key = S.key;
      // 음식물 덩어리의 길 위치(구간마다 다른 빠르기)
      const sAt = tt => {
        if (tt <= key[0][0]) return 0;
        for (let i = 1; i < key.length; i++) if (tt <= key[i][0]) {
          const u = (tt - key[i - 1][0]) / (key[i][0] - key[i - 1][0]);
          return lerp(key[i - 1][1], key[i][1], i === key.length - 1 ? u : ease.io(u));
        }
        return key[key.length - 1][1];
      };
      // 위에서 뒤섞이는 동안의 흔들림
      const churn = tt => {
        const u = clamp((tt - 1.0) / 0.9), e = Math.sin(Math.PI * u);
        return [3.6 * e * Math.sin(TAU * 2.2 * (tt - 1.0)), 3.0 * e * Math.sin(TAU * 1.6 * (tt - 1.0) + 1.2)];
      };
      const posAt = tt => {
        const p = S.route.at(sAt(tt)), c = churn(tt);
        return [p[0] + c[0], p[1] + c[1]];
      };

      // 큰창자로 넘어가는 찌꺼기
      const ub = prog(t, T.big0, T.big1 - T.big0, ease.io);
      let bp, r;
      const dig = prog(t, 2.6, 1.6);                         // 작은창자에서 소화·흡수되며 작아짐
      if (t < T.big0) { bp = posAt(t); }
      else bp = S.big.at(ub * S.big.len);
      const inBig = prog(t, T.big0 - 0.5, 0.4);            // 큰창자로 넘어갈 때는 찌꺼기 색을 진하게
      r = lerp(lerp(4.2, 2.8, dig), 3.3, inBig);
      S.bolus.setAttribute('cx', bp[0].toFixed(2)); S.bolus.setAttribute('cy', bp[1].toFixed(2));
      S.bolus.setAttribute('r', r.toFixed(2));
      S.bolus.setAttribute('fill', mixC(mixC('#eed695', '#c9a874', dig), '#a8834f', inBig));
      S.bolus.setAttribute('stroke', mixC(dig > 0.5 ? '#7d5a33' : '#966e2f', '#5e4426', inBig));
      S.bolus.style.opacity = (t < 0.15 ? prog(t, 0, 0.15) : 1) * (1 - prog(t, T.big1 - 0.05, 0.3));
      // 꼬리(조금 전 자리)
      S.tail.forEach((d, k) => {
        const tt = t - 0.05 * (k + 1);
        const moving = (t > 0.2 && t < 1.0) || (t > 1.9 && t < 4.35) || (t > T.big0 && t < T.big1);
        const p = t < T.big0 ? posAt(tt) : S.big.at(prog(tt, T.big0, T.big1 - T.big0, ease.io) * S.big.len);
        d.setAttribute('cx', p[0].toFixed(2)); d.setAttribute('cy', p[1].toFixed(2));
        d.setAttribute('fill', t > T.big0 ? '#a8834f' : (dig > 0.5 ? '#c9a874' : '#eed695'));
        d.style.opacity = moving ? (0.55 - 0.15 * k) * S.bolus.style.opacity : 0;
      });

      // 쓸개즙·이자액이 작은창자 앞쪽으로
      const drops = (list, P, t0) => list.forEach((d, k) => {
        const u = prog(t, t0 + k * 0.13, 0.4);
        const p = P.at(u * P.len);
        d.setAttribute('cx', p[0].toFixed(2)); d.setAttribute('cy', p[1].toFixed(2));
        d.style.opacity = u > 0 && u < 1 ? clamp(u * 6) * clamp((1 - u) * 5) : 0;
      });
      drops(S.bileD, S.bile, 2.0); drops(S.pancD, S.panc, 2.08);

      // 융털: 영양소가 화살표를 따라 들어와 모세혈관·암죽관을 타고 내려간다
      const absorb = (list, P, t0, v) => list.forEach((d, k) => {
        const s = (t - (t0 + k * 0.34)) * v;
        if (s <= 0 || s >= P.len) { d.style.opacity = 0; return; }
        const p = P.at(s);
        d.setAttribute('cx', p[0].toFixed(2)); d.setAttribute('cy', p[1].toFixed(2));
        d.style.opacity = (clamp(s / 10) * clamp((P.len - s) / 9)).toFixed(3);
      });
      absorb(S.nwD, S.nw, 4.95, 92); absorb(S.nfD, S.nf, 5.12, 92);

      // 모세혈관 속 혈액 흐름(왼쪽 가지로 올라가 오른쪽 가지로 내려감)
      if (S.capP) {
        const env = prog(t, 4.6, 0.4) * (1 - prog(t, 8.6, 0.4));
        const L = S.capP.len;
        S.rbc.forEach((d, k) => {
          const s = ((t * 55 + k * L / 7) % L + L) % L, p = S.capP.at(s);
          d.setAttribute('cx', p[0].toFixed(2)); d.setAttribute('cy', p[1].toFixed(2));
          d.style.opacity = (env * clamp(s / 8) * clamp((L - s) / 8)).toFixed(3);
        });
      }
    }
  });

  function mixC(a, b, u) {
    const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), A = h(a), B = h(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join('');
  }
})();
