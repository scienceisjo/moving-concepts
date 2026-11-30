/* 전기와 자기 10쪽 · 전력량 = 소비 전력 × 사용 시간 (세탁기 500 W × 2 h, 다리미 1000 W × 0.5 h) */
(function () {
  // 카드의 예: 소비 전력(W)과 사용 시간(h). 전력량(Wh) = 소비 전력 × 지금까지 쓴 시간
  const WASH = { p: 500, h: 2, col: '#345f8b', tint: '#a9c4de', mark: '#c5d8ea', xEnd: 235.0, yBase: 376, yBar: 381.6 };
  const IRON = { p: 1000, h: 0.5, col: '#a44c44', tint: '#e6b1aa', mark: '#f3c9c2', xEnd: 245.6, yBase: 407, yBar: 412.6 };
  const X0 = 28, FULL_W = 242, WH_MAX = 1000;           // 막대: 1000 Wh 가 글줄 한 줄 길이
  const T = { run0: 0.5, run1: 4.5, swap: 4.85, clear: 5.8, out0: 6.1, out1: 6.9, band: 8.25 };
  const H_END = 2;
  let S = null;

  Motion.scene({
    id: 'e10', duration: 10, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      // ── 숫자가 올라갈 자리(원본 숫자는 숨기고 위에 다시 쓴다)
      R('wNum0', [203, 362, 234, 378], { hide: true });
      R('iNum0', [224, 393, 245, 409], { hide: true });
      R('effIn', [515, 275, 553, 283], { filter: o => isPath(o) && o.stroke === '#345f8b' });
      R('effLight', [551, 249, 605, 280], { filter: o => isPath(o) && o.stroke === '#3f7a62' });
      R('effHeat', [551, 278, 605, 319], { filter: o => isPath(o) && o.stroke === '#a44c44' });
      R('div', [370, 133, 372, 525], { big: true, filter: o => o.stroke === '#a7bbae' });
      M.autoText();

      // ── 나타나는 때
      M.keep('세탁기 500', '다리미 1000');
      M.showText('사용 시간이 다르면', 0.05, 0.4); M.showText('예: 아래', 0.3, 0.5);
      M.show('wNum0', T.swap, 0.15, 'fade'); M.show('iNum0', T.swap, 0.15, 'fade');
      M.showText('다리미의 소비 전력은', 4.75, 0.5); M.showText('사용 시간이 짧아', 5.25, 0.5);
      M.show('div', T.out0 + 0.3, 0.5, 'draw');
      M.showText('전기 에너지', 7.35, 0.3); M.show('effIn', 7.5, 0.25, 'draw');
      M.show('effLight', 7.65, 0.3, 'draw'); M.showText('빛', 7.9, 0.15);
      M.show('effHeat', 7.75, 0.3, 'draw'); M.showText('열 등', 8.0, 0.2);
      M.writeRest(T.out0 + 0.6, T.band);

      M.camera([{ t: 0, v: [169, 395, 310] }, { t: T.out0, v: [169, 395, 310] }, { t: T.out1, v: M.FULL }]);

      // ── 덧그리는 요소
      S = {};
      [WASH, IRON].forEach(a => {
        a.bar = M.el('rect', { x: X0, y: a.yBar, width: 0, height: 4.2, rx: 1.2, fill: a.tint });
        const xs = X0 + FULL_W * a.p * a.h / WH_MAX;
        a.cap = M.el('path', { d: `M${xs} ${a.yBar - 0.3}V${a.yBar + 6.4}`, stroke: a.col, 'stroke-width': 1.4, 'stroke-linecap': 'round', fill: 'none' });
        a.num = M.el('text', { x: a.xEnd, y: a.yBase, 'text-anchor': 'end', 'font-size': 21, fill: a.col, stroke: a.col, 'stroke-width': 0.45 });
      });
      // 사용 시간이 다 찼을 때 '2 h', '0.5 h' 뒤에 그어지는 표시
      WASH.hl = M.band([[153.4, 366.2], [178.2, 365.6], [177.6, 379.2], [154, 379.8]], WASH.mark, M.line('세탁기 500').list[0].el);
      IRON.hl = M.band([[161.4, 397.2], [198.8, 396.6], [198.2, 410.2], [162, 410.8]], IRON.mark, M.line('다리미 1000').list[0].el);

      S.band = M.bandBehind('전력량은 소비 전력', '#b0e98d');

      M.hud.innerHTML = '<div class="chip" id="tChip"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="25"/><path d="M30 5V10M55 30H50M30 55V50M5 30H10"/><path id="tHand" d="M30 30V11"/></svg><span>사용 시간</span><b id="tVal">0.0</b><span>h</span></div>';
      S.chip = document.getElementById('tChip'); S.hand = document.getElementById('tHand'); S.val = document.getElementById('tVal');
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const h = H_END * clamp((t - T.run0) / (T.run1 - T.run0));      // 지금까지 흐른 시간(h)
      const hq = Math.floor(h * 10 + 1e-6) / 10;                       // 숫자로 보여 줄 때는 0.1 h 단위
      const swap = 1 - prog(t, T.swap, 0.15), clear = 1 - prog(t, T.clear, 0.3);

      [WASH, IRON].forEach(a => {
        const used = Math.min(h, a.h), wh = a.p * used;             // 전력량 = 소비 전력 × 사용 시간
        const tStop = T.run0 + (T.run1 - T.run0) * a.h / H_END;      // 이 기구의 사용 시간이 끝나는 때
        a.bar.setAttribute('width', (FULL_W * wh / WH_MAX).toFixed(2));
        a.bar.style.opacity = clear;
        a.cap.style.opacity = prog(t, tStop, 0.12) * clear;
        a.num.textContent = Math.round(a.p * Math.min(hq, a.h));   // 화면의 시계(0.1 h 단위)와 숫자가 늘 맞도록
        const bump = t >= tStop ? 1 - clamp((t - tStop) / 0.35) : 0, sc = 1 + 0.22 * bump;
        a.num.setAttribute('transform', `translate(${a.xEnd} ${a.yBase}) scale(${sc.toFixed(3)}) translate(${-a.xEnd} ${-a.yBase})`);
        a.num.style.opacity = swap;
        a.hl.set(prog(t, tStop, 0.25, ease.io) * (1 - prog(t, T.clear, 0.3, ease.io)));
      });

      S.val.textContent = hq.toFixed(1);
      S.hand.setAttribute('transform', `rotate(${(360 * h).toFixed(2)} 30 30)`);
      S.chip.style.opacity = 1 - prog(t, T.run1 + 0.2, 0.3);

      S.band.set(prog(t, T.band, 0.45, ease.io));
    }
  });
})();
