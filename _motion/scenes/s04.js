/* 별과 우주 4쪽 · 별까지의 거리와 보이는 밝기 (분무기) */
(function () {
  // 분무기 입구, 그리고 거리 D0 에서 퍼진 단면의 반쪽 크기(카드 그림의 비스듬한 네모와 같다)
  const NL = [107.3, 312.1], NR = [459.3, 312.1], D0 = 80.1, HU = [10.1, 2.88], HV = 12.85;
  const DPL = 80.1, DPR = 163.0;                 // 종이까지의 거리: 오른쪽이 약 2배
  const PUFF_L = [0.45, 0.95, 1.45, 1.95], PUFF_R = [4.1, 4.6, 5.1, 5.6];
  const T = { pan0: 3.1, pan1: 3.9, out0: 6.6, out1: 7.4, swap: 10.5 };
  const LAT = [-0.75, -0.25, 0.25, 0.75];
  let S = null;

  const at = (n, D, a, b) => [n[0] + D + a * HU[0] * D / D0, n[1] + a * HU[1] * D / D0 + b * HV * D / D0];

  function makeSide(M, n, dp, puffs, seed) {
    const rnd = M.rng(seed), drops = [], mist = [], g = M.el('g', {});
    puffs.forEach(tau => {
      for (const a0 of LAT) for (const b0 of LAT) {
        const a = a0 + (rnd() - 0.5) * 0.24, b = b0 + (rnd() - 0.5) * 0.24, v = 235 * (0.95 + rnd() * 0.1), t0 = tau + rnd() * 0.1;
        const hit = Math.abs(a) * dp / D0 <= 1 && Math.abs(b) * dp / D0 <= 1;
        drops.push({ a, b, v, t0, hit, ta: t0 + dp / v, el: M.el('circle', { r: 1.5, fill: '#287cab' }, g) });
      }
      for (let i = 0; i < 26; i++) {
        mist.push({ a: rnd() * 2 - 1, b: rnd() * 2 - 1, v: 150 + rnd() * 130, t0: tau + rnd() * 0.06, life: 0.25 + rnd() * 0.25,
          el: M.el('circle', { r: (0.45 + rnd() * 0.4).toFixed(2), fill: '#88b6d3' }, g) });
      }
    });
    return { n, dp, puffs, drops, mist, g };
  }

  function drawSide(M, side, t, fade) {
    let count = 0;
    for (const d of side.drops) {
      const age = t - d.t0;
      if (age < 0) { d.el.style.opacity = 0; continue; }
      let D = d.v * age, op = 0.92;
      if (d.hit && D >= side.dp) { D = side.dp; count++; op = 1; }
      else if (D > side.dp) op = 0.92 * (1 - M.clamp((D - side.dp - 8) / 37));
      const p = at(side.n, D, d.a, d.b);
      d.el.setAttribute('cx', p[0].toFixed(2)); d.el.setAttribute('cy', p[1].toFixed(2));
      d.el.style.opacity = op * fade;
    }
    for (const m of side.mist) {
      const age = t - m.t0;
      if (age < 0 || age > m.life) { m.el.style.opacity = 0; continue; }
      const p = at(side.n, m.v * age, m.a, m.b);
      m.el.setAttribute('cx', p[0].toFixed(2)); m.el.setAttribute('cy', p[1].toFixed(2));
      m.el.style.opacity = 0.6 * (1 - age / m.life) * (1 - M.clamp((m.v * age - 0.7 * side.dp) / (0.22 * side.dp)));
    }
    return count;
  }

  Motion.scene({
    id: 's04', duration: 12, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path', isUse = o => o.tag === 'use';
      const band = o => isUse(o) || o.fill === '#f8c59e';
      // ── 글 구역
      R('badge', [28, 38, 90, 93]); R('chapter', [108, 17, 168, 41]); R('title', [106, 52, 380, 98]);
      R('top1', [26, 122, 312, 150], { big: true, filter: band }); R('top2', [26, 152, 713, 182], { big: true, filter: band });
      R('top3', [26, 185, 382, 212]); R('top4', [26, 213, 397, 240]);
      R('headSp', [26, 240, 197, 266]); R('subSp', [333, 243, 541, 265]);
      R('LlblPaper', [152, 349, 223, 365]); R('Lcap', [131, 366, 261, 384]);
      R('RlblOut', [515, 267, 588, 283]); R('RlblPaper', [586, 349, 658, 365]); R('Rcap', [485, 366, 611, 384]);
      R('sent', [26, 385, 378, 408]); R('hr', [26, 409, 718, 413], { big: true, filter: o => o.stroke === '#8e4c48' });
      R('lightHead', [26, 417, 198, 436]);
      // ── 분무기 그림
      const cone = o => isPath(o) && (o.fill === '#f6fbfe' || o.stroke === '#88b6d3' || o.stroke === '#d5e6f1');
      R('Lcone', [106, 294, 199, 330], { filter: cone }); R('Rcone', [458, 279, 644, 345], { filter: cone });
      R('Lsect', [175, 294, 199, 330], { filter: o => isPath(o) && (o.fill === '#eaf5fb' || o.stroke === '#9bc5dd') });
      R('Rsect', [600, 279, 644, 345], { filter: o => isPath(o) && (o.fill === '#eaf5fb' || o.stroke === '#9bc5dd') });
      R('Ldots', [176, 297, 198, 327], { hide: true, filter: o => isPath(o) && (o.fill === '#287cab' || o.stroke === '#287cab') });
      R('Rdots', [603, 285, 641, 339], { hide: true, filter: o => isPath(o) && (o.fill === '#287cab' || o.stroke === '#287cab') });
      R('RptrLine', [594, 279, 639, 299], { filter: o => isPath(o) && o.stroke === '#325579' && o.sw < 0.6 });
      // ── 빛 그림과 표
      R('sun', [33, 444, 60, 470]); R('rays', [50, 432, 224, 489], { filter: o => isPath(o) && o.stroke === '#f8c59e' });
      R('tick1', [99, 489, 102, 496]); R('tick2', [153, 489, 155, 496]); R('tick3', [207, 489, 209, 496]);
      R('scr1', [94, 447, 106, 469]); R('scr2', [143, 440, 165, 479]); R('scr3', [192, 432, 223, 489]);
      R('axis', [44, 490, 230, 497], { filter: isPath }); R('lightNote', [26, 491, 150, 511], { filter: isUse });
      R('tblHead', [281, 418, 309, 487]); R('tblDiv', [261, 419, 265, 507], { filter: isPath });
      R('col1', [389, 417, 416, 488]); R('col2', [502, 417, 548, 488]); R('col3', [626, 417, 670, 488]);
      R('example', [281, 489, 536, 511]); R('concl', [26, 512, 714, 540], { big: true, filter: band });

      // ── 나타나는 때
      show('headSp', 0.1, 0.5); show('LlblPaper', 0.2, 0.3);
      show('Lcone', PUFF_L[0], 0.3, 'fade'); show('Lsect', PUFF_L[0] + 0.3, 0.2, 'fade');
      show('Lcap', 2.3, 0.5);
      show('RlblPaper', 3.95, 0.3);
      show('Rcone', PUFF_R[0], 0.45, 'fade'); show('Rsect', PUFF_R[0] + 0.6, 0.25, 'fade');
      show('RptrLine', 4.95, 0.25, 'fade'); show('RlblOut', 5.0, 0.4); show('Rcap', 5.9, 0.5);
      show('badge', 6.8, 0.2); show('chapter', 6.85, 0.3); show('title', 6.9, 0.5);
      show('top1', 7.0, 0.5); show('top2', 7.2, 0.6); show('top3', 7.4, 0.5); show('top4', 7.55, 0.5); show('subSp', 7.3, 0.5);
      show('sent', 7.5, 0.6); show('hr', 7.8, 0.4, 'draw');
      show('lightHead', 7.95, 0.4); show('sun', 8.0, 0.2, 'fade'); show('rays', 8.1, 0.6, 'draw');
      show('axis', 8.1, 0.5, 'draw'); show('tblHead', 8.15, 0.3); show('tblDiv', 8.15, 0.3, 'fade');
      show('scr1', 8.3, 0.18, 'fade'); show('tick1', 8.3, 0.18, 'fade'); show('col1', 8.35, 0.3);
      show('scr2', 8.6, 0.18, 'fade'); show('tick2', 8.6, 0.18, 'fade'); show('col2', 8.65, 0.3);
      show('scr3', 8.9, 0.18, 'fade'); show('tick3', 8.9, 0.18, 'fade'); show('col3', 8.95, 0.3);
      show('lightNote', 9.2, 0.35); show('example', 9.4, 0.55); show('concl', 9.9, 0.8);
      show('Ldots', T.swap, 0.3, 'fade'); show('Rdots', T.swap, 0.3, 'fade');

      M.camera([{ t: 0, v: [141, 333, 236] }, { t: T.pan0, v: [141, 333, 236] }, { t: T.pan1, v: [550, 305, 264] },
        { t: T.out0, v: [550, 305, 264] }, { t: T.out1, v: [372.05, 297.64, 744.095] }]);

      S = { L: makeSide(M, NL, DPL, PUFF_L, 11), R: makeSide(M, NR, DPR, PUFF_R, 29) };
      const txt = { 'font-size': 21, fill: '#b45834' };
      S.cntL = M.el('text', Object.assign({ x: 205, y: 319.5 }, txt));
      S.cntR = M.el('text', Object.assign({ x: 648.5, y: 319.5 }, txt));

      M.hud.innerHTML = '<div class="chip" id="puff"><span>뿌린 횟수</span><b id="puffN">0</b><span>번</span></div>';
      S.chip = document.getElementById('puff'); S.chipN = document.getElementById('puffN');
    },

    frame(M, t) {
      const { prog } = M;
      const fade = 1 - prog(t, T.swap, 0.3);
      const nL = drawSide(M, S.L, t, fade), nR = drawSide(M, S.R, t, fade);
      S.cntL.textContent = nL + '개'; S.cntL.style.opacity = (nL > 0 ? 1 : 0) * fade;
      S.cntR.textContent = nR + '개'; S.cntR.style.opacity = (nR > 0 ? 1 : 0) * fade;
      const right = t >= (T.pan0 + T.pan1) / 2;
      const n = (right ? PUFF_R : PUFF_L).filter(x => x <= t).length;
      S.chipN.textContent = n;
      const last = (right ? PUFF_R : PUFF_L).filter(x => x <= t).pop();
      const bump = last == null ? 0 : 1 - prog(t, last, 0.22);
      S.chip.style.transform = `translateX(-50%) scale(${(1 + 0.07 * bump).toFixed(3)})`;
      S.chip.style.opacity = prog(t, 0.1, 0.2) * (1 - prog(t, T.out0 - 0.1, 0.3));
    }
  });
})();
