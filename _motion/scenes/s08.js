/* 별과 우주 8쪽 · 우리은하 안에서 바라본 은하수
   위에서 본 은하가 천천히 돌다 멈춤 → 기울어져 옆모습이 됨 → 태양계에서 중심 쪽·바깥쪽으로 시선이 뻗음 */
(function () {
  const GC = [177, 280], SUN = [218.9, 294.2];      // 위에서 본 그림: 은하 중심, 태양계
  const SC = [551, 244], K = 278 / 158;             // 옆에서 본 그림: 은하 중심, 위 그림보다 큰 비율
  const PHI = Math.atan2(SUN[1] - GC[1], SUN[0] - GC[0]) * 180 / Math.PI;   // 태양계가 중심의 오른쪽에 오도록 돌릴 각
  const BS = [241.6, 477];                          // 아래 그림의 태양계
  const RED = [[54.9, 450.7], [54.9, 503.3]], BLUE = [[302.1, 474.5], [302.1, 479.5]];   // 시선 경계선의 끝
  const T = { spin1: 1.9, tilt0: 3.7, tilt1: 5.05, pan0: 6.35, pan1: 7.2, fanR: 7.6, fanB: 8.6, out0: 9.6, out1: 10.4, sum: 11.1, win: 11.75, off: 12.35 };
  let S = null;

  const kf = (t, keys) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i], b = keys[i + 1];
      if (t < b[0]) return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]);
    }
    return keys[keys.length - 1][1];
  };

  Motion.scene({
    id: 's08', duration: 14, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path', isUse = o => o.tag === 'use';
      const col = (o, ...cs) => cs.includes(o.stroke) || cs.includes(o.fill);

      // ── 위에서 본 은하: 통째로 숨기고 복사본을 돌린다
      R('gal0', [97, 200, 257, 360], { hide: true, filter: o => isPath(o) && !(o.stroke === '#a44c44' && o.w > 12) && o.stroke !== '#8e4c48' });
      R('cArrow', [176, 278, 214, 294], { filter: o => isPath(o) && o.stroke === '#8e4c48' });
      R('ldArm', [76, 274, 111, 284], { filter: o => isPath(o) && o.stroke === '#325579' });
      R('ldBar', [189, 227, 283, 283], { filter: o => isPath(o) && o.stroke === '#a44c44' && o.w > 60 });
      R('ldSun', [222, 295, 281, 313], { filter: o => isPath(o) && o.stroke === '#a44c44' });
      R('dia1', [336, 200, 342, 360], { filter: isPath });
      R('tSunTop', [277, 305, 321, 327], { filter: isUse }); R('tDia1', [343, 241, 363, 319], { filter: isUse });
      // ── 옆에서 본 은하
      R('side0', [410, 222, 692, 266], { big: true, filter: o => isPath(o) && col(o, '#8d88b8', '#dcd9ed', '#a69bbf', '#f1d99e', '#b57b29', '#ffd86c') });
      R('sideLd', [632, 232, 656, 242], { filter: o => isPath(o) && o.stroke === '#a44c44' });
      R('sideV', [549, 243, 631, 279], { filter: o => isPath(o) && o.stroke === '#6a767c' });
      R('side85', [549, 275, 631, 281], { filter: o => isPath(o) && o.stroke === '#8e4c48' });
      R('dia2', [410, 327, 692, 333], { big: true, filter: o => isPath(o) && o.stroke === '#6a767c' });
      R('tSunSide', [654, 215, 694, 235], { filter: isUse }); R('t85', [555, 284, 625, 305], { filter: isUse });
      R('hdiv', [26, 393, 718, 395], { big: true, filter: o => o.stroke === '#8e4c48' });
      // ── 은하수가 보이는 폭
      R('bot0', [35, 461, 301, 493], { big: true, filter: o => isPath(o) && col(o, '#8d88b8', '#dcd9ed', '#a69bbf', '#f1d99e') });
      R('fanR1', [53, 449, 243, 478], { filter: o => isPath(o) && o.stroke === '#a44c44' });
      R('fanR2', [53, 476, 243, 505], { filter: o => isPath(o) && o.stroke === '#a44c44' });
      R('fanB1', [240, 473, 304, 477.5], { filter: o => isPath(o) && o.stroke === '#325579' });
      R('fanB2', [240, 476.5, 304, 481], { filter: o => isPath(o) && o.stroke === '#325579' });
      R('botSun', [233, 469, 250, 485], { filter: o => isPath(o) && col(o, '#b57b29', '#ffd86c') });
      R('botLd', [239, 483, 243, 510], { filter: o => isPath(o) && o.stroke === '#6a767c' });
      R('tSunBot', [220, 508, 262, 529], { filter: isUse });
      M.autoText();

      // ── 나타나는 때
      M.showText('위에서 본', 0.15, 0.45);
      show('tSunTop', 2.0, 0.2); show('ldSun', 2.05, 0.3, 'draw');
      M.showText('막대', 2.3, 0.2); show('ldBar', 2.35, 0.3, 'draw');
      M.showText('나선팔', 2.55, 0.25); show('ldArm', 2.6, 0.25, 'draw');
      show('cArrow', 2.85, 0.4, 'draw'); M.showText('중심에서 약', 2.95, 0.55);
      show('dia1', 3.1, 0.5, 'draw'); show('tDia1', 3.3, 0.3, 'fade');
      show('gal0', T.spin1 + 0.02, 0.03, 'fade');           // 다 돌면 원본으로 바꿔 화살표·이름표가 위에 보이게 한다
      show('side0', T.tilt0 + 0.74 * (T.tilt1 - T.tilt0), 0.26 * (T.tilt1 - T.tilt0), 'fade');
      M.showText('볼록한', T.tilt1 - 0.25, 0.5);
      show('tSunSide', 5.3, 0.2); show('sideLd', 5.3, 0.25, 'draw');
      show('sideV', 5.5, 0.25, 'fade'); show('side85', 5.6, 0.4, 'draw'); show('t85', 5.75, 0.35);
      show('dia2', 5.9, 0.5, 'draw'); M.showText('10만 광년', 6.0, 0.45);
      show('hdiv', T.pan0 + 0.1, 0.7, 'draw');
      M.showText('은하수가 보이는 폭', T.pan1 - 0.25, 0.45);
      show('tSunBot', T.pan1 + 0.05, 0.2); show('botLd', T.pan1 + 0.05, 0.25, 'draw');
      show('fanR1', T.fanR, 1.45, 'draw'); show('fanR2', T.fanR, 1.45, 'draw'); M.showText('중심 쪽', T.fanR + 0.3, 0.25);
      show('fanB1', T.fanB, 0.95, 'draw'); show('fanB2', T.fanB, 0.95, 'draw'); M.showText('바깥쪽', T.fanB + 0.2, 0.25);
      M.showText('북반구 기준', T.fanB + 0.55, 0.45);
      M.showText('여름:', T.sum, 0.55); M.showText('겨울:', T.win, 0.55);
      M.writeRest(T.out0 + 0.35, T.sum + 0.2);

      const V1 = [195, 276, 346], V2 = [551, 276, 346], V3 = [172, 421.6, 304];
      M.camera([{ t: 0, v: V1 }, { t: T.tilt0, v: V1 }, { t: T.tilt1, v: V2 }, { t: T.pan0, v: V2 }, { t: T.pan1, v: V3 },
        { t: T.out0, v: V3 }, { t: T.out1, v: M.FULL }]);

      // ── 덧그리는 것
      S = {};
      S.gal = M.el('g', {});
      M.R.gal0.list.slice().sort((a, b) => a.i - b.i).forEach(o => { const c = o.el.cloneNode(true); c.removeAttribute('style'); S.gal.appendChild(c); });

      // 시선이 훑는 범위(부채꼴)와 그 안에 들어오는 별
      S.wR = M.el('polygon', { fill: '#a44c44' }); S.wB = M.el('polygon', { fill: '#325579' });
      const disk = M.R.bot0.list.find(o => o.fill === '#dcd9ed').el;
      const pt = M.card.createSVGPoint();
      const inDisk = (x, y) => { pt.x = x; pt.y = y; const q = pt.matrixTransform(M.card.getScreenCTM()).matrixTransform(disk.getScreenCTM().inverse()); return disk.isPointInFill(q); };
      const rnd = M.rng(808), stars = [];
      const far = (x, y, d) => stars.every(s => Math.hypot(s.x - x, s.y - y) > d);
      for (let i = 0; i < 4000 && stars.length < 30; i++) {       // 중심 쪽: 원반과 볼록한 중심부를 지나므로 별이 많다
        const x = 50 + rnd() * 184, y = 462 + rnd() * 30;
        if (Math.abs(y - BS[1]) > (BS[0] - x) * 26.3 / 186.7 - 0.8) continue;
        if (!inDisk(x, y) || !inDisk(x, y - 1) || !inDisk(x, y + 1) || !far(x, y, 5.2)) continue;
        stars.push({ x, y, side: 0, r: Math.hypot(x - BS[0], y - BS[1]) });
      }
      [[256, 477.2], [270, 476.7], [285, 477.1]].forEach(p => stars.push({ x: p[0], y: p[1], side: 1, r: p[0] - BS[0] }));   // 바깥쪽: 별이 적다
      stars.forEach(s => { s.el = M.el('circle', { cx: s.x.toFixed(2), cy: s.y.toFixed(2), r: 0.95, fill: '#ffd86c', stroke: '#b57b29', 'stroke-width': 0.35 }); });
      S.stars = stars;
    },

    frame(M, t) {
      const { prog, lerp, ease } = M;
      // ── 위에서 본 은하: 시계 반대 방향(나선팔이 끌려오는 쪽)으로 돌다 멈추고, 기울어지며 옆 그림 자리로 간다
      let tf;
      if (t < T.tilt0) tf = `rotate(${(46 * (1 - prog(t, 0, T.spin1, ease.out))).toFixed(3)} ${GC[0]} ${GC[1]})`;
      else {
        const u = prog(t, T.tilt0, T.tilt1 - T.tilt0, ease.io);
        const s = lerp(1, K, u), c = Math.cos(u * 84 * Math.PI / 180);
        tf = `translate(${lerp(GC[0], SC[0], u).toFixed(2)} ${lerp(GC[1], SC[1], u).toFixed(2)}) scale(${s.toFixed(4)} ${(s * c).toFixed(4)}) rotate(${(-PHI * prog(u, 0, 0.6)).toFixed(3)}) translate(${-GC[0]} ${-GC[1]})`;
      }
      S.gal.setAttribute('transform', tf);
      S.gal.style.opacity = t < T.tilt0 ? 1 - prog(t, T.spin1 + 0.05, 0.03) : 1 - prog(t, T.tilt0 + 0.74 * (T.tilt1 - T.tilt0), 0.26 * (T.tilt1 - T.tilt0));

      // ── 시선 부채꼴
      const uR = prog(t, T.fanR, 0.7, ease.io), uB = prog(t, T.fanB, 0.5, ease.io);
      const wedge = (el, tips, u) => el.setAttribute('points', [BS, ...tips.map(p => [lerp(BS[0], p[0], u), lerp(BS[1], p[1], u)])].map(p => p[0].toFixed(2) + ',' + p[1].toFixed(2)).join(' '));
      wedge(S.wR, RED, uR); wedge(S.wB, BLUE, uB);
      const aR = kf(t, [[T.fanR, 0], [T.fanR + 0.25, 0.2], [T.out0, 0.2], [T.out1, 0.1], [T.sum, 0.1], [T.sum + 0.25, 0.34], [T.sum + 0.7, 0.34], [T.off, 0.1], [T.off + 0.4, 0]]);
      const aB = kf(t, [[T.fanB, 0], [T.fanB + 0.25, 0.3], [T.out0, 0.3], [T.out1, 0.14], [T.win, 0.14], [T.win + 0.25, 0.5], [T.win + 0.7, 0.5], [T.off, 0.14], [T.off + 0.4, 0]]);
      S.wR.style.opacity = aR; S.wB.style.opacity = aB;
      const off = 1 - prog(t, T.off, 0.4);
      for (const s of S.stars) {
        const u = s.side ? uB : uR, L = s.side ? 60.5 : 188.5;
        s.el.style.opacity = M.clamp((u * L - s.r) / 6) * off;
      }
    }
  });
})();
