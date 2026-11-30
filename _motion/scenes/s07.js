/* 별과 우주 7쪽 · 별의 색과 표면 온도 (별 하나가 식어 가며 청색 → 적색, 그 색의 원이 차례로 켜짐) */
(function () {
  const CX = k => 60 + 103 * k, CY = 193, RAD = 21;          // k = 0~6 → 청색 ~ 적색
  const COL = ['#5085dc', '#b8d9f6', '#ffffff', '#fff6cb', '#ffe161', '#f29a50', '#d76550'];
  const GLOW = ['#5085dc', '#9fcbf3', '#cfdff0', '#ffe98a', '#ffd93b', '#f29a50', '#d76550'];
  const T = { pan0: 0.9, pan1: 3.2, out0: 3.5, out1: 4.3, concl: 6.0, band: 6.85, swap: 7.65 };
  const XA = 182, XB = 567, CAMY = 248, CAMW = 324;
  const tL = [0.3, 0.7, 1.1];                                  // 원이 켜지는 때(뒤의 넷은 카메라가 닿을 때)
  const PULSE = [[1, T.concl + 0.2], [2, T.concl + 0.45], [6, T.concl + 0.7]];   // 결론에서 리겔 → 시리우스 → 베텔게우스
  let S = null;

  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, u) => { const p = rgb(a), q = rgb(b); return 'rgb(' + p.map((v, i) => Math.round(v + (q[i] - v) * u)).join(',') + ')'; };

  Motion.scene({
    id: 's07', duration: 8.9, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      const camX = t => M.lerp(XA, XB, M.prog(t, T.pan0, T.pan1 - T.pan0, M.ease.io));
      for (let k = 3; k < 7; k++) { let t = T.pan0; while (camX(t) < CX(k) - 120 && t < T.pan1) t += 1 / 120; tL[k] = t; }

      for (let k = 0; k < 7; k++) R('c' + k, [CX(k) - 2, CY - 2, CX(k) + 2, CY + 2], { hide: true, filter: isPath });
      R('arrow', [53, 281, 685, 293], { big: true, filter: o => isPath(o) && o.stroke === '#325579' });
      R('rule', [370, 399, 374, 403], { big: true, filter: o => isPath(o) && o.stroke === '#8e4c48' });
      R('rigel', [77, 456, 81, 461], { filter: isPath }); R('betel', [425, 456, 429, 461], { filter: isPath });
      R('cband', [367, 514, 371, 518], { big: true, filter: o => isPath(o) && o.fill === '#f8c59e' });
      M.autoText();
      const L = i => M.R['T' + i];

      // ── 나타나는 때
      for (let k = 0; k < 7; k++) { show(L(9 + 2 * k), tL[k] + 0.12, 0.2); show(L(10 + 2 * k), tL[k] + 0.3, 0.25); show('c' + k, T.swap, 0.1, 'fade'); }
      const o = T.out0;
      show('badge', o + 0.1, 0.2); show(L(1), o + 0.15, 0.3); show(L(2), o + 0.25, 0.6); show(L(8), o + 0.5, 0.6);
      show('arrow', 0.12, 0.3, 'fade'); show(L(23), 0.5, 0.3); show(L(24), tL[6] + 0.45, 0.3);   // 화살표는 확대 화면에서 지나가며 보인다
      show(L(25), o + 1.0, 0.5); show(L(26), o + 1.25, 0.5); show(L(27), o + 1.5, 0.5);
      show('rule', o + 1.5, 0.5, 'draw'); show(L(28), o + 1.7, 0.4);
      show('rigel', o + 1.85, 0.2, 'fade'); show(L(29), o + 1.9, 0.3); show(L(31), o + 2.05, 0.3);
      show('betel', o + 2.0, 0.2, 'fade'); show(L(30), o + 2.05, 0.3); show(L(32), o + 2.2, 0.3);
      show(L(33), T.concl, 0.75); show('cband', T.band, 0.5, 'fade');

      M.camera([{ t: 0, v: [XA, CAMY, CAMW] }, { t: T.pan0, v: [XA, CAMY, CAMW] }, { t: T.pan1, v: [XB, CAMY, CAMW] },
        { t: T.out0, v: [XB, CAMY, CAMW] }, { t: T.out1, v: M.FULL }]);

      // ── 다시 그리는 원
      S = { stars: [] };
      const firstCirc = M.R.c0.list.reduce((a, b) => (a.i < b.i ? a : b)).el;
      for (let k = 0; k < 7; k++) {
        const gr = M.el('radialGradient', { id: 's07glow' + k });
        [[0, 0.95], [0.6, 0.85], [0.8, 0.35], [1, 0]].forEach(q => M.el('stop', { offset: q[0], 'stop-color': GLOW[k], 'stop-opacity': q[1] }, gr));
        const halo = M.el('circle', { cx: CX(k), cy: CY, r: RAD, fill: `url(#s07glow${k})` });
        M.card.insertBefore(halo, firstCirc);                         // 빛은 글자 아래에 깐다
        const g = M.el('g', {});
        const off = M.el('circle', { r: RAD, fill: '#f3f1ea', stroke: '#233c59', 'stroke-width': 1, 'stroke-opacity': 0.4 }, g);
        const on = M.el('circle', { r: RAD, fill: COL[k], stroke: '#233c59', 'stroke-width': 1 }, g);
        S.stars.push({ halo, g, off, on });
      }

      const pts = []; for (let i = 0; i < 10; i++) { const r = i % 2 ? 12 : 28, an = -Math.PI / 2 + i * Math.PI / 5; pts.push((r * Math.cos(an)).toFixed(1) + ',' + (r * Math.sin(an)).toFixed(1)); }
      M.hud.innerHTML = '<div class="chip" id="temp"><svg viewBox="-32 -32 64 64"><polygon id="tStar" points="' + pts.join(' ') + '"/></svg>' +
        '<span>표면 온도</span><span class="bar"><i id="tLv"></i></span></div>';
      S.chip = document.getElementById('temp'); S.tStar = document.getElementById('tStar'); S.lv = document.getElementById('tLv');
    },

    frame(M, t) {
      const { prog, ease } = M;
      const haloOut = 1 - prog(t, T.swap - 0.45, 0.4), mine = 1 - prog(t, T.swap + 0.1, 0.1);
      S.stars.forEach((s, k) => {
        const u = prog(t, tL[k], 0.22);
        let pop = 1 + 0.18 * Math.sin(Math.PI * prog(t, tL[k], 0.32));
        for (const q of PULSE) if (q[0] === k) pop += 0.16 * Math.sin(Math.PI * prog(t, q[1], 0.4));
        s.g.setAttribute('transform', `translate(${CX(k)},${CY}) scale(${pop.toFixed(3)})`);
        s.g.style.opacity = mine; s.off.style.opacity = 1 - u; s.on.style.opacity = u;
        const tw = 1 + 0.04 * Math.sin(2 * Math.PI * (0.8 * t + k * 0.31));
        s.halo.setAttribute('r', ((RAD + 12) * tw * pop * (0.6 + 0.4 * ease.out(u))).toFixed(2));
        s.halo.style.opacity = 0.9 * u * haloOut;
      });

      // 표시 칸: 식어 가는 별의 색과 표면 온도
      let p = 0;
      for (let k = 0; k < 6; k++) if (t >= tL[k]) p = k + Math.min(1, (t - tL[k]) / (tL[k + 1] - tL[k]));
      const k0 = Math.min(5, Math.floor(p));
      S.tStar.style.fill = mix(COL[k0], COL[k0 + 1], p - k0);
      S.lv.style.width = (100 * (1 - 0.86 * p / 6)).toFixed(1) + '%';
      S.chip.style.opacity = prog(t, 0.1, 0.25) * (1 - prog(t, T.out0 - 0.2, 0.25));
    }
  });
})();
