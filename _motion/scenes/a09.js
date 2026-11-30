/* 동물과 에너지 9쪽 · 심장의 구조
   두 번 뛴다. 한 번 뛸 때마다
   ① 심방 수축: 심방이 오므라들고 심방·심실 사이 판막이 열린 채 혈액이 심실로 내려간다.
   ② 심실 수축: 심실이 오므라들고 심방·심실 사이 판막은 닫히고 심실·동맥 사이 판막이 열려 혈액이 동맥으로 나간다.
      (그동안 정맥에서 심방으로 다음 혈액이 들어온다)
   ③ 이완: 동맥 쪽 판막이 닫히고 심방·심실 사이 판막이 다시 열린다.
   오른쪽 심장(그림 왼쪽): 대정맥 → 우심방 → 우심실 → 폐동맥, 왼쪽 심장(그림 오른쪽): 폐정맥 → 좌심방 → 좌심실 → 대동맥. 좌우가 함께 뛴다.
   덧그리는 그림은 카드 px(900×720) 좌표로 그리고 묶음에 0.75 를 곱해 pt 로 바꾼다. 끝 장면은 카드와 같다. */
(function () {
  const K = 0.75;
  const POOR = '#404a77', RICH = '#bd4c53', VAL = '#b8862b';
  const C = [0.7, 3.3], AS = 0.8, VS = 1.9, P = 2.6;       // 박동 시작, 한 박동 안에서 심실 수축 시작·끝, 한 박동 길이
  const T = { fill0: [0.0, 0.62], out: [6.05, 6.85], swap: 6.95 };
  // 판막 잎(카드 px): 열림 = 카드 그림, 닫힘 = 가운데에서 맞닿음
  const AV = [[138, 182, 344], [324, 368, 348]];
  const SL = [[223, 324], [278, 324]];
  // 혈액 알갱이의 길(카드 px)
  const SIDES = [
    { col: POOR, fill: '#b9bfdf',
      vein: [[40, 300], [104, 300]], atr: [[130, 318], [150, 309], [172, 318], [158, 327]],
      av: [[160, 338], [160, 356]], ven: [[140, 382], [172, 372], [204, 386], [150, 402]],
      art: [[214, 372], [223, 352], [223, 232], [217, 215], [203, 210], [66, 210]] },
    { col: RICH, fill: '#efb3b6',
      vein: [[462, 300], [394, 300]], atr: [[330, 318], [352, 310], [372, 319], [342, 327]],
      av: [[346, 340], [346, 362]], ven: [[300, 382], [330, 374], [356, 392], [288, 404]],
      art: [[284, 380], [278, 360], [278, 218], [285, 201], [300, 194], [408, 194], [423, 200], [430, 216], [430, 244]] }
  ];
  let S = null;

  function poly(pts) {
    const L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return {
      len: L[L.length - 1],
      at(s) {
        s = Math.max(0, Math.min(L[L.length - 1], s));
        let i = 1; while (i < L.length - 1 && s > L[i]) i++;
        const u = (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1);
        return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u];
      }
    };
  }
  // 원본 도형을 제자리에서 오므렸다 펴기: transform 만 바꾸고, 쉴 때는 원래 값으로 되돌린다
  function inPlace(M, name) {
    const probe = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    M.card.appendChild(probe);
    const Pm = probe.getScreenCTM().inverse();
    const out = M.R[name].list.map(o => {
      const orig = o.el.getAttribute('transform');
      const F = DOMMatrix.fromMatrix(Pm.multiply(o.el.getScreenCTM()));
      const tb = o.el.transform.baseVal.consolidate();
      const Tm = tb ? DOMMatrix.fromMatrix(tb.matrix) : new DOMMatrix();
      return { el: o.el, orig, F, Finv: F.inverse(), Tm };
    });
    probe.remove();
    return out;
  }
  function squeeze(list, cx, cy, sx, sy) {
    list.forEach(q => {
      if (Math.abs(sx - 1) < 1e-5 && Math.abs(sy - 1) < 1e-5) {
        if (q.orig == null) q.el.removeAttribute('transform'); else q.el.setAttribute('transform', q.orig);
        return;
      }
      const Sm = new DOMMatrix().translate(cx, cy).scale(sx, sy).translate(-cx, -cy);
      const m = q.Tm.multiply(q.Finv).multiply(Sm).multiply(q.F);
      q.el.setAttribute('transform', `matrix(${m.a},${m.b},${m.c},${m.d},${m.e},${m.f})`);
    });
  }
  const sm = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };

  Motion.scene({
    id: 'a09', duration: 8.0, fps: 30,

    setup(M) {
      const R = M.region, isP = o => o.tag === 'path';
      const muscle = o => o.fill === '#e9a091' || o.stroke === '#894833';
      const cav = o => (o.fill === '#dde2f0' || o.fill === '#f8dcd8') && !o.hasStroke;
      R('atrR', [75, 195, 152, 257], { filter: o => isP(o) && (muscle(o) || cav(o)) && o.w < 80 && o.h < 70 });
      R('atrL', [222, 195, 300, 257], { filter: o => isP(o) && (muscle(o) || cav(o)) && o.w < 80 && o.h < 70 });
      R('vent', [70, 258, 310, 390], { filter: o => isP(o) && (muscle(o) || cav(o)) && o.w > 60 });
      R('valves', [95, 235, 285, 290], { hide: true, filter: o => isP(o) && o.stroke === VAL });
      M.autoText({ badge: false });
      M.show('valves', T.swap, 0.1, 'fade');

      const V1 = [190, 262, 336];
      M.camera([{ t: 0, v: V1 }, { t: T.out[0], v: V1 }, { t: T.out[1], v: M.FULL }]);

      S = { atr: [inPlace(M, 'atrR'), inPlace(M, 'atrL')], vent: inPlace(M, 'vent') };
      S.g = M.el('g', { transform: `scale(${K})` });
      const g = S.g, line = { fill: 'none', stroke: VAL, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      S.av = AV.map(() => [0, 1].map(() => M.el('path', Object.assign({ 'stroke-width': 3.2 }, line), g)));
      S.sl = SL.map(() => [0, 1].map(() => M.el('path', Object.assign({ 'stroke-width': 2.8 }, line), g)));
      // 혈액 알갱이: 박동마다 한 무리(네 알갱이)씩
      S.parts = [];
      SIDES.forEach((sd, k) => {
        for (let b = 0; b < 2; b++) for (let j = 0; j < 4; j++) {
          S.parts.push({
            k, b, j,
            p1: poly([...sd.vein, sd.atr[j]]), p2: poly([sd.atr[j], ...sd.av, sd.ven[j]]), p3: poly([sd.ven[j], ...sd.art]),
            el: M.el('circle', { r: 4.2, fill: sd.fill, stroke: sd.col, 'stroke-width': 1.3 }, g)
          });
        }
      });
      M.hud.innerHTML = '<div class="chip" id="a09c"><i id="a09d"></i><b id="a09t">이완</b></div>';
      S.chip = document.getElementById('a09c'); S.txt = document.getElementById('a09t'); S.dot = document.getElementById('a09d');
    },

    frame(M, t) {
      const { lerp, clamp, ease } = M;
      const live = t < T.swap;
      S.g.style.opacity = t < T.swap + 0.1 ? 1 : 0;
      // 지금 몇 번째 박동의 어느 단계인가
      let c = -1, ph = -1;
      C.forEach((c0, i) => { if (t >= c0 && t < c0 + P) { c = i; ph = t - c0; } });
      const inAS = ph >= 0 && ph < AS, inVS = ph >= AS && ph < VS;
      const sqA = inAS ? Math.sin(Math.PI * ph / AS) : 0;
      const sqV = inVS ? Math.sin(Math.PI * (ph - AS) / (VS - AS)) : 0;
      // 판막: 심방·심실 사이는 심실 수축 때만 닫힘, 심실·동맥 사이는 심실 수축 때만 열림
      let shut = 0, open = 0;
      if (ph >= 0) {
        shut = ph < AS ? 0 : (ph < VS ? sm((ph - AS) / 0.12) : 1 - sm((ph - VS) / 0.18));
        open = ph < AS + 0.08 ? 0 : (ph < VS ? sm((ph - AS - 0.08) / 0.14) : 1 - sm((ph - VS) / 0.14));
      }
      if (!live) { shut = 0; open = 0; }
      S.atr.forEach((list, i) => squeeze(list, i ? 261 : 114, 253.5, 1 - 0.035 * sqA, 1 - 0.09 * sqA));
      squeeze(S.vent, 187.5, 256.5, 1 - 0.04 * sqV, 1 - 0.075 * sqV);

      const f2 = p => p[0].toFixed(2) + ' ' + p[1].toFixed(2);
      AV.forEach(([x0, x1, y], i) => {
        const half = (x1 - x0) / 2;
        [[x0, 1], [x1, -1]].forEach(([ax, sgn], j) => {
          const P0 = [ax, y];
          const op = [[2, 12], [6, 22], [11, 28]], cl = [[half * 0.35, 4], [half * 0.7, 5], [half, 3]];
          const q = op.map((o, n) => [ax + sgn * lerp(o[0], cl[n][0], shut), y + lerp(o[1], cl[n][1], shut)]);
          S.av[i][j].setAttribute('d', `M${f2(P0)}C${f2(q[0])} ${f2(q[1])} ${f2(q[2])}`);
        });
      });
      SL.forEach(([cx, y], i) => {
        [-1, 1].forEach((sgn, j) => {
          const A = [cx + sgn * 10, y - 5];
          const tip = [cx + sgn * lerp(0, 8.5, open), lerp(y + 1, y - 19, open)];
          const ctl = [cx + sgn * lerp(6, 11, open), lerp(y + 6, y - 11, open)];
          S.sl[i][j].setAttribute('d', `M${f2(A)}Q${f2(ctl)} ${f2(tip)}`);
        });
      });

      // 혈액 알갱이
      S.parts.forEach(q => {
        const st = q.j * 0.07;
        // 무리 b: 들어오는 때, 심방 → 심실, 심실 → 동맥
        const inn = q.b === 0 ? [T.fill0[0] + st, T.fill0[1] + st] : [C[0] + AS + 0.15 + st, C[0] + VS + 0.2 + st];
        const down = [C[q.b] + 0.1 + st, C[q.b] + AS - 0.05 + st];
        const outw = [C[q.b] + AS + 0.12 + st, C[q.b] + VS + 0.05 + st];
        let p, op = 1;
        if (t < inn[0] || t > outw[1] || !live) { q.el.style.opacity = 0; return; }
        if (t < inn[1]) { const s = ease.io((t - inn[0]) / (inn[1] - inn[0])) * q.p1.len; p = q.p1.at(s); op = clamp(s / 10); }
        else if (t < down[0]) p = q.p1.at(q.p1.len);
        else if (t < down[1]) p = q.p2.at(ease.io((t - down[0]) / (down[1] - down[0])) * q.p2.len);
        else if (t < outw[0]) p = q.p2.at(q.p2.len);
        else { const s = ease.in((t - outw[0]) / (outw[1] - outw[0])) * 0.25 * q.p3.len + ease.out(clamp((t - outw[0]) / (outw[1] - outw[0]))) * 0.75 * q.p3.len; p = q.p3.at(s); op = clamp((q.p3.len - s) / 14); }
        const jig = 0.5 * Math.sin(6.1 * t + q.j * 1.7 + q.k);
        q.el.setAttribute('cx', (p[0] + jig).toFixed(2)); q.el.setAttribute('cy', (p[1] + 0.7 * jig).toFixed(2));
        q.el.style.opacity = op.toFixed(3);
      });

      // 표시 칸: 지금 단계
      S.txt.textContent = inAS ? '심방 수축' : (inVS ? '심실 수축' : '이완');
      S.dot.style.background = inAS ? '#894833' : (inVS ? RICH : '#9aa8aa');
      S.chip.style.opacity = (M.prog(t, 0.05, 0.2) * (1 - M.prog(t, T.out[0] - 0.2, 0.3))).toFixed(3);
    }
  });
})();
