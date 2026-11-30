/* 동물과 에너지 5쪽 · 소화효소의 특징
   ① 아밀레이스가 녹말 사슬의 이음매(넷째·다섯째 단위 사이, 이어서 둘째·셋째 사이)에 꼭 맞물려 끊으면
      두 단위씩 엿당이 되어 화살표를 따라 오른쪽 자리로 간다. 그다음 「녹말」 그림이 다시 나타나고 효소가 처음 자리에 붙는다.
   ② 같은 아밀레이스가 단백질 사슬에는 맞물리지 못해 두 번 튕겨 나간다(×). 좌표는 카드 pt. */
(function () {
  const C = [71.25, 86.625, 102, 117.375, 132.75, 148.125], Y = 196.5;      // 녹말 단위 가운데
  const J1 = (C[1] + C[2]) / 2, J2 = (C[3] + C[4]) / 2;                      // 끊는 이음매
  const SLOT = [226.5, 267, 307.5];                                          // 엿당 자리(두 단위 가운데)
  const PAIR_DX = [0, 1, 2].map(p => SLOT[p] - 7.6875 - C[2 * p]);
  const FLY = [[2.35, 0.75], [2.15, 0.75], [1.2, 0.7]];                      // 엿당이 옮겨 가는 때·걸리는 시간(앞쪽 쌍부터, 앞지르지 않게)
  const TIPB = [405.5625, 187.5];                                            // 오른쪽 효소 끝(카드)
  const T = { chainBack: 3.2, pan0: 3.95, pan1: 4.75, out0: 7.05, out1: 7.95, swap: 8.3 };
  let S = null;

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
  // 열쇠 시각들 [t, a, b, ...] 사이를 부드럽게 잇는다
  function keyed(K, t, ease) {
    if (t <= K[0][0]) return K[0].slice(1);
    for (let i = 1; i < K.length; i++) if (t < K[i][0]) {
      const a = K[i - 1], b = K[i], u = ease((t - a[0]) / (b[0] - a[0]));
      return a.slice(1).map((v, j) => v + (b[j + 1] - v) * u);
    }
    return K[K.length - 1].slice(1);
  }

  Motion.scene({
    id: 'a05', duration: 8.6, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      const enz = o => isPath(o) && (o.fill === '#cfe6d8' || o.stroke === '#28695f');
      const hexU = o => isPath(o) && (o.fill === '#e8c47b' || o.stroke === '#966e2f');
      R('enzA', [70, 168, 118, 200], { hide: true, filter: enz });
      C.forEach((c, k) => R('s' + k, [c - 7, 189, c + 7, 204], { hide: true, filter: hexU }));
      SLOT.forEach((x, p) => R('m' + p, [x - 16, 189, x + 16, 204], { hide: true, filter: hexU }));
      R('enzB', [380, 160, 432, 192], { hide: true, filter: enz });
      R('crossB', [508, 189, 524, 204], { hide: true, filter: o => isPath(o) && o.stroke === '#c8323f' });
      M.autoText({ badge: false });
      C.forEach((c, k) => M.show('s' + k, T.chainBack, 0.45, 'fade'));     // 「녹말」 그림이 다시 나타남
      ['enzA', 'm0', 'm1', 'm2', 'enzB', 'crossB'].forEach(n => M.show(n, T.swap, 0.12, 'fade'));

      const V1 = [184, 192, 300], V2 = [495, 192, 300];
      M.camera([{ t: 0, v: V1 }, { t: T.pan0, v: V1 }, { t: T.pan1, v: V2 }, { t: T.out0, v: V2 }, { t: T.out1, v: M.FULL }]);

      S = {};
      S.units = C.map((c, k) => cloneRegion(M, 's' + k));
      S.enzA = cloneRegion(M, 'enzA');
      S.enzB = cloneRegion(M, 'enzB');
      S.cross = cloneRegion(M, 'crossB');
      S.spark = [J1, J2].map(() => M.el('path', { fill: 'none', stroke: '#966e2f', 'stroke-width': 1, 'stroke-linecap': 'round', opacity: 0 }));
      S.bump = M.el('path', { d: `M${TIPB[0] - 6} ${TIPB[1] + 0.5} l-3 -2 M${TIPB[0] + 6} ${TIPB[1] + 0.5} l3 -2`, fill: 'none', stroke: '#c8323f', 'stroke-width': 1, 'stroke-linecap': 'round', opacity: 0 });
    },

    frame(M, t) {
      const { prog, clamp, lerp, ease } = M;
      const keep = t < T.swap + 0.12 ? 1 : 0;

      // ① 아밀레이스: 들어와 J2 에 맞물림 → 끊음 → J1 로 옮겨 맞물림 → 끊음 → 들려 있다가 다시 나타난 녹말의 J1 에 붙음(카드 자리)
      const D = J2 - J1;
      const KA = [[0, D - 34, -34], [0.55, D, -14], [0.8, D, 0], [1.15, D, 0], [1.35, D, -14], [1.65, 0, -14], [1.85, 0, 0], [2.1, 0, 0], [2.3, 0, -14],
        [3.65, 0, -14], [3.85, 0, 0]];
      const [ax, ay] = keyed(KA, t, ease.io);
      const click = Math.sin(Math.PI * clamp((t - 0.8) / 0.2)) + Math.sin(Math.PI * clamp((t - 1.85) / 0.2));
      const kk = 1 + 0.07 * click;
      S.enzA.inner.setAttribute('transform', `translate(${ax.toFixed(2)} ${ay.toFixed(2)}) translate(${J1} 195.75) scale(${kk.toFixed(3)}) translate(${-J1} -195.75)`);
      S.enzA.g.style.opacity = (prog(t, 0, 0.2) * keep).toFixed(3);

      // 끊는 순간 이음매에서 짧은 빛살
      [[J2, 1.0], [J1, 2.0]].forEach(([x, t0], i) => {
        const u = prog(t, t0, 0.35), sp = S.spark[i];
        if (u <= 0 || u >= 1) { sp.style.opacity = 0; return; }
        const r0 = 3 + 5 * u, r1 = r0 + 3.5;
        sp.setAttribute('d', [200, 240, 300, 340].map(a => {
          const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180);
          return `M${(x + r0 * c).toFixed(2)} ${(Y + r0 * s).toFixed(2)}L${(x + r1 * c).toFixed(2)} ${(Y + r1 * s).toFixed(2)}`;
        }).join(''));
        sp.style.opacity = (1 - u).toFixed(3);
      });

      // 엿당(두 단위씩): 끊기면 살짝 벌어졌다가 화살표를 따라 미끄러져 엿당 자리에 앉음
      C.forEach((c, k) => {
        const p = k >> 1;
        const cut = p === 2 ? prog(t, 1.0, 0.15, ease.out) : prog(t, 2.0, 0.15, ease.out);
        const nudge = (p === 0 ? -2.5 : 2.5) * cut;
        const [f0, fd] = FLY[p], u = prog(t, f0, fd, ease.io);
        const dx = lerp(nudge, PAIR_DX[p], u), dy = -4 * Math.sin(Math.PI * u);
        S.units[k].inner.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
        S.units[k].g.style.opacity = keep;
      });

      // ② 같은 아밀레이스가 단백질 사슬에 다가가지만 맞물리지 못하고 두 번 튕겨 남
      const KB = [[4.55, -42, -36, 8], [5.15, 0, -12, 8], [5.35, 0, 1.2, 8], [5.65, 7, -15, -6], [5.85, 2, -12, 10], [6.02, 0, 1.2, 8],
        [6.3, -6, -13, 16], [6.8, 0, 0, 0]];
      const [bx, by, br] = keyed(KB, t, ease.io);
      S.enzB.inner.setAttribute('transform', `translate(${bx.toFixed(2)} ${by.toFixed(2)}) rotate(${br.toFixed(2)} ${TIPB[0]} ${TIPB[1]})`);
      S.enzB.g.style.opacity = (prog(t, 4.55, 0.25) * keep).toFixed(3);
      const hit = Math.max(1 - clamp(Math.abs(t - 5.37) / 0.16), 1 - clamp(Math.abs(t - 6.04) / 0.16));
      S.bump.style.opacity = (hit * keep).toFixed(3);
      const cp = prog(t, 5.4, 0.35, ease.back);
      S.cross.inner.setAttribute('transform', `translate(516 196.5) scale(${Math.max(0.001, cp).toFixed(3)}) translate(-516 -196.5)`);
      S.cross.g.style.opacity = keep;
    }
  });
})();
