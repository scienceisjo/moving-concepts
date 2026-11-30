/* 동물과 에너지 14쪽 · 콩팥단위와 오줌 생성
   혈액(적혈구·큰 단백질·포도당·요소·물·노폐물)이 토리로 들어온다.
   여과: 작은 물질(포도당·요소·물)만 초록 화살표를 따라 보먼주머니 → 세뇨관으로. 적혈구·큰 단백질은 혈관에 남는다.
   재흡수: 포도당은 모두, 물은 대부분, 요소는 일부가 세뇨관에서 모세혈관으로 되돌아간다.
   분비: 혈액에 남은 노폐물이 빨간 화살표를 따라 세뇨관으로. 남은 것이 오줌으로 나간다. */
(function () {
  const T = { pan0: 3.6, pan1: 4.6, out0: 8.2, out1: 9.1, fade: 9.2 };
  const VV = 64, VF = 26, VT = 50, VUP = 40;     // 혈관, 여과, 세뇨관, 재흡수·분비(pt/s)
  const DT = 0.18, E0 = -14;
  // 한 차례에 들어오는 순서: R 적혈구, P 큰 단백질, G 포도당, U 요소, W 물, X 노폐물
  const PAT = ['R', 'G', 'W', 'R', 'U', 'W', 'P', 'R', 'G', 'X', 'W', 'U'];
  const GLOM = [119.8, 191.3], REAB_X = 291.3, SECR_X = 443.6;
  let S = null;

  const toCard = (M, node) => M.card.getScreenCTM().inverse().multiply(node.getScreenCTM());
  function sampleEl(M, el, n) {
    const m = toCard(M, el), L = el.getTotalLength(), pts = [];
    for (let i = 0; i <= n; i++) { const p = el.getPointAtLength(L * i / n); pts.push([m.a * p.x + m.c * p.y + m.e, m.b * p.x + m.d * p.y + m.f]); }
    return pts;
  }
  function track(pts) {
    const L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts, L, len: L[L.length - 1] };
  }
  // 길의 일부(앞에서부터 s0~s1)를 점 목록으로
  function slice(tr, s0, s1) {
    const out = [];
    const at = s => { let i = 1; while (i < tr.L.length - 1 && tr.L[i] < s) i++; const u = (s - tr.L[i - 1]) / ((tr.L[i] - tr.L[i - 1]) || 1); const a = tr.pts[i - 1], b = tr.pts[i]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
    out.push(at(s0));
    tr.L.forEach((l, i) => { if (l > s0 && l < s1) out.push(tr.pts[i]); });
    out.push(at(s1));
    return out;
  }
  const nearest = (tr, f) => { let best = 0, bd = 1e9; tr.pts.forEach((p, i) => { const d = f(p); if (d < bd) { bd = d; best = tr.L[i]; } }); return best; };
  // 속도가 다른 구간을 이어 붙인 길: 나이(초) → [x, y, 방향]
  function timed(segs) {
    const pts = [], tt = [];
    segs.forEach(([p, v]) => p.forEach(q => {
      if (!pts.length) { pts.push(q); tt.push(0); return; }
      const prev = pts[pts.length - 1], d = Math.hypot(q[0] - prev[0], q[1] - prev[1]);
      if (d < 1e-6) return;
      tt.push(tt[tt.length - 1] + d / v); pts.push(q);
    }));
    return { pts, tt, dur: tt[tt.length - 1] };
  }
  function atT(tp, a) {
    const { pts, tt } = tp;
    a = Math.max(0, Math.min(tp.dur, a));
    let lo = 0, hi = tt.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (tt[mid] <= a) lo = mid; else hi = mid; }
    const p = pts[lo], q = pts[hi], u = (a - tt[lo]) / ((tt[hi] - tt[lo]) || 1);
    return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, Math.atan2(q[1] - p[1], q[0] - p[0])];
  }
  const hexD = r => [...Array(6)].map((_, i) => (i ? 'L' : 'M') + (r * Math.cos(i * Math.PI / 3 + Math.PI / 6)).toFixed(2) + ' ' + (r * Math.sin(i * Math.PI / 3 + Math.PI / 6)).toFixed(2)).join('') + 'Z';

  Motion.scene({
    id: 'a14', duration: 11, fps: 30,

    setup(M) {
      M.autoText();
      const V1 = [140, 214, 240], V2 = [432, 254, 340];
      M.camera([{ t: 0, v: V1 }, { t: T.pan0, v: V1 }, { t: T.pan1, v: V2 }, { t: T.out0, v: V2 }, { t: T.out1, v: M.FULL }]);

      const isP = o => o.tag === 'path';
      const vesEl = M.els.find(o => isP(o) && o.stroke === '#f6dcd3' && o.w > 400);
      const tubEl = M.els.find(o => isP(o) && o.stroke === '#faedc8' && o.w > 400);
      const ves = track(sampleEl(M, vesEl.el, 700)), tub = track(sampleEl(M, tubEl.el, 600));
      const sGlom = nearest(ves, p => Math.hypot(p[0] - GLOM[0], p[1] - GLOM[1]));
      const sV291 = nearest(ves, p => Math.abs(p[0] - REAB_X) + (p[1] > 170 ? 99 : 0));
      const sV443 = nearest(ves, p => Math.abs(p[0] - SECR_X) + (p[1] > 170 ? 99 : 0));
      const sT291 = nearest(tub, p => Math.abs(p[0] - REAB_X) + (p[1] < 260 ? 99 : 0));
      const sT443 = nearest(tub, p => Math.abs(p[0] - SECR_X) + (p[1] < 260 ? 99 : 0));
      const tEnd = tub.pts[tub.pts.length - 1], exitT = [[tEnd[0] + 6, tEnd[1]]], vEnd = ves.pts[ves.pts.length - 1], exitV = [[vEnd[0] + 6, vEnd[1]]];
      const filt = [GLOM, [126.1, 208.3], [126.1, 219.7], tub.pts[0]];
      const R = {
        blood: timed([[slice(ves, 0, ves.len).concat(exitV), VV]]),
        reabs: timed([[slice(ves, 0, sGlom), VV], [filt, VF], [slice(tub, 0, sT291), VT],
          [[[REAB_X, 262.2], [REAB_X, 167.2]], VUP], [slice(ves, sV291, ves.len).concat(exitV), VV]]),
        urine: timed([[slice(ves, 0, sGlom), VV], [filt, VF], [slice(tub, 0, tub.len).concat(exitT), VT]]),
        secr: timed([[slice(ves, 0, sV443), VV], [[[SECR_X, 167.2], [SECR_X, 262.2]], VUP], [slice(tub, sT443, tub.len).concat(exitT), VT]])
      };
      S = { g: M.el('g', {}), p: [] };
      const look = {
        R: g => { M.el('ellipse', { rx: 3.0, ry: 2.0, fill: '#e9a091', stroke: '#a35746', 'stroke-width': 0.75 }, g); M.el('ellipse', { rx: 1.35, ry: 0.75, fill: '#f6c5b7' }, g); },
        P: g => { M.el('circle', { r: 2.9, fill: '#f6dcd3', stroke: '#a35746', 'stroke-width': 0.9 }, g); M.el('path', { d: 'M-1.4 -0.6Q0 -1.8 1.4 -0.6M-1.2 0.9Q0 2 1.3 0.8', fill: 'none', stroke: '#a35746', 'stroke-width': 0.55, 'stroke-linecap': 'round' }, g); },
        G: g => { M.el('path', { d: hexD(2.3), fill: '#d8ebe3', stroke: '#28695f', 'stroke-width': 0.9, 'stroke-linejoin': 'round' }, g); },
        U: g => { M.el('circle', { r: 1.9, fill: '#f0d68a', stroke: '#966e2f', 'stroke-width': 0.8 }, g); },
        W: g => { M.el('circle', { r: 1.35, fill: '#d4e8f2', stroke: '#5b8fb0', 'stroke-width': 0.55 }, g); },
        X: g => { M.el('path', { d: 'M0 -2.2L2 0L0 2.2L-2 0Z', fill: '#d79a8c', stroke: '#a35746', 'stroke-width': 0.75, 'stroke-linejoin': 'round' }, g); }
      };
      let nW = 0, nU = 0;
      for (let i = 0; E0 + i * DT < T.fade + 0.5; i++) {
        const k = PAT[i % PAT.length];
        let route;
        if (k === 'R' || k === 'P') route = R.blood;
        else if (k === 'X') route = R.secr;
        else if (k === 'G') route = R.reabs;                                  // 포도당: 모두 재흡수
        else if (k === 'W') route = (nW++ % 3 === 1) ? R.urine : R.reabs;      // 물: 대부분 재흡수
        else route = (nU++ % 4 === 3) ? R.reabs : R.urine;                     // 요소: 일부만 재흡수
        const g = M.el('g', {}, S.g); look[k](g);
        S.p.push({ e: E0 + i * DT, route, g, rot: k === 'R' });
      }
    },

    frame(M, t) {
      const { prog, clamp } = M;
      const fade = 1 - prog(t, T.fade, 0.5);
      for (const q of S.p) {
        const a = t - q.e;
        if (a < 0 || a > q.route.dur || fade <= 0) { q.g.style.opacity = 0; continue; }
        const p = atT(q.route, a);
        const op = clamp(a / 0.25) * clamp((q.route.dur - a) / 0.25) * fade;
        q.g.style.opacity = op.toFixed(3);
        q.g.setAttribute('transform', `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)})` + (q.rot ? ` rotate(${(p[2] * 180 / Math.PI).toFixed(1)})` : ''));
      }
    }
  });
})();
