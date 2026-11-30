/* 별과 우주 9쪽 · 성운 세 종류, 빛의 경로로 구별
   별빛 알갱이가 성간 물질에 닿는다. 방출: 가스가 에너지를 받아 스스로 붉은빛을 사방으로 냄 / 반사: 티끌에 튕겨 푸른빛이 퍼짐 / 암흑: 막혀서 못 지나감 */
(function () {
  const T = { pan1a: 3.05, pan1b: 3.8, p2: 3.9, pan2a: 6.5, pan2b: 7.25, p3: 7.35, out0: 9.0, out1: 9.8, stop: 10.0, band: 11.2 };
  const VG = 95, VO = 95;                           // 알갱이 빠르기(pt/초)
  // 방출 성운: 별빛 화살표 세 줄, 가스가 내는 빛 화살표 여섯 개(카드 그림 그대로), 관찰자 쪽
  const IN1 = [[[61.4, 252.4], [102, 267.7]], [[61.4, 259.2], [102, 283]], [[61.4, 266], [102, 298.3]]];
  const OUT1 = [[[160.3, 268.3], [172, 260]], null, [[130.9, 307.9], [129.7, 322]], [[139.1, 258.4], [141.6, 244.5]],
    [[155.6, 301.6], [165.3, 312.1]], null, [[112.7, 302.4], [103.6, 313.4]], [[166.4, 286], [180.7, 287.7]]];   // null = 관찰자에게 가는 빛
  const EYE1 = [209.6, 273], SRC1 = [150, 281.5], GAS1 = [133, 283];
  // 반사 성운: 별빛이 닿는 티끌 두 곳과 튕겨 나가는 방향
  const STAR2 = [303.9, 262.6], HIT2 = [[364.6, 283], [373.1, 294.9]], EYE2 = [452.6, 272.6];
  const OUT2 = [[null, [410.5, 245.6], [366.3, 242.2]], [[408.8, 323.8], null]];
  // 암흑 성운: 별빛 세 줄이 성간 물질 앞에서 막힌다
  const IN3 = [[[547.9, 275.4], [588.2, 274.5]], [[547.9, 281.3], [588.2, 286.4]], [[547.9, 287.2], [588.2, 298.3]]];
  let S = null;

  const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const along = (a, b, d) => { const L = dist(a, b); return [b[0] + (b[0] - a[0]) * d / L, b[1] + (b[1] - a[1]) * d / L]; };

  Motion.scene({
    id: 's09', duration: 13, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path', isUse = o => o.tag === 'use';
      // ── 그림 구역
      R('in1', [60, 250, 104, 300], { filter: o => isPath(o) && o.stroke === '#ad7b23' });
      R('plus1', [120, 270, 150, 300], { filter: o => isPath(o) && o.stroke === '#a44c44' && o.sw < 0.7 });
      R('out1', [100, 242, 183, 324], { filter: o => isPath(o) && o.stroke === '#a44c44' && o.sw > 0.8 });
      R('ld1', [130, 325, 135, 348], { filter: o => isPath(o) && o.stroke === '#a44c44' });
      R('hit2', [361, 279, 377, 299], { filter: o => isPath(o) && (o.fill === '#ffffff' || (o.stroke === '#325579' && o.w < 6)) });
      R('in2', [302, 260, 375, 297], { filter: o => isPath(o) && o.stroke === '#ad7b23' });
      R('out2', [362, 240, 412, 326], { filter: o => isPath(o) && o.stroke === '#325579' && o.sw > 0.82 });
      R('ld2', [373, 325, 378, 348], { filter: o => isPath(o) && o.stroke === '#325579' });
      R('in3', [546, 271, 590, 301], { filter: o => isPath(o) && o.stroke === '#ad7b23' });
      R('block3', [588, 270, 592, 303], { filter: o => isPath(o) && o.stroke === '#a44c44' });
      [0, 1, 2].forEach(k => {
        const dx = [0, 243, 487][k];
        R('lblStar' + k, [43 + dx, 322, 58 + dx, 344], { filter: isUse });
        R('lblObs' + k, [163 + dx, 322, 229 + dx, 344], { filter: isUse });
        R('lblMat' + k, [105 + dx, 226, 160 + dx, 249], { filter: isUse });
      });
      M.autoText();

      // ── 나타나는 때
      M.keep('lblStar0', 'lblObs0', 'lblStar1', 'lblObs1', 'lblStar2', 'lblObs2');
      M.showText('방출 성운', 0.1, 0.4); show('lblMat0', 0.3, 0.3);
      show('in1', 0.3, 0.5, 'draw'); show('plus1', 0.92, 0.3, 'fade');
      show('out1', 1.15, 0.7, 'draw'); M.showText('가스가 내는 빛', 1.75, 0.4); show('ld1', 1.7, 0.25, 'draw');
      M.showText('반사 성운', T.pan1b - 0.3, 0.4); show('lblMat1', T.pan1b, 0.3);
      show('in2', T.p2, 0.6, 'draw'); show('hit2', T.p2 + 0.6, 0.15, 'fade');
      show('out2', T.p2 + 0.75, 0.6, 'draw'); M.showText('주변 별에서 온 빛', T.p2 + 1.35, 0.4); show('ld2', T.p2 + 1.3, 0.25, 'draw');
      M.showText('암흑 성운', T.pan2b - 0.3, 0.4); show('lblMat2', T.pan2b, 0.3);
      show('in3', T.p3, 0.4, 'draw'); show('block3', T.p3 + 0.4, 0.12, 'fade');
      M.writeRest(T.out0 + 0.3, T.band - 0.1);

      const V = [[135, 294, 270], [371.5, 294, 270], [609, 294, 270]];
      M.camera([{ t: 0, v: V[0] }, { t: T.pan1a, v: V[0] }, { t: T.pan1b, v: V[1] }, { t: T.pan2a, v: V[1] }, { t: T.pan2b, v: V[2] },
        { t: T.out0, v: V[2] }, { t: T.out1, v: M.FULL }]);

      // ── 방출 성운이 빛나는 모습: 구름 뒤에 번지는 빛, 구름 위에 옅은 붉은빛
      S = { ph: [], seen: [[], [], []], absorbed: [], blocked: [] };
      const cloud = M.els.find(o => o.fill === '#f9c8c4').el;
      const NS = 'http://www.w3.org/2000/svg';
      const flt = document.createElementNS(NS, 'filter');
      M.set(flt, { id: 's09glow', x: '-60%', y: '-60%', width: '220%', height: '220%' });
      const blur = document.createElementNS(NS, 'feGaussianBlur'); blur.setAttribute('stdDeviation', '5'); flt.appendChild(blur);
      M.card.querySelector('defs').appendChild(flt);
      S.halo = cloud.cloneNode(true); S.halo.removeAttribute('style'); M.set(S.halo, { fill: '#ee6a60', filter: 'url(#s09glow)' });
      M.card.insertBefore(S.halo, cloud);
      S.tint = cloud.cloneNode(true); S.tint.removeAttribute('style'); S.tint.setAttribute('fill', '#ef7268'); M.over.appendChild(S.tint);

      // ── 빛 알갱이: 출발 시각과 길을 미리 정해 둔다
      S.g = M.el('g', {});
      const add = (t0, pts, v, kind, end) => {             // pts 를 따라 일정한 빠르기로 간다. 돌려주는 값 = 도착 시각
        const col = { gold: ['#f6bd3a', '#ad7b23'], red: ['#e9594d', '#a44c44'], blue: ['#5a93dc', '#325579'] }[kind];
        const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i - 1], pts[i]));
        const p = { t0, pts, cum, v, T: cum[cum.length - 1] / v, end, el: M.el('circle', { r: 1.75, fill: col[0], stroke: col[1], 'stroke-width': 0.45 }, S.g) };
        S.ph.push(p); return p.t0 + p.T;
      };
      let k = 0;
      for (let tv = 0.3; tv < T.stop; tv += 0.36) IN1.forEach((ln, i) => {       // 방출: 가스가 흡수 → 잠깐 뒤 붉은빛을 사방으로
        const ta = add(tv + 0.08 * i, [ln[0], ln[1], [ln[1][0] + (GAS1[0] - ln[1][0]) * 0.3, ln[1][1] + (GAS1[1] - ln[1][1]) * 0.3]], VG, 'gold', 'fade');
        S.absorbed.push(ta);
        const o = OUT1[k++ % OUT1.length];
        if (o) add(ta + 0.1, [along(o[1], o[0], 14), along(o[0], o[1], 12)], VO, 'red', 'fade');
        else S.seen[0].push(add(ta + 0.1, [SRC1, EYE1], VO, 'red', 'hit'));
      });
      const n2 = [0, 0];
      for (let tv = T.p2; tv < T.stop; tv += 0.36) HIT2.forEach((h, i) => {       // 반사: 티끌에 닿은 자리에서 곧바로 튕겨 나감
        const ta = add(tv + 0.1 * i, [STAR2, h], VG, 'gold', 'hit');
        const o = OUT2[i][n2[i]++ % OUT2[i].length];
        if (o) add(ta, [h, along(h, o, 10)], VO, 'blue', 'fade');
        else S.seen[1].push(add(ta, [h, EYE2], VO, 'blue', 'hit'));
      });
      for (let tv = T.p3; tv < T.stop; tv += 0.3) IN3.forEach((ln, i) => {         // 암흑: 성간 물질 앞에서 멈춤
        S.blocked.push([add(tv + 0.07 * i, [ln[0], ln[1]], VG * 0.9, 'gold', 'hit'), i]);
      });
      S.flash = IN3.map(ln => M.el('path', { d: `M589.9 ${(ln[1][1] - 3.4).toFixed(1)}V${(ln[1][1] + 3.4).toFixed(1)}`, stroke: '#d2402f', 'stroke-width': 2.4, 'stroke-linecap': 'round', fill: 'none' }));
      S.ring = [EYE1, EYE2].map((e, i) => M.el('circle', { cx: e[0] + 3.6, cy: e[1] - 0.4, fill: 'none', stroke: i ? '#325579' : '#a44c44', 'stroke-width': 0.9 }));

      S.band = M.bandBehind('빛을 내거나 가리는', '#f8c59e');

      M.hud.innerHTML = '<div class="chip" id="seen"><span>관찰자에게 온 빛</span><i id="seenDot"></i><b id="seenN">0</b><span>개</span></div>';
      S.chip = document.getElementById('seen'); S.dot = document.getElementById('seenDot'); S.num = document.getElementById('seenN');
    },

    frame(M, t) {
      const { prog, clamp, lerp, ease } = M;
      // ── 알갱이
      for (const p of S.ph) {
        const age = t - p.t0;
        if (age < 0 || age > p.T) { p.el.style.opacity = 0; continue; }
        const d = age * p.v; let i = 1; while (i < p.cum.length - 1 && p.cum[i] < d) i++;
        const u = (d - p.cum[i - 1]) / (p.cum[i] - p.cum[i - 1]), a = p.pts[i - 1], b = p.pts[i];
        p.el.setAttribute('cx', lerp(a[0], b[0], u).toFixed(2)); p.el.setAttribute('cy', lerp(a[1], b[1], u).toFixed(2));
        p.el.style.opacity = clamp(age / 0.07) * (p.end === 'fade' ? clamp((p.T - age) * p.v / 7) : 1);
      }
      // ── 방출 성운: 받은 별빛이 쌓일수록 가스가 밝게 빛난다
      const nAbs = S.absorbed.filter(x => x <= t).length;
      const glow = clamp(nAbs / 7) * (1 - prog(t, T.stop + 0.6, 0.6)) * (0.9 + 0.1 * Math.sin(t * 7.5));
      S.halo.style.opacity = 0.85 * glow; S.tint.style.opacity = 0.3 * glow;
      // ── 암흑 성운: 막히는 순간 표시가 번쩍
      S.flash.forEach((f, i) => {
        let last = -9; for (const b of S.blocked) if (b[1] === i && b[0] <= t) last = b[0];
        f.style.opacity = clamp(1 - (t - last) / 0.22);
      });
      // ── 관찰자에게 닿는 순간
      const cnt = S.seen.map(a => a.filter(x => x <= t).length);
      S.ring.forEach((r, i) => {
        const a = S.seen[i].filter(x => x <= t).pop(), age = a == null ? 9 : t - a;
        r.setAttribute('r', (3.8 + 9 * clamp(age / 0.3)).toFixed(2)); r.style.opacity = clamp(1 - age / 0.3);
      });
      // ── 표시 칸: 지금 보고 있는 성운에서 관찰자에게 온 빛의 수
      const k = t < (T.pan1a + T.pan1b) / 2 ? 0 : t < (T.pan2a + T.pan2b) / 2 ? 1 : 2;
      S.num.textContent = cnt[k]; S.dot.style.background = ['#e9594d', '#5a93dc', '#50556b'][k];
      const last = S.seen[k].filter(x => x <= t).pop(), bump = last == null ? 0 : 1 - prog(t, last, 0.22);
      S.chip.style.transform = `translateX(-50%) scale(${(1 + 0.07 * bump).toFixed(3)})`;
      const vis = [[0.15, T.pan1a - 0.1], [T.pan1b - 0.1, T.pan2a - 0.1], [T.pan2b - 0.1, T.out0 - 0.1]][k];
      S.chip.style.opacity = prog(t, vis[0], 0.2) * (1 - prog(t, vis[1], 0.2));

      S.band.set(prog(t, T.band, 0.5, ease.io));
    }
  });
})();
