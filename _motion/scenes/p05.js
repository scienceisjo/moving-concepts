/* 식물과 에너지 5쪽 · 잎의 녹말 검출 (탈색 → 헹굼 → 검출액 → 빛 받은 잎만 청람색) */
(function () {
  const DX = 257.24;                                    // 오른쪽 접시 = 왼쪽 접시 + DX
  const LEAF = 'M151.04 270.36C157.46 255.38 172.08 248.60 194.91 250.03C209.18 250.74 220.23 255.02 228.08 262.87C217.38 278.56 199.55 286.05 174.58 285.34C166.02 282.49 158.17 277.49 151.04 270.36Z';
  const VEIN = 'M156.39 274.64C179.22 268.93 199.90 264.30 218.45 260.73';
  const BULB = 'M185.02 193.38C184.49 190.71 185.56 189.37 188.23 189.37L193.03 189.37C195.70 189.37 196.77 190.98 196.23 194.18L195.43 202.19L185.82 202.19L185.02 193.38Z';
  const DISH = { cx: 190.65, cy: 269.3, rx: 73.85, ry: 18.2 };
  const TIP = [190.63, 219.0], HIT = [191.5, 266.2];
  const COL = { fresh: '#8fbd68', pale: '#eef0d4', left: '#414574', right: '#a87636', drop: '#b8742e' };
  // 단계: ① 에탄올 물중탕(탈색) ② 증류수로 헹굼 ③ 검출액 투입
  const T = { bleach0: 0.2, bleach1: 1.85, rinse0: 2.0, rinse1: 2.85, step3: 2.95, dropL: 3.15, dropR: 5.35, pan0: 4.4, pan1: 5.2, out0: 6.55, out1: 7.35, swap: 7.6 };
  const VA = [190.6, 267.5, 200], VB = [190.6 + DX, 267.5, 200];
  let S = null;

  const lerp = (a, b, u) => a + (b - a) * u;
  const mix = (a, b, u) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), u)).toString(16).padStart(2, '0')).join('');

  Motion.scene({
    id: 'p05', duration: 9, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      const leafF = o => isPath(o) && (o.fill === '#414574' || o.fill === '#a87636' || o.stroke === '#778570' || o.stroke === '#93947b');
      const bulbF = o => isPath(o) && (o.fill === '#6c8185' || o.stroke === '#536d70');
      R('leafL0', [150, 247, 229, 288], { hide: true, filter: leafF });
      R('leafR0', [150 + DX, 247, 229 + DX, 288], { hide: true, filter: leafF });
      R('bulbL0', [183, 188, 198, 204], { hide: true, filter: bulbF });
      R('bulbR0', [183 + DX, 188, 198 + DX, 204], { hide: true, filter: bulbF });
      ['leafL0', 'leafR0', 'bulbL0', 'bulbR0'].forEach(n => show(n, T.swap, 0.2, 'fade'));

      M.camera([{ t: 0, v: VA }, { t: T.pan0, v: VA }, { t: T.pan1, v: VB }, { t: T.out0, v: VB }, { t: T.out1, v: M.FULL }]);

      S = { side: [] };
      const defs = M.el('defs', {});
      const rnd = M.rng(55);
      const lg = M.el('linearGradient', { id: 'p05wash' }, defs);
      [[0, 0], [0.5, 0.85], [1, 0]].forEach(([o, a]) => M.el('stop', { offset: o, 'stop-color': '#bfe0ec', 'stop-opacity': a }, lg));
      [0, 1].forEach(k => {
        const ox = k * DX, g = M.el('g', { transform: `translate(${ox} 0)` }), s = { k, g, tDrop: k ? T.dropR : T.dropL, result: k ? COL.right : COL.left };
        // 접시 속 액체: 에탄올에 엽록소가 녹아 나와 초록빛이 됨 → 헹구면 사라짐
        s.tint = M.el('ellipse', { cx: DISH.cx, cy: DISH.cy, rx: DISH.rx - 2.4, ry: DISH.ry - 2.0, fill: '#a9cf7c' }, g);
        const cpR = M.el('clipPath', { id: 'p05rinse' + k }, defs);
        M.el('ellipse', { cx: DISH.cx + ox, cy: DISH.cy, rx: DISH.rx - 2.4, ry: DISH.ry - 2.0 }, cpR);
        s.rinse = M.el('rect', { y: DISH.cy - 20, width: 46, height: 40, fill: 'url(#p05wash)', 'clip-path': `url(#p05rinse${k})` });
        s.rinse.__ox = ox;
        // 잎(다시 그림): 초록 → 탈색 → 검출액이 번지며 반응색
        s.leaf = M.el('path', { d: LEAF }, g);
        const cp = M.el('clipPath', { id: 'p05spread' + k }, defs);
        s.spreadC = M.el('circle', { cx: HIT[0], cy: HIT[1], r: 0 }, cp);   // res 의 translate 안쪽 좌표
        s.res = M.el('path', { d: LEAF, fill: s.result, transform: `translate(${ox} 0)`, 'clip-path': `url(#p05spread${k})` });
        s.lines = M.el('g', { transform: `translate(${ox} 0)` });
        M.el('path', { d: LEAF, fill: 'none', stroke: '#778570', 'stroke-width': 1.819, 'stroke-linejoin': 'round' }, s.lines);
        M.el('path', { d: VEIN, fill: 'none', stroke: '#93947b', 'stroke-width': 1.070, 'stroke-linecap': 'round' }, s.lines);
        // 물중탕 거품
        s.bub = [];
        for (let i = 0; i < 9; i++) s.bub.push({ x: DISH.cx - 52 + rnd() * 104, y0: DISH.cy - 6 + rnd() * 14, t0: T.bleach0 + 0.1 + rnd() * 1.3, el: M.el('circle', { r: 1.3 + rnd() * 0.9, fill: 'none', stroke: '#8ba39a', 'stroke-width': 0.6 }) });
        // 스포이트 고무(눌렀다 놓음)와 검출액 방울
        s.bulb = M.el('g', {});
        M.el('path', { d: BULB, fill: '#6c8185' }, s.bulb);
        M.el('path', { d: BULB, fill: 'none', stroke: '#536d70', 'stroke-width': 1.201, 'stroke-linejoin': 'round' }, s.bulb);
        s.drop = M.el('path', { fill: COL.drop, stroke: '#8a5a22', 'stroke-width': 0.5 });
        s.ring = M.el('ellipse', { fill: 'none', stroke: COL.drop, 'stroke-width': 1.0 });
        S.side.push(s);
      });

      M.hud.innerHTML = '<div class="chip" id="step"><b id="stepN">1</b><span id="stepT">에탄올 물중탕</span></div>';
      S.chip = document.getElementById('step'); S.chipN = document.getElementById('stepN'); S.chipT = document.getElementById('stepT');
      S.names = ['에탄올 물중탕', '증류수로 헹굼', '검출액 투입'];
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const swap = 1 - prog(t, T.swap, 0.2);
      const bleach = prog(t, T.bleach0, T.bleach1 - T.bleach0, ease.io);
      const green = prog(t, T.bleach0 + 0.2, 1.2, ease.io) * (1 - prog(t, T.rinse0 + 0.15, 0.6, ease.io));
      const sweep = prog(t, T.rinse0, T.rinse1 - T.rinse0, ease.io);

      S.side.forEach(s => {
        const ox = s.k * DX;
        s.tint.style.opacity = (0.55 * green).toFixed(3);
        s.rinse.setAttribute('x', (DISH.cx - DISH.rx - 46 + (2 * DISH.rx + 46) * sweep + ox).toFixed(2));
        s.rinse.style.opacity = sweep > 0 && sweep < 1 ? 1 : 0;
        s.leaf.setAttribute('fill', mix(COL.fresh, COL.pale, bleach));
        s.bub.forEach(b => {
          const a = (t - b.t0) / 0.75;
          if (a < 0 || a > 1 || t > T.bleach1 + 0.1) { b.el.style.opacity = 0; return; }
          b.el.setAttribute('cx', (b.x + ox + 1.2 * Math.sin(a * 9)).toFixed(2)); b.el.setAttribute('cy', (b.y0 - 22 * a).toFixed(2));
          b.el.style.opacity = (Math.sin(Math.PI * a) * 0.9).toFixed(3);
        });

        // 스포이트를 눌러 한 방울 떨어뜨림
        const td = s.tDrop, sq = Math.sin(Math.PI * prog(t, td - 0.05, 0.4));
        const bx = 190.62 + ox, by = 202.19;
        s.bulb.setAttribute('transform', `translate(${bx} ${by}) scale(${(1 + 0.16 * sq).toFixed(3)} ${(1 - 0.2 * sq).toFixed(3)}) translate(${-bx} ${-by}) translate(${ox} 0)`);
        s.bulb.style.opacity = swap;
        const grow = prog(t, td + 0.05, 0.25, ease.out), fall = prog(t, td + 0.32, 0.32, ease.in);
        const hit = td + 0.64;
        if (t < td + 0.05 || t >= hit) s.drop.style.opacity = 0;
        else {
          const r = 2.3 * grow, x = TIP[0] + ox + (HIT[0] - TIP[0]) * fall, y = TIP[1] + r + (HIT[1] - 2 - TIP[1] - r) * fall;
          s.drop.setAttribute('d', `M${x.toFixed(2)} ${(y - r * 1.7).toFixed(2)}C${(x + r * 0.4).toFixed(2)} ${(y - r * 0.9).toFixed(2)} ${(x + r).toFixed(2)} ${(y - r * 0.3).toFixed(2)} ${(x + r).toFixed(2)} ${y.toFixed(2)}A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${(x - r).toFixed(2)} ${y.toFixed(2)}C${(x - r).toFixed(2)} ${(y - r * 0.3).toFixed(2)} ${(x - r * 0.4).toFixed(2)} ${(y - r * 0.9).toFixed(2)} ${x.toFixed(2)} ${(y - r * 1.7).toFixed(2)}Z`);
          s.drop.style.opacity = 1;
        }
        const rg = prog(t, hit, 0.5, ease.out);
        s.ring.setAttribute('cx', HIT[0] + ox); s.ring.setAttribute('cy', HIT[1]);
        s.ring.setAttribute('rx', (2 + 14 * rg).toFixed(2)); s.ring.setAttribute('ry', (1 + 5 * rg).toFixed(2));
        s.ring.style.opacity = t < hit ? 0 : (0.9 * (1 - rg)).toFixed(3);
        // 떨어진 자리에서 반응색이 번짐: 빛 받은 잎은 청람색, 어둠에 둔 잎은 황갈색
        s.spreadC.setAttribute('r', (60 * prog(t, hit, 0.9, ease.out)).toFixed(2));
        s.res.style.opacity = s.lines.style.opacity = swap;
        s.leaf.style.opacity = swap;
      });

      // 표시 칸: 지금 단계(카드의 단계 이름 그대로)
      const step = t < T.rinse0 - 0.05 ? 0 : t < T.step3 ? 1 : 2;
      S.chipN.textContent = step + 1; S.chipT.textContent = S.names[step];
      S.chip.style.opacity = prog(t, 0.05, 0.2) * (1 - prog(t, T.out0 - 0.1, 0.3));
    }
  });
})();
