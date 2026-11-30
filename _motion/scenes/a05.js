/* 동물과 에너지 5쪽 · 소화효소의 작용
   아밀레이스가 녹말 사슬의 이음매에 꼭 맞게 들어가 엿당 단위로 끊고,
   같은 아밀레이스가 단백질 사슬에 닿으면 맞물리지 않아 그대로 둔다(특정 영양소에만 작용). */
(function () {
  const T = { pan0: 3.15, pan1: 4.05, out0: 6.9, out1: 7.7, swap: 7.95 };
  const SHIFT = [32.65, 0, -32.6];          // 처음에 녹말 사슬로 붙어 있을 때 세 묶음(엿당)의 x 이동
  const J1 = 164.4, J2 = 192.72, JY = 151.4; // 녹말 사슬의 두 이음매(끊기는 곳)
  const CUT = [1.12, 2.45];                  // 끊는 순간
  // 아밀레이스(꼭짓점 = 아래 쐐기 끝) 이동: [시각, x, y]
  const KEY = [[0, 66, 141], [0.85, J1, 141], [1.08, J1, JY], [1.38, J1, JY], [1.62, J1, 141], [2.12, J2, 141], [2.4, J2, JY],
    [2.7, J2, JY], [2.95, J2, 141], [3.45, 292, 141], [4.1, 292, 276.0], [4.6, 198.8, 276.0], [5.3, 198.8, 276.0],
    [5.75, 171.85, 276.0], [6.45, 171.85, 276.0], [7.0, 292, 276.0]];
  const SHAKE = [[4.65, 5.25], [5.8, 6.4]];   // 단백질에 닿았지만 맞물리지 않아 흔들리는 때
  // 아밀레이스 모양: 아래 쐐기(활성 부위)가 녹말 이음매의 홈에 꼭 맞는다
  const ENZ = 'M0 0L-3.1 -5H-9C-13.5 -5 -14.5 -10.5 -12 -13.5C-9.5 -16.4 -4.5 -15.3 0 -16.1C4.5 -16.9 9.5 -16.5 12 -13.5C14.5 -10.5 13.5 -5 9 -5H3.1Z';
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

  Motion.scene({
    id: 'a05', duration: 8.6, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      R('mA', [101, 144, 134, 161], { hide: true, filter: isPath });
      R('mB', [162, 144, 195, 161], { hide: true, filter: isPath });
      R('mC', [223, 144, 256, 161], { hide: true, filter: isPath });
      ['mA', 'mB', 'mC'].forEach(n => M.show(n, T.swap, 0.12, 'fade'));

      M.camera([{ t: 0, v: [178.5, 161.4, 188] }, { t: T.pan0, v: [178.5, 161.4, 188] }, { t: T.pan1, v: [178.6, 296, 190] },
        { t: T.out0, v: [178.6, 296, 190] }, { t: T.out1, v: M.FULL }]);

      S = { pairs: ['mA', 'mB', 'mC'].map(n => cloneRegion(M, n)) };
      S.spark = CUT.map(() => M.el('path', { fill: 'none', stroke: '#966e2f', 'stroke-width': 1.3, 'stroke-linecap': 'round' }));
      S.enz = M.el('g', {});
      M.el('path', { d: ENZ, fill: '#cfe6d8', stroke: '#28695f', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, S.enz);
      M.el('path', { d: 'M-6.5 -11.2Q0 -13.4 6.5 -11.2', fill: 'none', stroke: '#28695f', 'stroke-width': 0.8, 'stroke-linecap': 'round', opacity: 0.5 }, S.enz);
    },

    frame(M, t) {
      const { prog, clamp, lerp, ease } = M;
      const keep = t < T.swap + 0.12 ? 1 : 0;

      // 녹말 사슬이 이음매에서 끊어져 엿당 묶음이 떨어져 나간다
      const sep = [prog(t, CUT[0] + 0.12, 0.55, ease.back), 0, prog(t, CUT[1] + 0.12, 0.55, ease.back)];
      S.pairs.forEach((p, i) => {
        p.inner.setAttribute('transform', `translate(${(SHIFT[i] * (1 - sep[i])).toFixed(3)} 0)`);
        p.g.style.opacity = keep;
      });
      // 끊어지는 순간 이음매에서 짧은 빛살
      S.spark.forEach((sp, i) => {
        const u = prog(t, CUT[i], 0.32), x = i ? J2 : J1, y = 152.4;
        if (u <= 0 || u >= 1) { sp.style.opacity = 0; return; }
        const r0 = 3 + 6 * u, r1 = r0 + 4;
        sp.setAttribute('d', [-150, -110, -70, -30].map(a => {
          const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180);
          return `M${(x + r0 * c).toFixed(2)} ${(y - 8 + r0 * s).toFixed(2)}L${(x + r1 * c).toFixed(2)} ${(y - 8 + r1 * s).toFixed(2)}`;
        }).join(''));
        sp.style.opacity = (1 - u).toFixed(3);
      });

      // 아밀레이스의 움직임
      let x = KEY[0][1], y = KEY[0][2];
      if (t >= KEY[KEY.length - 1][0]) { x = KEY[KEY.length - 1][1]; y = KEY[KEY.length - 1][2]; }
      else for (let i = 1; i < KEY.length; i++) if (t < KEY[i][0]) {
        const a = KEY[i - 1], b = KEY[i], u = ease.io((t - a[0]) / (b[0] - a[0]));
        x = lerp(a[1], b[1], u); y = lerp(a[2], b[2], u); break;
      }
      let rot = 0;
      SHAKE.forEach(([s0, s1]) => {
        if (t > s0 && t < s1) {
          const u = (t - s0) / (s1 - s0), e = Math.sin(Math.PI * u);
          x += 2.6 * e * Math.sin(2 * Math.PI * 3 * u);
          y -= 0.6 * e * Math.abs(Math.sin(2 * Math.PI * 3 * u));
          rot = 6 * e * Math.sin(2 * Math.PI * 3 * u);
        }
      });
      S.enz.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(0.93)`);
      S.enz.style.opacity = (prog(t, 0, 0.2) * (1 - prog(t, 6.75, 0.25))).toFixed(3);
    }
  });
})();
