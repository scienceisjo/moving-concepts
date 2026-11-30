/* 별과 우주 6쪽 · 겉보기 등급 m 과 절대 등급 M (별이 10 pc 선을 넘나들 때 m 만 바뀐다)
   그림 위에 다시 쓰는 글은 카드의 글줄을 그대로 가져온다: 10pc보다 가까움 / 10pc에 있음 / 10pc보다 멂 */
(function () {
  const X0 = 295, PC = 9.8, MARK = 393, NEAR = 350, FAR = 441;   // 가운데 그림: 지구 x, 1 pc = 9.8 pt, 10 pc 선, 카드 양옆 그림의 별 자리
  const MABS = 2;                                                 // 절대 등급(카드 예시와 같은 값). m = M + 5·log(d ÷ 10 pc)
  const T = { go: 0.45, near: 1.5, go2: 1.95, far: 3.55, back: 4.0, home: 4.75, swap: 4.85, out0: 5.15, out1: 6.0 };
  const COL = ['#325579', '#8e4c48', '#a44c44'];
  const CAM = [370, 416, 256];
  let S = null;

  function starX(M, t) {
    if (t < T.near) return M.lerp(MARK, NEAR, M.prog(t, T.go, T.near - T.go, M.ease.io));
    if (t < T.back) return M.lerp(NEAR, FAR, M.prog(t, T.go2, T.far - T.go2, M.ease.io));
    return M.lerp(FAR, MARK, M.prog(t, T.back, T.home - T.back, M.ease.io));
  }

  Motion.scene({
    id: 's06', duration: 11, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      const peach = o => isPath(o) && o.fill === '#f8c59e';
      R('star2', [391, 375, 395, 379], { hide: true, filter: o => isPath(o) && o.w > 10 });
      R('p1', [55, 355, 227, 397], { filter: isPath }); R('p3', [515, 355, 687, 397], { filter: isPath });
      R('rule', [370, 316, 374, 320], { big: true, filter: o => isPath(o) && o.stroke === '#8e4c48' });
      R('bigband', [367, 174, 371, 178], { big: true, hide: true, filter: peach });
      R('cband', [367, 478, 371, 482], { big: true, filter: peach });
      M.autoText();
      const L = i => M.R['T' + i];

      // ── 나타나는 때
      M.keep(L(23));
      show('star2', T.swap, 0.1, 'fade'); [22, 24, 25].forEach(i => show(L(i), T.swap, 0.08, 'fade'));
      const a = T.out0 + 0.3, b = T.out0 + 0.8;
      show('p1', a, 0.3, 'fade'); show(L(18), a + 0.1, 0.3); show(L(19), a + 0.15, 0.15); show(L(20), a + 0.35, 0.2); show(L(21), a + 0.5, 0.25);
      show('p3', b, 0.3, 'fade'); show(L(26), b + 0.1, 0.3); show(L(27), b + 0.15, 0.15); show(L(28), b + 0.35, 0.2); show(L(29), b + 0.5, 0.25);
      const o = T.out0;
      show('rule', o + 0.2, 0.5, 'draw');
      show(L(30), o + 2.75, 0.6); show(L(31), o + 3.15, 0.5); show(L(32), o + 3.5, 0.55);
      show('cband', o + 4.05, 0.5, 'fade');
      M.writeRest(o + 0.1, o + 2.7);

      M.camera([{ t: 0, v: CAM }, { t: T.out0, v: CAM }, { t: T.out1, v: M.FULL }]);

      // ── 다시 그리는 요소
      S = { tBig: L(9).t0 };
      S.star = M.el('g', {});
      M.R.star2.list.forEach(q => { const c = q.el.cloneNode(true); c.removeAttribute('style'); S.star.appendChild(c); });
      // 가운데 그림의 세 글줄을 별 자리에 맞춰 바꿔 쓴다(가까움 / 10 pc / 멂)
      S.rows = [[18, 22, 26], [20, 24, 28], [21, 25, 29]].map(ids => {
        const base = L(ids[1]), g0 = base.glyphs[0];
        const el = M.el('text', { x: ((base.rect[0] + base.rect[2]) / 2).toFixed(2), y: g0.gy.toFixed(2), 'font-size': g0.gs, 'text-anchor': 'middle', 'stroke-width': (0.025 * g0.gs).toFixed(3) });
        return { el, txt: ids.map(i => L(i).text) };
      });
      S.band = M.band([[27, 154], [711, 153], [710.2, 198], [27.5, 199]], '#f8c59e', M.R.bigband.list[0].el);

      const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 10.5 : 25, an = -Math.PI / 2 + i * Math.PI / 5; pts.push((r * Math.cos(an)).toFixed(1) + ',' + (r * Math.sin(an)).toFixed(1)); }
      M.hud.innerHTML =
        '<div class="chip" id="cA"><span>거리</span><b id="dV"></b><span>pc</span><span class="gap"></span><span>보이는 밝기</span>' +
        '<svg viewBox="-32 -32 64 64"><polygon id="seeStar" points="' + pts.join(' ') + '"/></svg></div>' +
        '<div class="chip" id="cB"><span>m</span><b id="mV"></b><span>-</span><span>M</span><b id="MV"></b><span>=</span><b id="dfV"></b></div>';
      ['cA', 'cB', 'dV', 'mV', 'MV', 'dfV', 'seeStar'].forEach(id => { S[id] = document.getElementById(id); });
      S.MV.textContent = MABS.toFixed(1);
    },

    frame(M, t) {
      const { prog, clamp } = M;
      const x = starX(M, t), d = (x - X0) / PC, md = 5 * Math.log10(d / 10);
      const m10 = Math.round((MABS + md) * 10), df = m10 - MABS * 10, st = df < 0 ? 0 : df > 0 ? 2 : 1;
      S.star.setAttribute('transform', `translate(${(x - MARK).toFixed(3)},0)`);
      S.star.style.opacity = 1 - prog(t, T.swap + 0.1, 0.1);
      const live = prog(t, 0.12, 0.25) * (1 - prog(t, T.swap, 0.08));
      S.rows.forEach(r => { r.el.textContent = r.txt[st]; r.el.setAttribute('fill', COL[st]); r.el.setAttribute('stroke', COL[st]); r.el.style.opacity = live; });

      S.dV.textContent = d.toFixed(1); S.mV.textContent = (m10 / 10).toFixed(1);
      S.dfV.textContent = df === 0 ? '0' : (df > 0 ? '+' : '-') + (Math.abs(df) / 10).toFixed(1); S.dfV.style.color = COL[st];
      const s = clamp(5.61 / d, 0.3, 1);                         // 보이는 밝기는 거리의 제곱에 반비례 → 그림 크기는 1/d
      S.seeStar.setAttribute('transform', `scale(${s.toFixed(3)})`); S.seeStar.style.opacity = (0.45 + 0.55 * s).toFixed(3);
      const chip = prog(t, 0.12, 0.25) * (1 - prog(t, T.swap + 0.05, 0.25));
      S.cA.style.opacity = chip; S.cB.style.opacity = chip;

      S.band.set(prog(t, S.tBig - 0.15, 0.7, M.ease.io));
    }
  });
})();
