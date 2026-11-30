/* 전기와 자기 11쪽 · 자기력(인력·척력)과 자석 주위의 자기장(나침반) */
(function () {
  const RAD = Math.PI / 180;
  // ── 카드의 자기력선(위 왼쪽 반쪽): j 번째 곡선의 조절점 = A + j·D (j = 0~4 가 카드에 그려진 다섯 줄)
  const A = [[483, 334.6], [472.3, 325.7], [483, 304.8], [550, 304.8]];
  const D = [[0, -1.875], [-12.05, -6.55], [-12.05, -18.75], [0, -18.75]];
  const MX = 550, MY = 337;                              // 막대자석 가운데(자기력선의 대칭축)
  const bez = (P, t, k) => { const u = 1 - t; return u * u * u * P[0][k] + 3 * u * u * t * P[1][k] + 3 * u * t * t * P[2][k] + t * t * t * P[3][k]; };
  const dbez = (P, t, k) => { const u = 1 - t; return 3 * (u * u * (P[1][k] - P[0][k]) + 2 * u * t * (P[2][k] - P[1][k]) + t * t * (P[3][k] - P[2][k])); };
  // 왼쪽 위 사분면의 점을 지나는 자기력선의 접선(N극에서 나가는 쪽). 곡선족이 닿지 않는 곳(극 바로 옆)은 null
  function quad(x, y) {
    if (x > MX - 0.4) return [1, 0];
    const g = t => { const j = (x - bez(A, t, 0)) / bez(D, t, 0); return [bez(A, t, 1) + j * bez(D, t, 1) - y, j]; };
    let pt = 0, pv = NaN;
    for (let i = 1; i <= 400; i++) {
      const t = i / 400 * 0.9995, v = g(t)[0];
      if (isFinite(pv) && isFinite(v) && pv * v <= 0) {
        let a = pt, b = t, fa = pv;
        for (let k = 0; k < 40; k++) { const m = (a + b) / 2, fm = g(m)[0]; if (fa * fm <= 0) b = m; else { a = m; fa = fm; } }
        const tt = (a + b) / 2, j = g(tt)[1];
        if (j >= -0.3 && j <= 8) return [dbez(A, tt, 0) + j * dbez(D, tt, 0), dbez(A, tt, 1) + j * dbez(D, tt, 1)];
      }
      pt = t; pv = v;
    }
    return null;
  }
  // 자기장 방향(도, 화면 기준: 오른쪽 0, 아래 90). 자석 밖에서는 N극에서 나와 S극으로 들어간다
  function fieldAngle(x, y) {
    const mx = x > MX, my = y > MY, q = quad(mx ? 2 * MX - x : x, my ? 2 * MY - y : y);
    if (!q) return null;
    let ty = q[1]; if (mx) ty = -ty; if (my) ty = -ty;
    return Math.atan2(ty, q[0]) / RAD;
  }

  // ── 나침반이 도는 길: 카드의 두 나침반 자리(위 가운데, 아래 가운데)를 지나는 타원. 위에서 시계 방향으로 돈다
  const EA = 105, EB = 69.7, NS = 720, TH = [], COST = [];
  const pathPt = a => [MX + EA * Math.sin(a * RAD), MY - EB * Math.cos(a * RAD)];
  function buildPath() {
    const raw = [];
    for (let i = 0; i <= NS; i++) { const p = pathPt(i * 360 / NS); raw.push(fieldAngle(p[0], p[1])); }
    let last = 0;
    for (let i = 0; i <= NS; i++) {                      // 각도를 끊김 없이 이어 붙인다(한 바퀴 도는 동안 바늘은 두 바퀴)
      if (raw[i] == null) { TH.push(null); continue; }
      let a = raw[i]; while (a < last - 180) a += 360; while (a > last + 180) a -= 360;
      TH.push(a); last = a;
    }
    for (let i = 1; i < NS; i++) {                       // 극 바로 옆(곡선족 밖)은 양쪽 값을 매끄럽게 잇는다
      if (TH[i] != null) continue;
      const i0 = i - 1; let i1 = i; while (TH[i1] == null) i1++;
      const n = i1 - i0, d = TH[i1] - TH[i0], lim = 2.5 * d / n;
      const m0 = Math.min(lim, TH[i0] - TH[i0 - 1]), m1 = Math.min(lim, TH[i1 + 1] - TH[i1]);
      for (let k = i0 + 1; k < i1; k++) {
        const s = (k - i0) / n, s2 = s * s, s3 = s2 * s;
        TH[k] = (2 * s3 - 3 * s2 + 1) * TH[i0] + (s3 - 2 * s2 + s) * n * m0 + (-2 * s3 + 3 * s2) * TH[i1] + (s3 - s2) * n * m1;
      }
      i = i1;
    }
    for (let i = 0; i <= NS; i++) COST.push(0.5 * i / NS + 0.5 * TH[i] / TH[NS]);   // 바늘이 빨리 도는 곳에서는 나침반이 천천히 간다
  }
  function atProgress(q) {
    let lo = 0, hi = NS;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (COST[m] <= q) lo = m; else hi = m; }
    const f = COST[hi] > COST[lo] ? (q - COST[lo]) / (COST[hi] - COST[lo]) : 0;
    const p = pathPt((lo + f) * 360 / NS);
    return { x: p[0], y: p[1], th: TH[lo] + (TH[hi] - TH[lo]) * f };
  }

  const GAP = 120.6, NEAR = 6;                           // 카드에서 두 자석 사이 틈, 척력 장면이 시작될 때의 틈
  const T = { arr: 0.12, att0: 0.5, att1: 1.25, repIn: 1.5, rep0: 1.95, rep1: 2.65, pan0: 3.1, pan1: 3.85, reset: 4.3,
    fl: 3.6, comp: 4.4, go0: 4.75, mid: 6.4, go1: 6.6, end: 8.25, swap: 8.3, out0: 8.5, out1: 9.3, band: 10.15 };
  let S = null;

  Motion.scene({
    id: 'e11', duration: 11.9, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path', green = o => isPath(o) && o.stroke === '#3f7a62';
      buildPath();

      // ── 왼쪽: 자석 네 개와 힘 화살표
      R('mTL', [33, 217.5, 134.5, 254.5], { hide: true }); R('mTR', [253.5, 217.5, 355, 254.5], { hide: true });
      R('mBL', [33, 355.5, 134.5, 392.5], { hide: true }); R('mBR', [253.5, 355.5, 355, 392.5], { hide: true });
      R('aT', [144, 231, 244, 241], { hide: true, filter: green });
      R('aB', [144, 369, 244, 379], { filter: green });
      // ── 오른쪽: 자기력선(반쪽 둘씩)과 화살표, 나침반 둘
      const all = [420, 225, 680, 450];
      for (let j = 0; j < 5; j++) {
        const yt = 304.8 - 18.75 * j, yb = 369.2 + 18.75 * j;
        R('flT' + j, all, { filter: o => green(o) && o.w > 60 && Math.abs(o.y0 - yt) < 0.6 });
        R('flB' + j, all, { filter: o => green(o) && o.w > 60 && Math.abs(o.y1 - yb) < 0.6 });
        R('faT' + j, all, { filter: o => green(o) && o.w < 20 && Math.abs(o.cy - yt) < 3 });
        R('faB' + j, all, { filter: o => green(o) && o.w < 20 && Math.abs(o.cy - yb) < 3 });
      }
      R('comp1', [530, 247.5, 570, 287], { hide: true, filter: isPath }); R('cN1', [572, 258, 587, 277], { hide: true });
      R('comp2', [530, 387, 570, 426.5], { hide: true, filter: isPath }); R('cN2', [572, 397.5, 587, 416.5], { hide: true });
      R('barTxt', [505, 325, 595, 349], { filter: o => o.tag === 'use' });   // 막대자석의 N, S (늘 보임)
      R('div', [371, 140, 373, 526], { big: true, filter: o => o.stroke === '#b7c9c2' });
      M.autoText();

      // ── 나타나는 때
      M.showText('다른 극', 0.05, 0.35); M.showText('끌어당긴다', T.att1 + 0.05, 0.4);
      M.showText('같은 극', T.repIn - 0.05, 0.45); show('aB', T.rep1 - 0.12, 0.3, 'draw'); M.showText('밀어낸다', T.rep1 + 0.05, 0.4);
      ['mTL', 'mTR', 'mBL', 'mBR', 'aT'].forEach(n => show(n, T.reset, 0.01, 'fade'));
      for (let j = 0; j < 5; j++) {
        const t0 = T.fl + 0.09 * j;
        show('flT' + j, t0, 0.6, 'draw'); show('flB' + j, t0, 0.6, 'draw');
        show('faT' + j, t0 + 0.6, 0.15, 'fade'); show('faB' + j, t0 + 0.6, 0.15, 'fade');
      }
      show('comp2', T.mid, 0.01, 'fade'); show('cN2', T.mid, 0.01, 'fade');
      show('comp1', T.swap, 0.01, 'fade'); show('cN1', T.swap, 0.01, 'fade');
      M.showText('나침반 N극 방향', T.go0 + 0.45, 0.6);
      show('div', T.out0 + 0.3, 0.5, 'draw');
      M.writeRest(T.out0 + 0.55, T.band);

      M.camera([{ t: 0, v: [192, 306, 352] }, { t: T.pan0, v: [192, 306, 352] }, { t: T.pan1, v: [546, 345, 330] },
        { t: T.out0, v: [546, 345, 330] }, { t: T.out1, v: M.FULL }]);

      // ── 다시 그리는 요소: 원본을 그대로 베껴 묶음째 옮긴다
      S = {};
      const copy = (name, parent) => M.R[name].list.map(o => { const c = o.el.cloneNode(true); c.removeAttribute('style'); parent.appendChild(c); return { o, el: c }; });
      ['mTL', 'mTR', 'mBL', 'mBR'].forEach(n => { S[n] = M.el('g', {}); copy(n, S[n]); });
      S.aTg = M.el('g', {}); S.aT = copy('aT', S.aTg);

      // 돌아다니는 나침반(카드의 나침반과 같은 크기·색)
      const c = S.comp = M.el('g', {});
      M.el('circle', { r: 18.8, fill: '#fffefc', stroke: '#6a767c', 'stroke-width': 1.07 }, c);
      S.needle = M.el('g', {}, c);
      M.el('path', { d: 'M-13.4 0L0 -4.3V4.3Z', fill: '#dfe9f1', stroke: '#345f8b', 'stroke-width': 0.87 }, S.needle);
      M.el('path', { d: 'M13.4 0L0 -4.3V4.3Z', fill: '#a44c44', stroke: '#a44c44', 'stroke-width': 0.87 }, S.needle);
      M.el('circle', { r: 1.6, fill: '#fffefc', stroke: '#252d31', 'stroke-width': 0.6 }, c);
      S.nLab = M.el('g', {}); copy('cN1', S.nLab);
      const g0 = M.R.cN1.list[0];
      S.nC = [(g0.x0 + g0.x1) / 2, (g0.y0 + g0.y1) / 2]; S.nR = S.nC[0] - MX; S.nDy = S.nC[1] - (MY - EB);

      S.band = M.bandBehind('나침반 N극 방향', '#b0e98d');

      M.hud.innerHTML = '<div class="chip" id="bChip"><span>자기장 방향</span><svg viewBox="0 0 80 80"><g id="bArr"><path d="M12 40H66M49 24L67 40L49 56"/></g></svg></div>';
      S.chip = document.getElementById('bChip'); S.arr = document.getElementById('bArr');
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const left = t < T.reset ? 1 : 0;                  // 왼쪽 그림을 내가 그리는 동안(카메라가 오른쪽으로 간 뒤 원본으로 바꾼다)

      // ── 다른 극: 끌려와 붙는다
      const ua = clamp((t - T.att0) / (T.att1 - T.att0)), da = (GAP / 2) * Math.pow(ua, 2.6);
      const hit = t - T.att1, sh = hit > 0 ? 0.7 * Math.exp(-hit / 0.06) * Math.cos(hit * 70) : 0;
      S.mTL.setAttribute('transform', `translate(${da.toFixed(2)} ${sh.toFixed(2)})`);
      S.mTR.setAttribute('transform', `translate(${(-da).toFixed(2)} ${sh.toFixed(2)})`);
      S.mTL.style.opacity = S.mTR.style.opacity = left;
      const aOut = 1 - prog(t, T.att0 + 0.03, 0.2);
      S.aT.forEach(({ o, el }) => {
        if (o.w > 20) { M.dash(el, prog(t, T.arr, 0.3, ease.io)); el.style.opacity = (t > T.arr ? 1 : 0) * aOut * left; }
        else el.style.opacity = prog(t, T.arr + 0.3, 0.1) * aOut * left;
      });

      // ── 같은 극: 가까이 두었다가 놓으면 밀려난다
      const ur = clamp((t - T.rep0) / (T.rep1 - T.rep0)), dr = ((GAP - NEAR) / 2) * Math.pow(1 - ur, 2.6);
      const held = t < T.rep0 ? 0.45 * Math.sin(t * 61) * prog(t, T.repIn + 0.2, 0.15) : 0;
      const bIn = prog(t, T.repIn, 0.25) * left;
      S.mBL.setAttribute('transform', `translate(${(dr + held).toFixed(2)} 0)`);
      S.mBR.setAttribute('transform', `translate(${(-dr - held).toFixed(2)} 0)`);
      S.mBL.style.opacity = S.mBR.style.opacity = bIn;

      // ── 나침반: 자리(진행값) → 그 자리의 자기장 방향 → 바늘
      const soft = u => u + 0.7 * (u * u * (3 - 2 * u) - u);
      const q = t < T.mid ? 0.5 * soft(clamp((t - T.go0) / (T.mid - T.go0))) : 0.5 + 0.5 * soft(clamp((t - T.go1) / (T.end - T.go1)));
      const c = atProgress(q), swapR = 1 - prog(t, T.swap + 0.02, 0.1), cIn = prog(t, T.comp, 0.25) * swapR;
      S.comp.setAttribute('transform', `translate(${c.x.toFixed(2)} ${c.y.toFixed(2)})`);
      S.needle.setAttribute('transform', `rotate(${c.th.toFixed(2)})`);
      S.comp.style.opacity = cIn;
      const lx = c.x + S.nR * Math.cos(c.th * RAD) - S.nC[0], ly = c.y + S.nR * Math.sin(c.th * RAD) + S.nDy - S.nC[1];
      S.nLab.setAttribute('transform', `translate(${lx.toFixed(2)} ${ly.toFixed(2)})`);
      S.nLab.style.opacity = cIn;

      S.arr.setAttribute('transform', `rotate(${c.th.toFixed(2)} 40 40)`);
      S.chip.style.opacity = prog(t, T.comp, 0.25) * (1 - prog(t, T.out0 - 0.15, 0.25));

      S.band.set(prog(t, T.band, 0.45, ease.io));
    }
  });
})();
