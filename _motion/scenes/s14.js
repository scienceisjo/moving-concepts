/* 별과 우주 14쪽 · 탐사의 성과가 우리 생활로!
   누리호(발사체)는 불꽃을 내며 오르고, 다누리(달 궤도선)는 달 둘레를 한 바퀴 돌며 궤도를 그린다(달 뒤쪽 반은 달에 가려진다).
   아래 세 그림은 전체 화면에서 차례로 나오고, 위성에서는 신호 물결이 내려온다. */
(function () {
  const TAU = Math.PI * 2, RAD = Math.PI / 180;
  const T = { riseDur: 1.05, swR: 1.2, moon: 1.15, orb0: 1.55, orb1: 3.75, swD: 3.8, out0: 4.0, out1: 4.8,
    head2: 5.0, c: 5.4, e: 5.95, g: 6.5, band: 7.85, rip1: 8.1 };
  const ORB = { c: [453.5, 294], rx: 37.5, ry: 13, a0: -30.3 };      // 카드에 그려진 궤도 타원, 다누리가 놓인 각
  const MOON = { c: [454, 297], r: 24 };
  const PUFF = [0.12, 0.3, 0.48, 0.66];
  let S = null;

  function clone(M, list, parent) {
    const g = M.el('g', {}, parent);
    list.forEach(o => { const c = o.el.cloneNode(true); c.removeAttribute('clip-path'); c.removeAttribute('style'); g.appendChild(c); });
    return g;
  }
  const pose = (g, c, p, s, rot) => g.setAttribute('transform',
    `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)}) rotate(${(rot || 0).toFixed(2)}) scale(${Math.max(s, 0.0001).toFixed(4)}) translate(${-c[0]} ${-c[1]})`);
  const orb = a => [ORB.c[0] + ORB.rx * Math.cos(a * RAD), ORB.c[1] + ORB.ry * Math.sin(a * RAD)];
  function arcD(a0, a1) {            // 타원을 따라 a0 도에서 a1 도까지
    if (a1 <= a0) return '';
    let d = '';
    for (let a = a0; ; a += 4) { const p = orb(Math.min(a, a1)); d += (d ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2); if (a >= a1) break; }
    return d;
  }

  Motion.scene({
    id: 's14', duration: 9.8, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      const pic = o => isPath(o) && o.fill !== '#f8c59e' && !['#e6e1d8', '#e5e9ec', '#ded7cc', '#be9b8a'].includes(o.stroke);
      // ── 그림 구역
      R('flame', [450, 231, 460, 243], { hide: true, filter: o => isPath(o) && (o.fill === '#f8c59e' || o.stroke === '#a44c44') });
      R('rocket', [439, 187, 471, 244], { hide: true, filter: pic });
      R('orbit', [450, 290, 457, 298], { hide: true, filter: o => isPath(o) && o.stroke === '#325579' && o.w > 60 });
      R('moon', [428, 271, 480, 323], { filter: o => isPath(o) && (o.stroke === '#6a767c' || o.fill === '#e1e5e5') });
      R('danuri', [475, 278, 497, 294], { hide: true, filter: pic });
      R('vline', [393, 125, 397, 330], { filter: o => o.stroke === '#8e4c48' });
      R('hr', [26, 342, 718, 346], { big: true, filter: o => o.stroke === '#8e4c48' });
      R('bandUse', [26, 378, 256, 387], { filter: o => o.fill === '#f8c59e' });
      R('satC', [101, 408, 167, 455], { hide: true, filter: pic });
      R('earth', [346, 411, 398, 463], { hide: true, filter: pic });
      R('satG', [577, 408, 643, 455], { hide: true, filter: pic });
      M.autoText();

      // ── 나타나는 때
      const on = (n, t) => show(n, t - 0.02, 0.01, 'fade');
      on('rocket', T.swR); on('flame', T.swR);
      show('moon', T.moon, 0.3, 'fade');
      show('orbit', T.swD, 0.25, 'fade'); show('danuri', T.swD, 0.25, 'fade');
      on('satC', T.rip1 + 0.42); on('earth', T.rip1 + 0.42); on('satG', T.rip1 + 0.42);
      M.showText('우리나라의 예', 0.3, 0.35);
      M.showText('누리호', 0.95, 0.2); M.showText('위성을 싣는', 1.15, 0.35);
      M.showText('다누리', 1.75, 0.2); M.showText('달을 탐사하는', 1.95, 0.35);
      show('vline', 4.3, 0.4, 'draw'); show('hr', 4.7, 0.4, 'draw');
      M.showText('일상생활에', T.head2, 0.4);
      M.showText('통신', T.c + 0.25, 0.15); M.showText('멀리 떨어져도', T.c + 0.4, 0.35);
      M.showText('기상 예보', T.e + 0.25, 0.2); M.showText('구름', T.e + 0.4, 0.35);
      M.showText('위치 확인', T.g + 0.25, 0.3); M.showText('현재 위치', T.g + 0.45, 0.35);
      M.writeRest(T.out0 + 0.15, T.head2 + 0.3);
      show('bandUse', T.band, 0.5, 'fade');          // 결론: 이 줄의 띠가 마지막에 그어진다

      M.camera([{ t: 0, v: [548, 236, 292] }, { t: T.out0, v: [548, 236, 292] }, { t: T.out1, v: M.FULL }]);

      // ── 다시 그리는 요소
      S = {};
      const line = { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      // 누리호
      S.puff = PUFF.map(() => M.el('circle', { fill: '#e9eef0', stroke: '#9bb5c9', 'stroke-width': 0.5 }));
      S.fl = M.el('path', { fill: '#f8c59e', stroke: '#a44c44', 'stroke-width': 1, 'stroke-linejoin': 'miter' });
      S.rocket = clone(M, M.R.rocket.list);
      // 다누리: 뒤쪽 궤도·위성 → 달(가림) → 앞쪽 궤도·위성 순서로 쌓는다
      const orbLine = Object.assign({ stroke: '#325579', 'stroke-width': 1 }, line);
      S.dan = M.el('g', {});
      S.far1 = M.el('path', orbLine, S.dan); S.far2 = M.el('path', orbLine, S.dan);
      S.satFar = clone(M, M.R.danuri.list, S.dan);
      S.moonTop = clone(M, M.R.moon.list, S.dan);
      S.near = M.el('path', orbLine, S.dan);
      S.satNear = clone(M, M.R.danuri.list, S.dan);
      // 통신·GPS 위성과 신호 물결, 지구와 구름
      const rip = cx => [0, 1, 2].map(() => M.el('path', Object.assign({ stroke: '#325579', 'stroke-width': 1.3 }, line)));
      S.ripC = rip(); S.ripG = rip();
      S.satC = clone(M, M.R.satC.list); S.satG = clone(M, M.R.satG.list);
      S.earth = clone(M, M.R.earth.list);
      const cp = M.el('clipPath', { id: 's14earth' }); M.el('circle', { cx: 372, cy: 437, r: 22.6 }, cp);
      S.sky = M.el('g', { 'clip-path': 'url(#s14earth)' });
      S.cloud = [[-9, -9, 6, 2.6], [7, 9, 5, 2.2]].map(c => ({ c, el: M.el('ellipse', { rx: c[2], ry: c[3], fill: '#ffffff', stroke: '#7a9cbd', 'stroke-width': 0.5 }, S.sky) }));
      const sw = 'M0 0C2.2 -0.4 3.6 1.2 3 3.2C2.2 5.8 -1.6 6.2 -3.8 4.2M0 0C-2.2 0.4 -3.6 -1.2 -3 -3.2C-2.2 -5.8 1.6 -6.2 3.8 -4.2';
      S.ty = M.el('g', {}, S.sky);
      M.el('path', Object.assign({ d: sw, stroke: '#7a9cbd', 'stroke-width': 2.9 }, line), S.ty);
      M.el('path', Object.assign({ d: sw, stroke: '#ffffff', 'stroke-width': 1.9 }, line), S.ty);
    },

    frame(M, t) {
      const { prog, clamp, lerp, ease } = M;

      // ── 누리호: 불꽃을 내며 오른다
      const ur = prog(t, 0, T.riseDur, ease.io), yAt = u => 90 * (1 - u), dy = yAt(ur);
      const burn = 1 - prog(t, T.riseDur - 0.35, 0.35, ease.io);
      const tip = 232 + 10.1 * (1 + burn * (1.5 + 0.35 * Math.sin(TAU * 8 * t)));
      S.rocket.setAttribute('transform', `translate(0 ${dy.toFixed(2)})`);
      S.fl.setAttribute('d', `M451.4 232L455 ${tip.toFixed(2)}L458.6 232Z`); S.fl.setAttribute('transform', `translate(0 ${dy.toFixed(2)})`);
      S.rocket.style.opacity = S.fl.style.opacity = t < T.swR ? 1 : 0;
      S.puff.forEach((p, i) => {
        const age = (t - PUFF[i]) / 0.6;
        if (age <= 0 || age >= 1) { p.style.opacity = 0; return; }
        M.set(p, { cx: 455 + (i % 2 ? 3 : -3) * age, cy: (250 + yAt(ease.io(PUFF[i] / T.riseDur)) + 4 * age).toFixed(2), r: (1.6 + 4.2 * age).toFixed(2) });
        p.style.opacity = 0.85 * (1 - age);
      });

      // ── 다누리: 달 둘레를 한 바퀴(화면에서 시계 방향). 위쪽 반은 달 뒤쪽
      const uo = prog(t, T.orb0, T.orb1 - T.orb0), a = ORB.a0 + 360 * lerp(uo, ease.io(uo), 0.45);
      const far = a < 0 || a > 180, p = orb(a), s0 = Math.sin(ORB.a0 * RAD);
      const size = (1 + 0.1 * (Math.sin(a * RAD) - s0)) * prog(t, T.orb0 - 0.3, 0.3, ease.back);
      S.far1.setAttribute('d', arcD(ORB.a0, Math.min(a, 0)));
      S.near.setAttribute('d', arcD(0, clamp(a, 0, 180)));
      S.far2.setAttribute('d', arcD(180, Math.min(a, 360 + ORB.a0)));
      [S.satFar, S.satNear].forEach((g, i) => { pose(g, orb(ORB.a0), p, size, 0); g.style.opacity = (i === 0) === far ? 1 : 0; });
      S.dan.style.opacity = t >= T.orb0 - 0.3 ? 1 - prog(t, T.swD, 0.25) : 0;

      // ── 통신·GPS 위성: 톡 나타나고 신호 물결이 아래로 퍼진다
      const env = t0 => prog(t, t0 + 0.3, 0.2) * (1 - prog(t, T.rip1, 0.4));
      [[S.satC, S.ripC, 134, T.c], [S.satG, S.ripG, 610, T.g]].forEach(([g, rips, cx, t0]) => {
        pose(g, [cx, 432], [cx, 432 + 1.2 * Math.sin(TAU * 0.9 * (t - t0)) * env(t0)], prog(t, t0, 0.4, ease.back), 0);
        g.style.opacity = t >= t0 && t < T.rip1 + 0.42 ? 1 : 0;
        rips.forEach((r, i) => {
          const ph = (((t - t0 - 0.3) * 1.5 - i / 3) % 1 + 1) % 1, rad = 5 + 17 * ph, q = 48 * RAD;
          r.setAttribute('d', `M${(cx - rad * Math.sin(q)).toFixed(2)} ${(450 + rad * Math.cos(q)).toFixed(2)}A${rad.toFixed(2)} ${rad.toFixed(2)} 0 0 0 ${(cx + rad * Math.sin(q)).toFixed(2)} ${(450 + rad * Math.cos(q)).toFixed(2)}`);
          r.style.opacity = t - t0 - 0.3 > i / 4.5 ? env(t0) * Math.sin(Math.PI * ph) * 0.9 : 0;
        });
      });

      // ── 지구: 구름과 태풍(북반구라 시계 반대 방향으로 돈다)이 움직인다
      const ke = prog(t, T.e, 0.4, ease.back), ee = prog(t, T.e + 0.3, 0.3) * (1 - prog(t, T.rip1, 0.4)), te = t - T.e;
      pose(S.earth, [372, 437], [372, 437], ke, 0);
      S.earth.style.opacity = t >= T.e && t < T.rip1 + 0.42 ? 1 : 0;
      S.sky.style.opacity = ee;
      S.cloud.forEach((c, i) => { c.el.setAttribute('cx', (372 + c.c[0] + (3.2 + i) * te).toFixed(2)); c.el.setAttribute('cy', 437 + c.c[1]); });
      S.ty.setAttribute('transform', `translate(${(381 - 5.5 * te).toFixed(2)} ${(446 - 6.5 * te).toFixed(2)}) rotate(${(-150 * te).toFixed(1)})`);
    }
  });
})();
