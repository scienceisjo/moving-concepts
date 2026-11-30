/* 동물과 에너지 2쪽 · 여섯 가지 영양소
   음식 그림이 자기 영양소 칸으로 하나씩 들어가고, 에너지원인 탄수화물·단백질·지방 칸에만 불꽃이 켜진다.
   바이타민·무기염류·물 칸에는 불꽃이 켜지지 않고 「에너지원 ×」 표시가 한 번 강조된다. 좌표는 카드 pt. */
(function () {
  const ROW = [151.5, 199.5, 247.5, 295.5, 343.5, 391.5];          // 칸 가운데 y
  const DROP = [0.15, 0.55, 0.95, 3.85, 4.25, 4.65];                // 음식 그림이 들어오는 때
  const FIRE = [1.55, 1.85, 2.15];                                  // 불꽃이 켜지는 때
  const FL_BASE = [161, 209, 257];                                  // 불꽃 밑동(크기 바꿀 기준점)
  const T = { okPulse: 2.6, pan0: 3.0, pan1: 3.8, noPulse: 5.15, out0: 5.7, out1: 6.7, swap: 7.45 };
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
  const about = (cx, cy, sx, sy) => `translate(${cx} ${cy}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${-cx} ${-cy})`;

  Motion.scene({
    id: 'a02', duration: 7.8, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      const FOOD = ['rice', 'egg', 'nut', 'apple', 'fish', 'drop'];
      FOOD.forEach((n, i) => R(n, [198, ROW[i] - 22, 242, ROW[i] + 22], { hide: true, filter: isPath }));
      [0, 1, 2].forEach(i => R('fl' + i, [160, ROW[i] - 16, 188, ROW[i] + 16], { hide: true, filter: o => isPath(o) && (o.stroke === '#c0632b' || o.fill === '#f6c27a') }));
      R('okMark', [50, 200, 76, 226], { hide: true, filter: o => isPath(o) && o.stroke === '#894833' });
      R('noMark', [50, 345, 76, 370], { hide: true, filter: o => isPath(o) && o.stroke === '#65777a' });
      M.autoText({ badge: false });
      FOOD.concat(['fl0', 'fl1', 'fl2', 'okMark', 'noMark']).forEach(n => M.show(n, T.swap, 0.12, 'fade'));

      const V1 = [190, 198, 330], V2 = [190, 342, 330];
      M.camera([{ t: 0, v: V1 }, { t: T.pan0, v: V1 }, { t: T.pan1, v: V2 }, { t: T.out0, v: V2 }, { t: T.out1, v: M.FULL }]);

      S = {};
      const defs = M.el('defs', {});
      const fl = M.el('filter', { id: 'a02blur', x: '-80%', y: '-80%', width: '260%', height: '260%' }, defs);
      M.el('feGaussianBlur', { stdDeviation: 4 }, fl);
      S.halo = [0, 1, 2].map(i => M.el('circle', { cx: 174.3, cy: ROW[i] + 1, r: 13, fill: '#f6c27a', filter: 'url(#a02blur)', opacity: 0 }));
      S.food = FOOD.map(n => cloneRegion(M, n));
      S.fl = [0, 1, 2].map(i => cloneRegion(M, 'fl' + i));
      S.ok = cloneRegion(M, 'okMark');
      S.no = cloneRegion(M, 'noMark');
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const keep = t < T.swap + 0.12 ? 1 : 0;

      // 음식 그림: 위에서 내려와 자기 칸에 자리 잡음
      S.food.forEach((c, i) => {
        const u = prog(t, DROP[i], 0.55, ease.back);
        c.inner.setAttribute('transform', `translate(0 ${(-34 * (1 - u)).toFixed(2)})`);
        c.g.style.opacity = (prog(t, DROP[i], 0.2) * keep).toFixed(3);
      });

      // 불꽃: 에너지원 세 칸에만 켜지고 끝까지 살랑거린다(끝에서 잦아들어 원본과 같아짐)
      const calm = 1 - prog(t, T.swap - 0.7, 0.6, ease.io);
      S.fl.forEach((c, i) => {
        const on = prog(t, FIRE[i], 0.45, ease.back);
        const f = calm * prog(t, FIRE[i] + 0.3, 0.3);
        const sy = on * (1 + f * (0.09 * Math.sin(2 * Math.PI * (2.3 * t + 0.31 * i)) + 0.04 * Math.sin(2 * Math.PI * (5.1 * t + 0.7 * i))));
        const sx = on * (1 - f * 0.05 * Math.sin(2 * Math.PI * (2.3 * t + 0.31 * i)));
        c.inner.setAttribute('transform', about(174.3, FL_BASE[i], Math.max(0.001, sx), Math.max(0.001, sy)));
        c.g.style.opacity = (clamp(on * 3) * keep).toFixed(3);
        S.halo[i].style.opacity = (0.55 * prog(t, FIRE[i] + 0.1, 0.4) * calm * (0.75 + 0.25 * Math.sin(2 * Math.PI * (1.7 * t + 0.4 * i)))).toFixed(3);
      });

      // 묶음 표시: 불꽃이 다 켜지면 ○, 아래 세 칸이 다 들어오면 × 를 한 번 강조
      const pulse = (c, t0, cx, cy) => {
        const k = 1 + 0.4 * Math.sin(Math.PI * clamp((t - t0) / 0.45));
        c.inner.setAttribute('transform', about(cx, cy, k, k));
        c.g.style.opacity = keep;
      };
      pulse(S.ok, T.okPulse, 63, 213);
      pulse(S.no, T.noPulse, 63, 357);
    }
  });
})();
