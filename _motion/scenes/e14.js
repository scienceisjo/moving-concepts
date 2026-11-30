/* 전기와 자기 14쪽 · 코일이 받는 힘과 오른손바닥 규칙 */
(function () {
  // 손을 뒤집는 축: 전류(엄지)를 뒤집을 때는 세로축 x=CX, 자기장(네 손가락)을 뒤집을 때는 가로축 y=CY(전류 화살표 높이)
  const CX = 220, CY = 293.9;
  // 뒤집는 때: 전류만 반대 → 둘 다 반대 → 자기장만 반대 → 처음으로
  const FL = { i1: 1.8, b1: 2.7, i2: 3.9, b2: 4.8, dur: 0.45 };
  const T = { pan0: 5.6, pan1: 6.35, rep: 6.65, att: 7.45, back: 8.45, out0: 8.3, out1: 9.1, band: 10.2, swap: 11.6 };
  const PALM = [186.3, 318.6], FV = [-54.6, 52];        // 힘 화살표: 손바닥 가운데에서 앞쪽(그림에서는 왼쪽 아래)으로
  const PUSH = 6;
  let S = null;

  Motion.scene({
    id: 'e14', duration: 12, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path', isUse = o => o.tag === 'use';
      // ── 손 그림: 원본은 숨기고 사본을 뒤집는다
      R('hand0', [138, 208, 267, 382], { hide: true, filter: o => isPath(o) && (o.fill === '#fff9ef' || o.stroke === '#252d31') });
      R('crease0', [150, 290, 220, 370], { hide: true, filter: o => isPath(o) && o.stroke === '#6a767c' });
      R('B0', [115, 208, 127, 299], { hide: true, filter: o => isPath(o) && o.stroke === '#345f8b' });
      R('I0', [255, 288, 302, 300], { hide: true, filter: o => isPath(o) && o.stroke === '#a44c44' });
      R('F0', [129, 316, 189, 373], { hide: true, filter: o => isPath(o) && o.stroke === '#3f7a62' });
      R('lblB', [39, 203, 90, 229], { filter: isUse }); R('lblI', [303, 279, 334, 305], { filter: isUse }); R('lblF', [30, 360, 138, 386], { filter: isUse });
      // ── 자석과 코일(위: 같은 극, 아래: 다른 극)
      R('mag1', [420, 231, 509, 267], { hide: true }); R('coil1', [617, 214, 694, 284], { hide: true });
      R('mag2', [420, 335, 509, 371], { hide: true }); R('coil2', [617, 318, 694, 388], { hide: true });
      R('arrT', [515, 244, 607, 254], { filter: o => isPath(o) && o.stroke === '#3f7a62' });
      R('arrB', [515, 348, 607, 358], { filter: o => isPath(o) && o.stroke === '#3f7a62' });
      M.autoText();

      // ── 나타나는 때
      M.keep('힘의 방향');
      show('lblB', 0.3, 0.25); show('lblI', 0.7, 0.2); show('lblF', 1.1, 0.4);
      M.showText('엄지 = 전류', 1.2, 0.5);
      M.showText('코일과 자석의', 5.85, 0.45);
      show('arrT', 6.45, 0.3, 'draw'); M.showText('같은 극', 6.8, 0.5);
      show('arrB', 7.25, 0.3, 'draw'); M.showText('다른 극', 7.6, 0.5);
      M.writeRest(8.85, 10.15);
      ['hand0', 'crease0', 'B0', 'I0', 'F0', 'mag1', 'coil1', 'mag2', 'coil2'].forEach(n => show(n, T.swap, 0.15, 'fade'));

      M.camera([{ t: 0, v: [190, 311, 356] }, { t: T.pan0, v: [190, 311, 356] }, { t: T.pan1, v: [553, 311, 356] },
        { t: T.out0, v: [553, 311, 356] }, { t: T.out1, v: M.FULL }]);

      // ── 다시 그리는 것
      S = {};
      const copy = (name, parent) => {
        const g = M.el('g', {}, parent);
        M.R[name].list.forEach(o => { const c = o.el.cloneNode(true); c.style.opacity = ''; g.appendChild(c); });
        return g;
      };
      S.all = M.el('g', {});
      S.hand = M.el('g', {}, S.all);
      copy('hand0', S.hand);
      S.crease = copy('crease0', S.hand);
      // 손등일 때 보이는 손톱
      S.nails = M.el('g', { fill: 'none', stroke: '#6a767c', 'stroke-width': 0.85, 'stroke-linejoin': 'round' }, S.hand);
      [[147.9, 255.2, 7, 9.6, 0], [167.5, 231, 7.8, 11, 0], [185.7, 219.4, 8, 11.2, 0], [206.5, 232.9, 7.8, 11, 0], [255.6, 283.6, 6.6, 9.4, 55]].forEach(([x, y, w, h, a]) =>
        M.el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: w * 0.42, transform: `translate(${x},${y}) rotate(${a})` }, S.nails));
      const arr = (color, sw, parent) => M.el('path', { fill: 'none', stroke: color, 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, parent);
      S.I = arr('#a44c44', 1.95, S.hand);
      S.B = arr('#345f8b', 1.95, S.all);
      S.F = arr('#3f7a62', 3.25, S.all);
      S.lblI2 = copy('lblI', S.all);                      // 엄지가 왼쪽으로 갔을 때 쓰는 '전류' 이름표
      S.lblI2.setAttribute('transform', 'translate(-166.5,-22)');

      S.mag1 = copy('mag1'); S.coil1 = copy('coil1'); S.mag2 = copy('mag2'); S.coil2 = copy('coil2');
      S.band = M.bandBehind('둘 다 반대', '#b0e98d');

      const item = (id, name, d) => `<span class="it" id="${id}"><span>${name}</span><svg viewBox="0 0 44 44"><path d="${d}"/></svg><small>반대</small></span>`;
      M.hud.innerHTML = '<div class="chip" id="ruleChip">' +
        item('cB', '자기장', 'M22 40V5M11 17L22 5L33 17') + item('cI', '전류', 'M4 22H39M27 11L39 22L27 33') + item('cF', '힘', 'M36 8L8 36M8 21V36H23') + '</div>';
      S.chip = document.getElementById('ruleChip');
      S.ci = ['cB', 'cI', 'cF'].map(id => { const e = document.getElementById(id); return { svg: e.querySelector('svg'), tag: e.querySelector('small') }; });
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const flip = t0 => Math.cos(Math.PI * prog(t, t0, FL.dur, ease.io));
      const sx = flip(FL.i1) * flip(FL.i2), sy = flip(FL.b1) * flip(FL.b2);   // +1 원래, -1 반대
      const f = sx * sy;                                                      // 힘: 하나만 반대면 -1, 둘 다 반대면 +1
      const sw = 1 - prog(t, T.swap, 0.15);
      S.all.style.opacity = sw;

      // ── 손: 엄지 = 전류, 네 손가락 = 자기장이 되도록 뒤집힌다
      S.hand.setAttribute('transform', `translate(${CX},${CY}) scale(${sx.toFixed(4)},${sy.toFixed(4)}) translate(${-CX},${-CY})`);
      S.crease.style.opacity = f > 0 ? 1 : 0; S.nails.style.opacity = f > 0 ? 0 : 1;

      const arrow = (el, x0, y0, x1, y1, head) => {
        const len = Math.hypot(x1 - x0, y1 - y0);
        el.setAttribute('d', M.arrowD(x0, y0, x1, y1, Math.min(head, len * 0.55), 0.48));
        el.style.opacity = clamp(len / 9 - 0.4);
      };
      const gI = prog(t, 0.55, 0.3, ease.out), gB = prog(t, 0.15, 0.35, ease.out), gF = prog(t, 0.95, 0.35, ease.out);
      arrow(S.I, 257.8, 293.9, 257.8 + 41.6 * gI, 293.9, 7.78);              // 손과 함께 뒤집힌다
      const b = sy * (gB * 85.8) / 2, bt = gB < 1 ? 296.5 - 42.9 * gB : 253.6;
      arrow(S.B, 121.3, bt + b, 121.3, bt - b, 7.78);
      const px = CX + sx * (PALM[0] - CX), py = CY + sy * (PALM[1] - CY), k = f * gF;
      arrow(S.F, px, py, px + FV[0] * k, py + FV[1] * k, 10.4);

      // 이름표: '전류'는 엄지 옆에, '힘: 손바닥 앞쪽'은 처음 자세일 때만
      const mul = (name, a) => { for (const o of M.R[name].list) o.el.style.opacity = (parseFloat(o.el.style.opacity) || 0) * a; };
      mul('lblI', clamp(sx * 3 - 1.5)); S.lblI2.style.opacity = clamp(-sx * 3 - 1.5);
      mul('lblF', clamp(Math.min(sx, sy) * 3 - 1.5));

      // ── 오른쪽: 같은 극은 밀려나고 다른 극은 끌려온다. 줌 아웃하며 제자리로
      const back = 1 - prog(t, T.back, 0.6, ease.io);
      const d1 = PUSH * prog(t, T.rep, 0.4, ease.out) * back, d2 = PUSH * prog(t, T.att, 0.4, ease.out) * back;
      S.mag1.setAttribute('transform', `translate(${(-d1).toFixed(2)},0)`); S.coil1.setAttribute('transform', `translate(${d1.toFixed(2)},0)`);
      S.mag2.setAttribute('transform', `translate(${d2.toFixed(2)},0)`); S.coil2.setAttribute('transform', `translate(${(-d2).toFixed(2)},0)`);
      [S.mag1, S.coil1, S.mag2, S.coil2].forEach(g => { g.style.opacity = sw; });

      S.band.set(prog(t, T.band, 0.5, ease.io));

      // ── 표시 칸: 자기장·전류·힘의 방향
      [sy, sx, f].forEach((s, i) => {
        S.ci[i].svg.style.transform = i === 0 ? `scaleY(${s.toFixed(3)})` : i === 1 ? `scaleX(${s.toFixed(3)})` : `scale(${s.toFixed(3)})`;
        S.ci[i].tag.style.opacity = clamp(-s * 4 - 2);
      });
      S.chip.style.opacity = prog(t, 1.4, 0.25) * (1 - prog(t, T.pan0 - 0.2, 0.25));
    }
  });
})();
