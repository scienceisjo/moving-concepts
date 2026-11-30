/* 별과 우주 10쪽 · 산개 성단 vs 구상 성단
   별들이 모여든다. 산개 성단은 엉성하게 흩어진 채 자리 잡고, 구상 성단은 공 모양으로 빽빽하게 뭉친다 */
(function () {
  const GC = [548, 257];                              // 구상 성단의 중심
  const T = { openEnd: 2.3, pan0: 2.65, pan1: 3.35, glob0: 2.95, globEnd: 5.0, out0: 5.85, out1: 6.65, band: 8.2 };
  let S = null;

  /* 구역의 원본 요소를 별 하나씩(채움+테두리 한 쌍) 묶어 복사한다 */
  function copies(M, name, parent) {
    const items = []; let cur = null;
    M.R[name].list.slice().sort((a, b) => a.i - b.i).forEach(o => {
      if (!cur || Math.hypot(o.cx - cur.cx, o.cy - cur.cy) > 0.3) { cur = { cx: o.cx, cy: o.cy, g: M.el('g', {}, parent) }; items.push(cur); }
      const c = o.el.cloneNode(true); c.removeAttribute('style'); cur.g.appendChild(c);
    });
    return items;
  }

  Motion.scene({
    id: 's10', duration: 10, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      const col = (o, ...cs) => cs.includes(o.stroke) || cs.includes(o.fill);
      R('open0', [146, 221, 223, 290], { hide: true, filter: o => isPath(o) && col(o, '#325579', '#668dbb') });
      R('gdisk', [509, 218, 587, 296], { filter: o => isPath(o) && col(o, '#fcf2dc') });
      R('glob0', [509, 218, 587, 296], { hide: true, filter: o => isPath(o) && col(o, '#a96b4e', '#be8b64', '#a44c44', '#d59c6b') });
      R('hline', [26, 453, 718, 455], { big: true, filter: o => o.stroke === '#8e4c48' });
      // 아래 그림: 원반과 그 둘레 공간
      R('halo', [58, 464, 132, 538], { filter: o => isPath(o) && o.stroke === '#9283b2' });
      const gd = M.els.filter(o => isPath(o) && o.fill === '#ce9287' && o.cy > 460).sort((a, b) => Math.atan2(a.cy - 501, a.cx - 95) - Math.atan2(b.cy - 501, b.cx - 95));
      gd.forEach((o, i) => R('gd' + i, [o.cx - 1, o.cy - 1, o.cx + 1, o.cy + 1], { filter: p => isPath(p) && col(p, '#a44c44', '#ce9287') }));
      R('bgal', [60, 491, 130, 511], { filter: o => isPath(o) && col(o, '#8d88b8', '#dcd9ed', '#a69bbf', '#f1d99e') });
      R('odots', [110, 497, 121, 506], { filter: o => isPath(o) && col(o, '#325579') });
      M.autoText();

      // ── 나타나는 때
      M.showText('산개 성단', 0.15, 0.4, 'write', 1);
      M.showText('불규칙한', 1.85, 0.6);
      show('open0', T.openEnd + 0.1, 0.04, 'fade');
      M.showText('구상 성단', T.pan1 - 0.3, 0.4, 'write', 1);
      show('gdisk', T.globEnd - 0.9, 0.8, 'fade');
      M.showText('공 모양', T.globEnd - 0.1, 0.55);
      show('glob0', T.globEnd + 0.1, 0.04, 'fade');
      show('hline', T.out0 + 0.4, 0.6, 'draw');
      show('bgal', 6.9, 0.3, 'fade'); show('odots', 7.15, 0.2, 'fade');
      show('halo', 7.2, 0.9, 'draw');
      gd.forEach((o, i) => show('gd' + i, 7.4 + 0.05 * i, 0.12, 'fade'));
      M.writeRest(T.out0 + 0.3, T.band - 0.1);

      const V1 = [178, 256, 236], V2 = [530, 256, 236];
      M.camera([{ t: 0, v: V1 }, { t: T.pan0, v: V1 }, { t: T.pan1, v: V2 }, { t: T.out0, v: V2 }, { t: T.out1, v: M.FULL }]);

      // ── 모여드는 별(복사본). 끝자리는 카드 그림 그대로
      S = { gOpen: M.el('g', {}), gGlob: M.el('g', {}) };
      const rnd = M.rng(1010);
      S.open = copies(M, 'open0', S.gOpen);
      S.open.forEach(it => {                                // 저마다 바깥쪽에서 안으로 들어온다
        const a = Math.atan2(it.cy - 256, it.cx - 185) + (rnd() - 0.5) * 0.8, d = 50 + rnd() * 55;
        it.from = [Math.cos(a) * d, Math.sin(a) * d]; it.ta = 0.95 + 0.95 * rnd();
      });
      S.glob = copies(M, 'glob0', S.gGlob);
      S.glob.forEach(it => {
        it.rel = [it.cx - GC[0], it.cy - GC[1]];
        it.s0 = 2.5 + 1.7 * rnd(); it.a0 = -(0.9 + 1.0 * rnd()); it.ta = T.glob0 + 1.25 + 0.65 * rnd();
      });
      S.band = M.bandBehind('별들이 모여 있는', '#f8c59e');
    },

    frame(M, t) {
      const { prog, clamp, lerp, ease } = M;
      // ── 산개 성단: 사방에서 느슨하게 모여 제자리에 선다
      for (const it of S.open) {
        const u = ease.out(clamp(t / it.ta));
        const pop = 1 + 0.32 * Math.sin(Math.PI * clamp((t - it.ta + 0.06) / 0.3));
        const x = it.from[0] * (1 - u), y = it.from[1] * (1 - u);
        it.g.setAttribute('transform', `translate(${(x + it.cx).toFixed(2)} ${(y + it.cy).toFixed(2)}) scale(${pop.toFixed(3)}) translate(${(-it.cx).toFixed(2)} ${(-it.cy).toFixed(2)})`);
      }
      S.gOpen.style.opacity = 1 - prog(t, T.openEnd + 0.12, 0.04);
      // ── 구상 성단: 넓게 퍼져 있던 별들이 돌면서 중심으로 빽빽하게 뭉친다
      for (const it of S.glob) {
        const u = ease.io(clamp((t - T.glob0) / (it.ta - T.glob0)));
        const s = lerp(it.s0, 1, u), a = it.a0 * (1 - u), c = Math.cos(a), sn = Math.sin(a);
        const x = (it.rel[0] * c - it.rel[1] * sn) * s - it.rel[0], y = (it.rel[0] * sn + it.rel[1] * c) * s - it.rel[1];
        it.g.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      }
      S.gGlob.style.opacity = prog(t, T.glob0, 0.3) * (1 - prog(t, T.globEnd + 0.12, 0.04));

      S.band.set(prog(t, T.band, 0.5, ease.io));
    }
  });
})();
