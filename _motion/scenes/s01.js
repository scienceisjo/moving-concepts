/* 별과 우주 1쪽 · 표지 (우리은하가 천천히 돌고, 태양계 자리에서 선이 내려온다) */
(function () {
  const TAU = Math.PI * 2;
  const GC = [556, 251], SUN = [608.5, 268.8];           // 은하 중심, 태양계 자리(카드 그림)
  const TH0 = 52;                                         // 처음에 돌아가 있는 각(도). 나선팔 끝이 뒤따라오는 쪽(화면에서 시계 반대 방향)으로 돈다
  const T = { spin1: 2.7, cam0: 2.3, cam1: 3.0, ptr: 2.8, out0: 3.95, out1: 4.75, band: 5.9, calm: 5.3, swap: 6.9 };
  const STARS = [['st1', 425, 166.4], ['st2', 675, 168.1], ['st3', 684, 326.5], ['st4', 419, 320.5], ['st5', 457, 513.5]];
  let S = null;

  Motion.scene({
    id: 's01', duration: 7.6, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      // ── 은하 그림에서 도는 부분(원반은 그대로 둔다), 가리킴선, 별, 망원경
      R('gal0', [455, 150, 657, 352], { hide: true, filter: o => isPath(o) && o.fill !== '#eff0f8' && o.stroke !== '#eff0f8' && o.stroke !== '#8e4c48' });
      R('ptr0', [610, 272, 622, 375], { hide: true, filter: o => isPath(o) && o.stroke === '#8e4c48' });
      STARS.forEach(([n, x, y]) => R(n, [x - 11, y - 11, x + 11, y + 11], { hide: true, filter: isPath }));
      R('tel0', [494, 443, 567, 505], { hide: true, filter: isPath });
      R('ujuBand', [45, 278, 335, 308], { big: true, filter: o => isPath(o) && o.fill === '#f8c59e' });
      R('rule', [45, 326, 308, 330], { filter: o => isPath(o) && o.stroke === '#233c59' });
      M.autoText({ badge: false });

      // ── 나타나는 때
      M.keep('SCIENCE IS JO', '모눈 손글씨');
      M.showText('우리가 속한', 3.05, 0.45); M.showText('태양계도', 3.5, 0.4);
      // 2026-12-08 표지 머리 줄 문구를 줄여 「중2 과학」만 남았다(사용자 요청)
      M.showText('중2 과학', 4.3, 0.5); M.showText('별과', 4.45, 0.3); M.showText('우주', 4.7, 0.3, 'write', 0);
      show('ujuBand', 4.9, 0.01, 'fade'); show('rule', 5.05, 0.35, 'draw');
      M.showText('그림으로 연결하는', 5.1, 0.45);
      M.writeRest(5.25, 6.0);
      ['gal0', 'ptr0', 'tel0'].concat(STARS.map(s => s[0])).forEach(n => show(n, T.swap, 0.15, 'fade'));

      M.camera([{ t: 0, v: [556, 254, 300] }, { t: T.cam0, v: [556, 254, 300] }, { t: T.cam1, v: [556, 290, 360] },
        { t: T.out0, v: [556, 290, 360] }, { t: T.out1, v: M.FULL }]);

      // ── 다시 그리는 것(원본 요소를 베껴 와 움직인다)
      S = {};
      const copy = (name, parent) => M.R[name].list.map(o => { const c = o.el.cloneNode(true); c.style.opacity = ''; parent.appendChild(c); return { el: c, o }; });
      S.all = M.el('g', {});
      S.gal = M.el('g', {}, S.all);
      const rnd = M.rng(7);
      S.dots = copy('gal0', S.gal).filter(c => c.o.fill === '#325579' && c.o.w < 3).map(c => ({ el: c.el, ph: rnd() * TAU, w: 3.5 + rnd() * 4 }));
      S.ring = M.el('circle', { r: 6, fill: 'none', stroke: '#b57b29', 'stroke-width': 0.9 }, S.all);
      S.ptr = M.el('path', { d: 'M612.5 274.8L620 373', fill: 'none', stroke: '#8e4c48', 'stroke-width': 0.8, 'stroke-linecap': 'round' }, S.all);
      S.stars = STARS.map(([n, x, y], i) => { const g = M.el('g', {}, S.all); copy(n, g); return { g, x, y, ph: i * 1.9 + 0.4, w: 4.2 + (i % 3) * 1.3 }; });
      S.tel = M.el('g', {}, S.all); copy('tel0', S.tel);

      // '우주' 아래 주황 띠는 왼쪽에서 오른쪽으로 긋는다(틀이 띠로 알아보지 못하는 높이라 장면에서 직접 가린다)
      const be = M.R.ujuBand.list[0].el, bb = be.getBBox();
      const cp = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath');
      cp.setAttribute('id', 's01uju'); cp.setAttribute('clipPathUnits', 'userSpaceOnUse');
      S.wipe = M.el('rect', { x: bb.x - 1, y: bb.y - 2, width: 0, height: bb.height + 4 }, cp);
      M.card.querySelector('defs').appendChild(cp); be.setAttribute('clip-path', 'url(#s01uju)');
      S.wipeW = bb.width + 2;

      S.band = M.bandBehind('태양계도', '#f8c59e');
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const sw = 1 - prog(t, T.swap, 0.15), calm = 1 - prog(t, T.calm, 0.7, ease.io);
      S.all.style.opacity = sw;

      // ── 은하: 점점 느려지며 카드의 자리에서 멈춘다
      const th = TH0 * (1 - prog(t, 0, T.spin1, ease.out));
      S.gal.setAttribute('transform', `rotate(${th.toFixed(3)} ${GC[0]} ${GC[1]})`);
      for (const d of S.dots) d.el.style.opacity = 1 - 0.65 * calm * (0.5 + 0.5 * Math.sin(d.w * t + d.ph));

      // ── 태양계 자리: 고리가 퍼지고, 선이 아래로 내려온다
      const u = prog(t, T.ptr - 0.25, 0.75);
      S.ring.setAttribute('cx', SUN[0]); S.ring.setAttribute('cy', SUN[1]);
      S.ring.setAttribute('r', (5 + 11 * ease.out(u)).toFixed(2));
      S.ring.style.opacity = u > 0 && u < 1 ? 0.9 * (1 - u) : 0;
      M.dash(S.ptr, prog(t, T.ptr, 0.4, ease.io));

      // ── 별 반짝임, 망원경은 살짝 흔들리다 멈춘다
      for (const s of S.stars) {
        const v = Math.sin(s.w * t + s.ph), k = 1 + 0.2 * calm * v;
        s.g.setAttribute('transform', `translate(${s.x},${s.y}) scale(${k.toFixed(4)}) translate(${-s.x},${-s.y})`);
        s.g.style.opacity = 1 - 0.45 * calm * (0.5 - 0.5 * v);
      }
      const rock = 4 * calm * Math.sin(2.4 * t);
      S.tel.setAttribute('transform', `rotate(${rock.toFixed(3)} 531 475)`);

      S.wipe.setAttribute('width', (S.wipeW * prog(t, 4.9, 0.45, ease.io)).toFixed(2));
      S.band.set(prog(t, T.band, 0.5, ease.io));
    }
  });
})();
