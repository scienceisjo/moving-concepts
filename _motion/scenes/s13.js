/* 별과 우주 13쪽 · 우주는 무엇으로 탐사할까?
   여섯 장비가 왼쪽 줄(위→아래), 오른쪽 줄(위→아래) 순서로 제 움직임을 하며 들어온다.
   원본 그림을 베껴 움직이고, 제자리에 닿으면 원본으로 바꾼다. */
(function () {
  const TAU = Math.PI * 2, RAD = Math.PI / 180;
  const T = { sat: 0, probe: 1.05, shut: 2.1, pan0: 3.15, pan1: 3.7, tele: 3.7, rover: 4.7, stn: 5.75,
    out0: 6.8, out1: 7.5, concl: 7.65, band: 8.15, nudge: 8.25,
    swSat: 1.3, swProbe: 2.05, swShut: 3.1, swTele: 4.9, swStn: 6.75, swRover: 9.05 };
  const SAT = { c: [64.6, 231.65], R: 60, a0: -26 };             // 인공위성: 반지름 R 인 길을 따라 돈다
  const WHEELS = [[409.8, 368.1], [423.1, 375.9], [436.4, 372.8], [448.1, 370.5]], WR = 4.65;   // 탐사차 바퀴
  const VOY = { t: 1.75, dur: 0.35 };
  let S = null;

  function clone(M, list, parent) {
    const g = M.el('g', {}, parent);
    list.forEach(o => { const c = o.el.cloneNode(true); c.removeAttribute('clip-path'); c.removeAttribute('style'); g.appendChild(c); });
    return g;
  }
  const pose = (g, c, p, s, rot) => g.setAttribute('transform',
    `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)}) rotate(${(rot || 0).toFixed(2)}) scale(${Math.max(s, 0.0001).toFixed(4)}) translate(${-c[0]} ${-c[1]})`);

  Motion.scene({
    id: 's13', duration: 10, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      const icon = o => isPath(o) && o.fill !== '#f8c59e' && !['#e6e1d8', '#e5e9ec', '#ded7cc', '#8e4c48', '#be9b8a'].includes(o.stroke);
      // ── 그림 구역
      R('sat', [33, 204, 97, 250], { hide: true, filter: icon });
      R('tele', [390, 209, 452, 261], { hide: true, filter: icon });
      R('probe', [41, 330, 92, 387], { hide: true, filter: icon });
      R('rover', [403, 328, 466, 383], { hide: true, filter: icon });
      R('shut', [40, 455, 90, 510], { hide: true, filter: icon });
      R('stn', [403, 459, 452, 508], { hide: true, filter: icon });
      R('vdiv', [370, 160, 374, 512], { big: true, filter: o => o.stroke === '#8e4c48' });
      R('h1', [26, 279, 718, 283], { big: true, filter: o => o.stroke === '#ded7cc' });
      R('h2', [26, 405, 718, 409], { big: true, filter: o => o.stroke === '#ded7cc' });
      M.autoText();
      M.keep('vdiv', 'h1', 'h2');

      // ── 나타나는 때
      const on = (n, t) => show(n, t - 0.02, 0.01, 'fade');
      on('sat', T.swSat); on('probe', T.swProbe); on('shut', T.swShut); on('tele', T.swTele); on('stn', T.swStn); on('rover', T.swRover);
      const cell = (t0, head, n, d1, d2) => { M.showText(head, t0, 0.25, 'write', n); M.showText(d1, t0 + 0.2, 0.3); if (d2) M.showText(d2, t0 + 0.45, 0.3); };
      cell(T.sat + 0.3, '인공위성', 0, '지구 주위를', '위치 확인');
      cell(T.probe + 0.25, '우주 탐사선', 0, '임무별');
      cell(T.shut + 0.25, '우주 왕복선', 0, '우주 운송', '과거 장비');
      cell(T.tele + 0.25, '우주 망원경', 0, '대기 영향', '허블');
      cell(T.rover + 0.25, '탐사차', 0, '천체 표면', '퍼서비어런스');
      cell(T.stn + 0.25, '우주 정거장', 0, '사람이', '과학 실험');
      // '보이저호…' 줄은 오른쪽 화면에서 끝 글자가 화면 왼쪽 끝에 걸리므로, 옮겨 갈 때 잠깐 지웠다가 전체 화면에서 다시 보인다(frame 에서 직접 다룬다)
      S = {};
      S.voy = M.line('보이저호'); S.voy.hide = true;
      M.showText('임무로 고르기', T.concl, 0.55);
      M.writeRest(T.out0 + 0.1, T.out1 + 0.25);

      M.camera([{ t: 0, v: [223, 336, 446] }, { t: T.pan0, v: [223, 336, 446] }, { t: T.pan1, v: [521, 336, 446] },
        { t: T.out0, v: [521, 336, 446] }, { t: T.out1, v: M.FULL }]);

      // ── 다시 그리는 요소
      const thin = { fill: 'none', stroke: '#9bb5c9', 'stroke-width': 0.9, 'stroke-linecap': 'round' };
      // 인공위성과 도는 길
      const pt = a => [SAT.c[0] + SAT.R * Math.sin(a * RAD), SAT.c[1] + SAT.R * (1 - Math.cos(a * RAD))];
      const p0 = pt(-46), p1 = pt(13);
      S.orbit = M.el('path', Object.assign({}, thin, { d: `M${p0[0].toFixed(2)} ${p0[1].toFixed(2)}A${SAT.R} ${SAT.R} 0 0 1 ${p1[0].toFixed(2)} ${p1[1].toFixed(2)}`, 'stroke-dasharray': '3 3.4' }));
      S.sat = clone(M, M.R.sat.list);
      // 탐사선과 지나온 자취
      S.streak = [-9, 2, 12].map(() => M.el('path', thin));
      S.probe = clone(M, M.R.probe.list);
      // 왕복선과 불꽃
      S.flame = M.el('path', { fill: '#f8c59e', stroke: '#a44c44', 'stroke-width': 0.9, 'stroke-linejoin': 'round' });
      S.shut = clone(M, M.R.shut.list);
      // 망원경과 반짝임
      S.tele = clone(M, M.R.tele.list);
      S.glint = M.el('path', { d: 'M0 -7L1.5 -1.5L7 0L1.5 1.5L0 7L-1.5 1.5L-7 0L-1.5 -1.5Z', fill: '#ffdf7b', stroke: '#ad7b23', 'stroke-width': 0.5, 'stroke-linejoin': 'round' });
      // 탐사차와 바퀴 점
      S.rover = clone(M, M.R.rover.list);
      S.dots = WHEELS.map(() => M.el('circle', { r: 0.95, fill: '#233c59' }));
      // 우주 정거장: 뼈대, 왼쪽 판, 오른쪽 판, 가운데 몸통 (원본이 그려진 순서대로)
      const L = M.R.stn.list, isTruss = o => o.w > 25, isL = o => !isTruss(o) && o.cx < 418, isR = o => !isTruss(o) && o.cx > 436;
      S.stn = M.el('g', {});
      S.truss = clone(M, L.filter(isTruss), S.stn);
      S.panL = clone(M, L.filter(isL), S.stn); S.panR = clone(M, L.filter(isR), S.stn);
      S.body = clone(M, L.filter(o => !isTruss(o) && !isL(o) && !isR(o)), S.stn);

      S.band = M.bandBehind('임무로 고르기', '#f8c59e');
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;

      // ── 인공위성: 둥근 길을 따라 돌아 들어온다
      const ua = prog(t, T.sat, 0.9, ease.back), a = SAT.a0 * (1 - ua) * RAD;
      pose(S.sat, SAT.c, [SAT.c[0] + SAT.R * Math.sin(a), SAT.c[1] + SAT.R * (1 - Math.cos(a))], 1, a / RAD);
      S.sat.style.opacity = t < T.swSat ? 1 : 0;
      S.orbit.style.opacity = 0.9 * prog(t, 0, 0.15) * (1 - prog(t, 0.9, 0.35));

      // ── 탐사선: 왼쪽에서 날아와 지나가듯 멈춘다
      const up = prog(t, T.probe, 0.85, ease.out), px = 65 - 104 * (1 - up), py = 358 - 15 * (1 - up) * (1 - up);
      pose(S.probe, [65, 358], [px, py], 1, -13 * (1 - up));
      S.probe.style.opacity = t >= T.probe && t < T.swProbe ? 1 : 0;
      S.streak.forEach((s, i) => {
        const y = py + [-9, 2, 12][i], x1 = px - 27 - 3 * i, len = (34 - 6 * i) * (1 - up);
        s.setAttribute('d', `M${(x1 - len).toFixed(2)} ${y.toFixed(2)}H${x1.toFixed(2)}`);
        s.style.opacity = t >= T.probe ? clamp((1 - up) * 2.2) : 0;
      });

      // ── 왕복선: 불꽃을 내며 떠올랐다가 제자리로 내려온다(왕복)
      const up1 = prog(t, T.shut + 0.12, 0.45, ease.out), dn = prog(t, T.shut + 0.57, 0.38, ease.io), dy = -30 * (up1 - dn);
      pose(S.shut, [65, 483], [65, 483 + dy], 1, 0);
      S.shut.style.opacity = t < T.swShut ? prog(t, T.shut, 0.12) : 0;
      const burn = clamp((t - T.shut - 0.08) / 0.08) * (1 - prog(t, T.shut + 0.42, 0.18));
      const fl = (10 + 3 * Math.sin(TAU * 7 * t)) * burn;
      S.flame.setAttribute('d', `M61.4 ${(506.5 + dy).toFixed(2)}L65 ${(507.5 + dy + fl).toFixed(2)}L68.6 ${(506.5 + dy).toFixed(2)}Z`);
      S.flame.style.opacity = clamp(burn * 3);

      // ── 망원경: 방향을 돌려 겨누고, 렌즈가 반짝인다
      const ut = prog(t, T.tele, 0.8, ease.back);
      pose(S.tele, [429, 236], [429, 236], 0.85 + 0.15 * prog(t, T.tele, 0.3, ease.out), -40 * (1 - ut));
      S.tele.style.opacity = t < T.swTele ? prog(t, T.tele, 0.15) : 0;
      const ug = prog(t, T.tele + 0.7, 0.42);
      S.glint.setAttribute('transform', `translate(444.5 212.5) rotate(${(45 * ug).toFixed(1)}) scale(${Math.sin(Math.PI * ug).toFixed(3)})`);
      S.glint.style.opacity = ug > 0 && ug < 1 ? 1 : 0;

      // ── 탐사차: 바퀴를 굴리며 들어온다. 결론 줄이 나올 때 한 번 더 움직인다
      const ur = prog(t, T.rover, 0.95, ease.out), un = prog(t, T.nudge, 0.75), nud = Math.sin(Math.PI * un);
      const dx = -172 * (1 - ur) + 9 * nud, rolling = clamp((1 - ur) * 6) + clamp(nud * 5);
      const bob = -0.7 * Math.abs(Math.sin(dx * 0.42)) * clamp(rolling);
      pose(S.rover, [0, 0], [dx, bob], 1, 0);
      S.rover.style.opacity = t >= T.rover && t < T.swRover ? 1 : 0;
      S.dots.forEach((d, i) => {
        const th = dx / WR + i * 1.3;
        d.setAttribute('cx', (WHEELS[i][0] + dx + 3.0 * Math.cos(th)).toFixed(2)); d.setAttribute('cy', (WHEELS[i][1] + bob + 3.0 * Math.sin(th)).toFixed(2));
        d.style.opacity = t >= T.rover ? clamp(rolling) : 0;
      });

      // ── 우주 정거장: 몸통이 나타나고 양쪽 판이 펼쳐진다
      const ub = prog(t, T.stn, 0.3, ease.out), sy = prog(t, T.stn + 0.22, 0.55, ease.back);
      pose(S.stn, [427.4, 484.35], [427.4, 484.35], 0.75 + 0.25 * ub, 9 * (1 - prog(t, T.stn, 0.95, ease.out)));
      S.stn.style.opacity = t < T.swStn ? prog(t, T.stn, 0.18) : 0;
      [S.panL, S.panR].forEach(g => {
        g.setAttribute('transform', `translate(0 484.35) scale(1 ${Math.max(sy, 0.001).toFixed(4)}) translate(0 -484.35)`);
        g.style.opacity = sy > 0.01 ? 1 : 0;
      });

      // ── '보이저호…' 줄
      const vo = Math.max(1 - prog(t, T.pan0 - 0.05, 0.3), prog(t, T.out0 + 0.2, 0.35));
      S.voy.glyphs.forEach(o => { o.el.style.opacity = 1; });                              // 글은 처음부터 보인다

      S.band.set(prog(t, T.band, 0.5, ease.io));
    }
  });
})();
