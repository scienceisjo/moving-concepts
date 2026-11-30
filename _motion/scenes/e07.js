/* 전기와 자기 7쪽 · 옴의 법칙 (그래프 위를 움직이는 점) */
(function () {
  // 왼쪽 그래프: 원점 (66, 407), 가로 1 V = SX pt.
  // 카드의 예시 "R = 2 Ω: 2 V → 1 A, 4 V → 2 A" 가 A 직선 위에 놓이도록 세로 눈금 SY(1 A 의 높이)를 정했다. '같은 V' 점선이 4 V 자리다
  const OX = 66, OY = 407, SX = 38, RA = 2, KA = 109 / 195, KB = 42 / 225, SY = KA * SX * RA;
  const XV = 218, XA1 = 261;
  // 오른쪽 그래프: 카드의 네 점 (R, I) = (1, 6) (2, 3) (3, 2) (6, 1) 에서 읽은 눈금. 1 Ω = 39 pt, 1 A = 16 pt
  const PX = 427, RX = 39, RY = 16, VFIX = 6;
  const T = { v0: 0.15, v1: 1.6, ext: 2.8, b: 3.2, pan0: 4.3, pan1: 5.1, r0: 5.2, r1: 5.7, r2: 6.85, r3: 7.6,
    out0: 8.75, out1: 9.5, swap: 9.0, form: 9.8, band: 10.1, end: 11.8 };
  let S = null;

  Motion.scene({
    id: 'e07', duration: T.end, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      // ── 그림 구역
      R('lineA0', [160, 348, 167, 356], { hide: true, filter: o => isPath(o) && o.stroke === '#345f8b' && o.sw === 1.8 });
      R('lineB', [175, 383, 182, 389], { filter: o => isPath(o) && o.stroke === '#3f7a62' });
      R('sameV', [216, 360, 220, 368], { filter: o => isPath(o) && o.stroke === '#6a767c' });
      R('curve0', [560, 348, 567, 354], { hide: true, filter: o => isPath(o) && o.stroke === '#345f8b' && o.sw === 1.9 });
      const pt = o => isPath(o) && (o.fill === '#345f8b' || (o.stroke === '#345f8b' && o.sw === 1));
      [[466, 311], [505, 359], [544, 375], [661, 391]].forEach((p, i) => R('p' + i, [p[0] - 2, p[1] - 2, p[0] + 2, p[1] + 2], { filter: pt }));
      M.autoText();
      // 글줄을 왼쪽 위 좌표로 찾는다(같은 글자가 여러 줄에 있어서)
      const at = (x, y) => {
        const r = Object.values(M.R).find(q => q.auto && Math.abs(q.rect[0] - x) < 2 && Math.abs(q.rect[1] - y) < 2);
        if (!r) throw new Error('글줄 없음: ' + x + ',' + y);
        return r;
      };

      // ── 나타나는 때
      M.keep(at(28, 277), at(292, 418), at(48, 417), at(391, 277), at(668, 418));   // 축 이름과 0
      show(at(28, 214), 0.3, 0.5); show(at(28, 250.2), 0.9, 0.7);
      show('sameV', T.v1 + 1.0, 0.2, 'fade');
      show(at(268, 292.4), T.ext + 0.25, 0.15);
      show('lineB', T.b, 0.5, 'draw'); show(at(301, 355.4), T.b + 0.4, 0.15);
      show(at(180, 417.8), T.b + 0.6, 0.3);
      show(at(390, 214), T.pan1 - 0.25, 0.5); show(at(390, 249.4), T.pan1 + 0.2, 0.5);
      show('p0', T.r0 + 0.12, 0.12, 'fade'); show('p1', T.r1 + 0.7, 0.12, 'fade'); show('p2', T.r2 + 0.45, 0.12, 'fade'); show('p3', T.r3 + 0.8, 0.12, 'fade');
      show(at(523, 306.4), T.r1 + 0.75, 0.45);
      show(at(538, 337.2), T.r3 + 0.7, 0.4);
      show(at(35, 127.8), T.form, 0.35);
      M.writeRest(T.out0 + 0.1, T.form + 0.2);
      show('lineA0', T.swap, 0.15, 'fade'); show('curve0', T.swap, 0.15, 'fade');

      M.camera([{ t: 0, v: [184.5, 334, 345] }, { t: T.pan0, v: [184.5, 334, 345] }, { t: T.pan1, v: [548.5, 334, 345] },
        { t: T.out0, v: [548.5, 334, 345] }, { t: T.out1, v: M.FULL }]);

      // ── 다시 그리는 요소
      S = {};
      const dashed = { fill: 'none', stroke: '#6a767c', 'stroke-width': 0.9, 'stroke-dasharray': '3 4', 'stroke-linecap': 'round' };
      const gL = S.gL = M.el('g', {});
      S.ghost = M.el('g', {}, gL);
      const x2 = OX + SX * 2, y2 = OY - SY * 2 / RA;
      M.el('path', Object.assign({ d: `M${OX} ${y2.toFixed(2)}H${x2}V${OY}` }, dashed), S.ghost);
      S.guideA = M.el('path', dashed, gL);
      S.guideB = M.el('path', Object.assign({ d: `M${OX} ${(OY - KB * (XV - OX)).toFixed(2)}H${XV}` }, dashed), gL);
      S.lineA = M.el('path', { fill: 'none', stroke: '#345f8b', 'stroke-width': 1.8, 'stroke-linecap': 'round' });
      M.el('circle', { cx: x2, cy: y2.toFixed(2), r: 2.8, fill: '#fffcf7', stroke: '#345f8b', 'stroke-width': 1.2 }, S.ghost);
      const gL2 = S.gL2 = M.el('g', {});
      S.dotB = M.el('circle', { cx: XV, cy: (OY - KB * (XV - OX)).toFixed(2), r: 0, fill: '#3f7a62' }, gL2);
      S.dotA = M.el('circle', { r: 3.8, fill: '#345f8b' }, gL2);

      const gR = S.gR = M.el('g', {});
      S.guideR = M.el('path', dashed, gR);
      S.curve = M.el('path', { fill: 'none', stroke: '#345f8b', 'stroke-width': 1.9, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      S.dotR = M.el('circle', { r: 0, fill: '#345f8b' });

      // ── "I = V ÷ R" 의 노란 띠: 높이가 커서 틀이 형광펜 띠로 알아보지 못한다. 여기서 직접 왼쪽부터 긋는다
      const band = M.els.find(o => o.fill === '#ffe889');
      const bb = band.el.getBBox();
      const cp = M.el('clipPath', { id: 'e07wipe', clipPathUnits: 'userSpaceOnUse' }, M.card.querySelector('defs'));
      S.wipe = M.el('rect', { x: bb.x - 1, y: bb.y - 2, width: 0, height: bb.height + 4 }, cp);
      S.wipeW = bb.width + 2;
      band.el.setAttribute('clip-path', 'url(#e07wipe)');

      M.hud.innerHTML =
        '<div class="chip" id="vChip"><span>전압</span><b id="vV"></b><span>V</span><span class="to">→</span><span>전류</span><b id="vI"></b><span>A</span></div>' +
        '<div class="chip" id="rChip"><span>저항</span><b id="rR"></b><span>Ω</span><span class="to">→</span><span>전류</span><b id="rI"></b><span>A</span></div>';
      const $ = id => document.getElementById(id);
      S.vChip = $('vChip'); S.vV = $('vV'); S.vI = $('vI'); S.rChip = $('rChip'); S.rR = $('rR'); S.rI = $('rI');
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const swap = 1 - prog(t, T.swap + 0.15, 0.15), fade = 1 - prog(t, T.out0, 0.5);

      // ── R 일정(2 Ω): 전압을 올리면 I = V ÷ R 인 점이 직선을 따라 올라간다
      const V = 2 * prog(t, T.v0, 1.0, ease.io) + 2 * prog(t, T.v1, 1.0, ease.io), I = V / RA;
      const x = OX + SX * V, y = OY - SY * I;
      const xe = x + (XA1 - XV) * prog(t, T.ext, 0.3, ease.io);   // 4 V 에 닿은 뒤 직선을 카드의 끝까지 마저 긋는다
      S.lineA.setAttribute('d', `M${OX} ${OY}L${xe.toFixed(2)} ${(OY - KA * (xe - OX)).toFixed(2)}`);
      S.lineA.style.opacity = (V > 0.001 ? 1 : 0) * swap;
      S.dotA.setAttribute('cx', x.toFixed(2)); S.dotA.setAttribute('cy', y.toFixed(2));
      S.guideA.setAttribute('d', `M${OX} ${y.toFixed(2)}H${x.toFixed(2)}V${OY}`);
      S.guideA.style.opacity = clamp(V / 0.4);
      S.ghost.style.opacity = prog(t, T.v0 + 1.0, 0.12);
      S.guideB.style.opacity = prog(t, T.b + 0.55, 0.2);
      S.dotB.setAttribute('r', (3.8 * ease.back(prog(t, T.b + 0.5, 0.25))).toFixed(2));
      S.gL.style.opacity = S.gL2.style.opacity = fade;

      // ── V 일정(6 V): 저항을 1 → 2 → 3 → 6 Ω 으로 바꾸면 I = V ÷ R 인 점이 곡선을 그린다
      const Rv = 1 + prog(t, T.r1, 0.7, ease.io) + prog(t, T.r2, 0.45, ease.io) + 3 * prog(t, T.r3, 0.8, ease.io), Iv = VFIX / Rv;
      const rx = PX + RX * Rv, ry = OY - RY * Iv;
      let d = '';
      for (let r = 1; r < Rv; r += 0.04) d += (d ? 'L' : 'M') + (PX + RX * r).toFixed(2) + ' ' + (OY - RY * VFIX / r).toFixed(2);
      d += (d ? 'L' : 'M') + rx.toFixed(2) + ' ' + ry.toFixed(2);
      S.curve.setAttribute('d', d);
      S.curve.style.opacity = (Rv > 1.001 ? 1 : 0) * swap;
      S.dotR.setAttribute('cx', rx.toFixed(2)); S.dotR.setAttribute('cy', ry.toFixed(2));
      S.dotR.setAttribute('r', (3.8 * ease.back(prog(t, T.r0, 0.25))).toFixed(2));
      S.dotR.style.opacity = fade;
      S.guideR.setAttribute('d', `M${PX} ${ry.toFixed(2)}H${rx.toFixed(2)}V${OY}`);
      S.gR.style.opacity = prog(t, T.r0 + 0.1, 0.2) * fade;

      S.wipe.setAttribute('width', (S.wipeW * prog(t, T.band, 0.5, ease.io)).toFixed(2));

      // ── 표시 칸
      S.vV.textContent = V.toFixed(1); S.vI.textContent = I.toFixed(1);
      S.rR.textContent = Rv.toFixed(1); S.rI.textContent = Iv.toFixed(1);
      S.vChip.style.opacity = prog(t, 0.1, 0.2) * (1 - prog(t, T.pan0 - 0.15, 0.3));
      S.rChip.style.opacity = prog(t, T.pan1 - 0.05, 0.25) * (1 - prog(t, T.out0 - 0.1, 0.3));
    }
  });
})();
