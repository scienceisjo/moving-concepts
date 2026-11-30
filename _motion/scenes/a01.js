/* 동물과 에너지 1쪽 · 표지
   포도당(소화계)과 산소(호흡계)가 순환계를 거쳐 근육세포로 모이고, 세포가 한 번 빛나며 오므라든 뒤
   이산화 탄소는 순환계를 거쳐 허파로, 요소는 콩팥으로 나간다. 좌표는 카드 pt(= 카드 px × 0.75). */
(function () {
  const T = { out0: 1.25, out1: 2.25, glow: 3.05, squeeze: 3.7, emit2: 3.55, swap: 5.95 };
  const V1 = 150, V2 = 230;              // 알갱이 빠르기(pt/초): 들어갈 때, 나갈 때
  // 알갱이 길(꺾은선). 화살표 위를 지나고, 순환계 상자 안에서는 심장을 거친다
  const PG = [[110, 190], [141, 186], [259.5, 186], [290, 205], [313, 225], [338, 200], [370.5, 173.2], [507, 173.2], [530, 176]];
  const PO = [[114, 306], [142.5, 298.5], [259.5, 298.5], [290, 270], [313, 238], [338, 207], [370.5, 182.2], [507, 182.2], [530, 184]];
  const PC = [[536, 193.5], [507, 193.5], [376.5, 193.5], [345, 214], [318, 242], [290, 290], [259.5, 322.5], [142.5, 322.5], [120, 314]];
  const PU = [[534, 202.5], [507, 202.5], [376.5, 202.5], [350, 226], [334, 262], [346, 300], [370.5, 318.8], [532.5, 318.8], [556, 316]];
  const EMIT_IN = [0.0, 0.32, 0.64], EMIT_OUT = [0, 0.3];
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
  // 원본 요소를 그대로 복제해 위층에 둔다(원본의 transform 을 카드 좌표로 풀어서)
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
  const about = (cx, cy, sx, sy) => `translate(${cx} ${cy}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${-cx} ${-cy})`;

  Motion.scene({
    id: 'a01', duration: 6.25, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      // 움직일 그림: 심장(순환계 상자는 빼고), 허파, 근육세포. 원본은 숨기고 복제본을 움직인 뒤 끝에서 되돌린다
      R('heart0', [280, 186, 346, 262], { hide: true, filter: o => isPath(o) && o.stroke !== '#c98e7d' && o.fill !== '#fbefe9' });
      R('lung0', [58, 270, 135, 340], { hide: true, filter: isPath });
      R('cell0', [505, 158, 640, 216], { hide: true, filter: isPath });
      ['heart0', 'lung0', 'cell0'].forEach(n => M.show(n, T.swap, 0.12, 'fade'));
      M.autoText({ badge: false });

      M.camera([{ t: 0, v: [196, 252, 372] }, { t: T.out0, v: [196, 252, 372] }, { t: T.out1, v: M.FULL }]);

      S = { lung: cloneRegion(M, 'lung0'), heart: cloneRegion(M, 'heart0'), cell: cloneRegion(M, 'cell0') };
      const defs = M.el('defs', {});
      const fl = M.el('filter', { id: 'a01blur', x: '-30%', y: '-60%', width: '160%', height: '220%' }, defs);
      M.el('feGaussianBlur', { stdDeviation: 3.2 }, fl);
      S.glow = M.el('ellipse', { cx: 573.8, cy: 187.5, rx: 66, ry: 28.5, fill: 'none', stroke: '#f2c25a', 'stroke-width': 9, filter: 'url(#a01blur)', opacity: 0 });
      // 세포 앞으로 glow 가 덮지 않게 세포 복제본을 위로
      S.cell.g.parentNode.appendChild(S.cell.g);

      const hex = [...Array(6)].map((_, i) => { const a = i * Math.PI / 3; return (i ? 'L' : 'M') + (5.3 * Math.cos(a)).toFixed(2) + ' ' + (5.3 * Math.sin(a)).toFixed(2); }).join('') + 'Z';
      const mk = (P, n, emit, t0, v, draw) => ({ P: poly(P), v, list: [...Array(n)].map((_, i) => ({ te: t0 + emit[i], el: draw() })) });
      S.flows = [
        mk(PG, 3, EMIT_IN, 0.0, V1, () => M.el('path', { d: hex, fill: '#d3e8dc', stroke: '#28695f', 'stroke-width': 1.3, 'stroke-linejoin': 'round' })),
        mk(PO, 3, EMIT_IN, 0.16, V1, () => M.el('circle', { r: 4.7, fill: '#d6e8f1', stroke: '#386c88', 'stroke-width': 1.3 })),
        mk(PC, 2, EMIT_OUT, T.emit2, V2, () => M.el('circle', { r: 4.7, fill: '#f3d8d0', stroke: '#a35746', 'stroke-width': 1.3 })),
        mk(PU, 2, EMIT_OUT, T.emit2 + 0.18, V2, () => M.el('rect', { x: -4.2, y: -4.2, width: 8.4, height: 8.4, rx: 1.6, fill: '#f6eed8', stroke: '#966e2f', 'stroke-width': 1.3 }))
      ];
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const keep = t < T.swap + 0.12 ? 1 : 0;

      // 심장: 쿵-쿵 (끝으로 가며 잦아듦)
      const env = 1 - prog(t, 5.35, 0.5, ease.io);
      const ph = ((t + 0.25) % 0.8) / 0.8;
      const beat = Math.exp(-Math.pow((ph - 0.12) / 0.07, 2)) + 0.55 * Math.exp(-Math.pow((ph - 0.34) / 0.07, 2));
      const kh = 1 + 0.06 * beat * env;
      S.heart.inner.setAttribute('transform', about(313, 230, kh, kh));
      S.heart.g.style.opacity = keep;

      // 허파: 천천히 부풀었다 줄었다
      const br = 0.5 - 0.5 * Math.cos(2 * Math.PI * t / 2.0);
      const kl = 1 + 0.05 * br * env;
      S.lung.inner.setAttribute('transform', about(96, 305, kl, kl));
      S.lung.g.style.opacity = keep;

      // 근육세포: 빛난 뒤 한 번 오므라들었다 펴짐
      const g = prog(t, T.glow, 0.45, ease.out) * (1 - prog(t, T.glow + 1.0, 0.7, ease.io));
      S.glow.style.opacity = (0.85 * g).toFixed(3);
      const sq = Math.sin(Math.PI * clamp((t - T.squeeze) / 0.7));
      S.cell.inner.setAttribute('transform', about(573.8, 187.5, 1 - 0.07 * sq, 1 + 0.06 * sq));
      S.cell.g.style.opacity = keep;

      // 알갱이
      S.flows.forEach(F => F.list.forEach(p => {
        const s = F.v * (t - p.te), P = F.P;
        if (s < 0 || s > P.len) { p.el.style.opacity = 0; return; }
        const q = P.at(s);
        p.el.setAttribute('transform', `translate(${q[0].toFixed(2)} ${q[1].toFixed(2)})`);
        const inHub = s > P.L[2] + 6 && s < P.L[6] - 6 ? 0.8 : 1;
        p.el.style.opacity = (clamp(s / 10) * clamp((P.len - s) / 16) * inHub).toFixed(3);
      }));
    }
  });
})();
