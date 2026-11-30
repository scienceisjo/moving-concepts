/* 동물과 에너지 3쪽 · 영양소 검출 반응
   줄마다 스포이트 두 개가 음식물 시험관과 증류수 시험관에 같은 시약을 한 방울씩 떨어뜨린다.
   음식물 쪽만 색이 변하고 증류수 쪽은 시약 색 그대로다. 베네딕트 줄은 가열하는 동안 청색 → 초록 → 노랑 → 황적색.
   좌표는 카드 pt(= 카드 px × 0.75). */
(function () {
  const XF = 534, XW = 600, HW = 6.75;                 // 음식물·증류수 시험관 가운데 x, 액체 반폭
  const PALE_F = '#f3ecd9', PALE_W = '#eef6f8';
  // 줄마다: 시험관 입구 y, 액체 윗면 y, 바닥 둥근 곳 중심 y, 시약 색, 스포이트가 들어오는 때, 음식물·증류수 색 변화
  const ROWS = [
    { mouth: 132, top: 153, arc: 171.75, reagent: '#c98f3e', t: 0.05,
      food: [['h', '#dca85a'], [1.25, '#dca85a'], [1.95, '#3d4a86']], water: [['h', '#dca85a']] },
    { mouth: 190.5, top: 211.5, arc: 230.25, reagent: '#4f8fcc', t: 1.55,
      food: [['h', '#6fa6d6'], [2.85, '#6fa6d6'], [3.6, '#7fae5a'], [4.3, '#e3c04a'], [5.0, '#d9773a']], water: [['h', '#6fa6d6']] },
    { mouth: 250.5, top: 273, arc: 293.25, reagent: '#7fb0dc', t: 6.0,
      food: [['h', '#9cc4e4'], [7.05, '#9cc4e4'], [7.7, '#8b5fa8']], water: [['h', '#9cc4e4']] },
    { mouth: 313.5, top: 336, arc: 350.25, reagent: '#d2404a', t: 7.25,
      food: [['h', '#f7d8cb']], water: [['h', '#f4cdbf']], layer: { top: 328.5, bot: 336, pale: '#f6e7b8', to: '#e0414f' }, wTop: 334.5 }
  ];
  const T = { heat0: 2.7, heat1: 5.3, pan0: 5.35, pan1: 6.05, out0: 8.7, out1: 9.6, swap: 9.95 };
  const LIQ = ['#3d4a86', '#dca85a', '#d9773a', '#6fa6d6', '#8b5fa8', '#9cc4e4', '#f7d8cb', '#e0414f', '#f4cdbf'];
  let S = null;

  const hex2 = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mixC = (a, b, u) => { const p = hex2(a), q = hex2(b); return 'rgb(' + p.map((v, i) => Math.round(v + (q[i] - v) * u)).join(',') + ')'; };
  const liquidD = (cx, top, arc) => `M${cx - HW} ${top} V${arc} A${HW} ${HW} 0 0 0 ${cx + HW} ${arc} V${top} Z`;

  Motion.scene({
    id: 'a03', duration: 10.3, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      R('liq0', [518, 125, 616, 362], { hide: true, filter: o => isPath(o) && LIQ.includes(o.fill) });
      M.autoText({ badge: false });
      M.show('liq0', T.swap, 0.12, 'fade');

      const V1 = [506, 196, 340], V2 = [506, 300, 340];
      M.camera([{ t: 0, v: V1 }, { t: T.pan0, v: V1 }, { t: T.pan1, v: V2 }, { t: T.out0, v: V2 }, { t: T.out1, v: M.FULL }]);

      S = { root: M.el('g', {}) };
      const defs = M.el('defs', {}, S.root);
      // 가열: 물중탕 속 거품
      S.bub = [518, 552, 566.5, 581, 615, 559, 574].map((x, i) => ({ x, ph: i * 0.37, el: M.el('circle', { r: 1.5, fill: '#ffffff', stroke: '#7f9fac', 'stroke-width': 0.6, opacity: 0 }, S.root) }));

      // 액체: 밑색 + 위에서부터 번지는 새 색(잘라 보이기)
      let clipN = 0;
      const liquid = (d, top, bot, base, sched, t0) => {
        const id = 'a03c' + (++clipN);
        const cp = M.el('clipPath', { id, clipPathUnits: 'userSpaceOnUse' }, defs);
        const rc = M.el('rect', { x: 520, y: top - 1, width: 90, height: 0 }, cp);
        M.el('path', { d, fill: base }, S.root);
        const mix = M.el('path', { d, fill: base, 'clip-path': `url(#${id})` }, S.root);
        return { rc, mix, top, h: bot - top + 2, sched, t0 };
      };
      S.liq = [];
      ROWS.forEach(r => {
        const hit = r.t + 0.59;                      // 방울이 액체에 닿는 때
        r.hit = hit;
        const sched = s => s.map(k => [k[0] === 'h' ? hit : k[0], k[1]]);
        S.liq.push(liquid(liquidD(XF, r.top, r.arc), r.top, r.arc + HW, PALE_F, sched(r.food), hit));
        const wt = r.wTop || r.top;
        S.liq.push(liquid(liquidD(XW, wt, r.arc), wt, r.arc + HW, PALE_W, sched(r.water), hit));
        if (r.layer) {
          const L = r.layer;
          S.liq.push(liquid(`M${XF - HW} ${L.top} H${XF + HW} V${L.bot} H${XF - HW} Z`, L.top, L.bot, L.pale, [[hit, L.to]], hit));
        }
      });

      // 방울·물결·스포이트
      S.drops = ROWS.map(r => [XF, XW].map(x => ({
        x, drop: M.el('ellipse', { rx: 2.0, ry: 2.6, fill: r.reagent, opacity: 0 }, S.root),
        ring: M.el('ellipse', { cx: x, cy: r.wTop && x === XW ? r.wTop : (r.layer && x === XF ? r.layer.top : r.top), rx: 0, ry: 0, fill: 'none', stroke: r.reagent, 'stroke-width': 0.9, opacity: 0 }, S.root)
      })));
      // 짧은 스포이트(끝 = 원점, 몸통은 위로). 시험관 입구에 비스듬히 끝을 넣는다
      const pip = col => {
        const g = M.el('g', { opacity: 0 }, S.root), body = M.el('g', {}, g);
        M.el('path', { d: 'M-1.7 -15 V-3.6 L0 0 L1.7 -3.6 V-15 Z', fill: '#ffffff', stroke: '#65777a', 'stroke-width': 0.8, 'stroke-linejoin': 'round' }, body);
        M.el('path', { d: 'M-1 -9 V-3.8 L0 -1.3 L1 -3.8 V-9 Z', fill: col }, body);
        const bulb = M.el('rect', { x: -3.6, y: -23, width: 7.2, height: 9.5, rx: 3.4, fill: '#e0b4a3', stroke: '#a35746', 'stroke-width': 0.8 }, body);
        return { g, bulb };
      };
      S.pips = ROWS.map(r => [pip(r.reagent), pip(r.reagent)]);

      M.hud.innerHTML = '<div class="chip" id="a03heat"><svg viewBox="0 0 40 52"><path d="M20 3C28 13 34 21 33 32C32 42 27 48 20 48C13 48 7 43 7 33C7 25 12 21 15 14C16 20 18 23 20 24C22 19 22 11 20 3Z"/></svg><span>가열</span></div>';
      S.chip = document.getElementById('a03heat');
    },

    frame(M, t) {
      const { prog, clamp, lerp, ease } = M;
      S.root.style.opacity = t < T.swap + 0.12 ? 1 : 0;

      // 액체 색
      S.liq.forEach(L => {
        const g = prog(t, L.t0, 0.65, ease.out);
        L.rc.setAttribute('height', (L.h * g).toFixed(2));
        const k = L.sched;
        let c = k[0][1];
        for (let i = 1; i < k.length; i++) if (t > k[i - 1][0]) c = mixC(k[i - 1][1], k[i][1], clamp((t - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
        L.mix.setAttribute('fill', c);
      });

      // 스포이트: 내려와서 → 꾹 눌러 한 방울 → 올라감. 방울은 떨어져 액체에 닿으면 물결
      ROWS.forEach((r, ri) => {
        const tin = r.t, rel = r.t + 0.37, tout = r.t + 0.7;
        const yTip = r.mouth + 5;                       // 끝이 시험관 입구 안쪽
        const A = 50 * Math.PI / 180, ax = Math.sin(A), ay = -Math.cos(A);   // 몸통 방향(오른쪽 위)
        S.pips[ri].forEach((p, j) => {
          const x = j ? XW : XF;
          const off = 16 * (1 - prog(t, tin, 0.3, ease.out)) + 20 * prog(t, tout, 0.3, ease.in);
          p.g.setAttribute('transform', `translate(${(x + ax * off).toFixed(2)} ${(yTip + ay * off).toFixed(2)}) rotate(50)`);
          p.g.style.opacity = (prog(t, tin, 0.18) * (1 - prog(t, tout + 0.1, 0.2))).toFixed(3);
          const sq = Math.sin(Math.PI * clamp((t - rel + 0.12) / 0.24));
          p.bulb.setAttribute('transform', `translate(0 -18) scale(${(1 + 0.2 * sq).toFixed(3)} ${(1 - 0.25 * sq).toFixed(3)}) translate(0 18)`);
          const D = S.drops[ri][j];
          const surf = +D.ring.getAttribute('cy');
          const u = clamp((t - rel) / (r.hit - rel));
          if (t < rel || t > r.hit) D.drop.style.opacity = 0;
          else {
            D.drop.setAttribute('cx', x); D.drop.setAttribute('cy', lerp(yTip + 2, surf - 1.5, u * u).toFixed(2));
            D.drop.style.opacity = 1;
          }
          const w = prog(t, r.hit, 0.45);
          D.ring.setAttribute('rx', (2 + 4.2 * w).toFixed(2)); D.ring.setAttribute('ry', (0.8 + 1.0 * w).toFixed(2));
          D.ring.style.opacity = (w > 0 && w < 1 ? 0.9 * (1 - w) : 0).toFixed(3);
        });
      });

      // 가열: 물중탕 속 거품이 올라오고, 표시 칸에 「가열」
      const heat = prog(t, T.heat0, 0.3) * (1 - prog(t, T.heat1 - 0.3, 0.3));
      S.bub.forEach(b => {
        const u = ((t - T.heat0) * 0.9 + b.ph) % 1;
        b.el.setAttribute('cx', (b.x + 0.8 * Math.sin(6 * u + b.ph * 5)).toFixed(2));
        b.el.setAttribute('cy', (240 - 20 * u).toFixed(2));
        b.el.setAttribute('r', (1 + 1.1 * u).toFixed(2));
        b.el.style.opacity = (t > T.heat0 ? heat * Math.sin(Math.PI * u) : 0).toFixed(3);
      });
      S.chip.style.opacity = (prog(t, T.heat0 - 0.1, 0.3) * (1 - prog(t, T.heat1, 0.3))).toFixed(3);
    }
  });
})();
