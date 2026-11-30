/* 동물과 에너지 17쪽 · 콩팥단위와 오줌 생성 (2026-11-30 새 카드)
   혈액 알갱이(적혈구·단백질·포도당·물·요소·노폐물)가 콩팥동맥 쪽에서 들어와 토리를 지난다.
   여과: 작은 것(포도당·물·요소)만 토리에서 보먼주머니로 빠져 세뇨관으로 간다. 적혈구·단백질은 혈관에 남는다.
   재흡수: 세뇨관을 지나며 포도당은 모두, 물은 대부분 위쪽 모세혈관으로 돌아간다.
   분비: 혈액에 남아 있던 노폐물이 모세혈관에서 세뇨관으로 들어온다. 세뇨관 끝으로 남은 것(오줌)이 나간다.
   그림 좌표는 카드와 같은 900×720(묶음에 0.75 배). 글과 원본 그림은 그대로 둔다. */
(function () {
  const T = { p1: 3.5, p2: 4.4, o1: 8.2, o2: 9.0, stop: 6.6, fade: 8.3 };
  const V = { ves: 150, glom: 70, filt: 45, tub: 110, up: 85 };
  const DT = 0.21, E0 = -6;
  const PAT = ['R', 'G', 'W', 'U', 'R', 'W', 'P', 'G', 'X', 'W', 'R', 'U', 'W', 'G'];
  const REAB_X = 440, SECR_X = 660;
  let S = null;

  // 경로: 점 목록 + 속도 → 시간표
  function timed(segs) {
    const pts = [], tt = [];
    segs.forEach(([p, v]) => p.forEach(q => {
      if (!pts.length) { pts.push(q); tt.push(0); return; }
      const a = pts[pts.length - 1], d = Math.hypot(q[0] - a[0], q[1] - a[1]);
      if (d < 1e-6) return;
      tt.push(tt[tt.length - 1] + d / v); pts.push(q);
    }));
    return { pts, tt, dur: tt[tt.length - 1] };
  }
  function atT(tp, a) {
    const { pts, tt } = tp;
    a = Math.max(0, Math.min(tp.dur, a));
    let lo = 0, hi = tt.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (tt[m] <= a) lo = m; else hi = m; }
    const p = pts[lo], q = pts[hi], u = (a - tt[lo]) / ((tt[hi] - tt[lo]) || 1);
    return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, Math.atan2(q[1] - p[1], q[0] - p[0])];
  }
  const sample = (el, s0, s1, n) => [...Array(n + 1)].map((_, i) => { const p = el.getPointAtLength(s0 + (s1 - s0) * i / n); return [p.x, p.y]; });
  const hexD = r => [...Array(6)].map((_, i) => (i ? 'L' : 'M') + (r * Math.cos(i * Math.PI / 3 + Math.PI / 6)).toFixed(2) + ' ' + (r * Math.sin(i * Math.PI / 3 + Math.PI / 6)).toFixed(2)).join('') + 'Z';

  Motion.scene({
    id: 'a17', duration: 9.8, fps: 30,

    setup(M) {
      M.autoText({ badge: false });
      const V1 = [160, 226, 280], V2 = [468, 226, 330];
      M.camera([{ t: 0, v: V1 }, { t: T.p1, v: V1 }, { t: T.p2, v: V2 }, { t: T.o1, v: V2 }, { t: T.o2, v: M.FULL }]);

      S = { p: [] };
      const root = S.root = M.el('g', { transform: 'scale(0.75)' });
      // 길을 재기 위한 보이지 않는 선(카드의 토리·세뇨관과 같은 모양)
      const glom = M.el('path', { d: 'M205 238 C207 262 214 276 228 276 C242 276 240 256 228 256 C216 256 218 286 238 287 C258 288 262 262 250 254 C238 247 232 272 250 278 C266 283 276 262 275 238', fill: 'none', stroke: 'none' }, root);
      const tub = M.el('path', { d: 'M240 300 Q240 326 252 336 Q264 346 292 346 H856', fill: 'none', stroke: 'none' }, root);
      const gL = glom.getTotalLength(), tL = tub.getTotalLength();
      const tubAt = x => { let lo = 0, hi = tL; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (tub.getPointAtLength(m).x < x) lo = m; else hi = m; } return lo; };
      const sR = tubAt(REAB_X), sS = tubAt(SECR_X);

      const IN = [[40, 214], [178, 214], [196, 218], [204, 236]];
      const OUT = [[276, 236], [280, 222], [302, 214]];
      const capTo = x => [[302, 214], [x, 214]];
      const GL = sample(glom, 0, gL, 40);
      const gHalf = sample(glom, 0, gL * 0.52, 20);          // 토리 가운데쯤에서 여과되어 빠진다
      const drop = [gHalf[gHalf.length - 1], [240, 292], [240, 300]];
      const R = {
        blood: timed([[IN, V.ves], [GL, V.glom], [OUT.concat(capTo(870)), V.ves]]),
        reabs: timed([[IN, V.ves], [gHalf, V.glom], [drop, V.filt], [sample(tub, 0, sR, 24), V.tub], [[[REAB_X, 346], [REAB_X, 214]], V.up], [[[REAB_X, 214], [870, 214]], V.ves]]),
        urine: timed([[IN, V.ves], [gHalf, V.glom], [drop, V.filt], [sample(tub, 0, tL, 40), V.tub]]),
        secr: timed([[IN, V.ves], [GL, V.glom], [OUT.concat(capTo(SECR_X)), V.ves], [[[SECR_X, 214], [SECR_X, 346]], V.up], [sample(tub, sS, tL, 12), V.tub]])
      };
      const look = {
        R: g => { M.el('ellipse', { rx: 4.6, ry: 3.1, fill: '#e9a091', stroke: '#a35746', 'stroke-width': 1 }, g); M.el('ellipse', { rx: 2, ry: 1.1, fill: '#f6c5b7' }, g); },
        P: g => { M.el('circle', { r: 4.6, fill: '#c9b6d9', stroke: '#6d4f8a', 'stroke-width': 1.1 }, g); M.el('path', { d: 'M-2.2 -0.8Q0 -2.6 2.2 -0.8M-2 1.3Q0 3 2.1 1.2', fill: 'none', stroke: '#6d4f8a', 'stroke-width': 0.8, 'stroke-linecap': 'round' }, g); },
        G: g => { M.el('path', { d: hexD(3.8), fill: '#d8ebe3', stroke: '#28695f', 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, g); },
        U: g => { M.el('circle', { r: 2.9, fill: '#f0d68a', stroke: '#966e2f', 'stroke-width': 1.1 }, g); },
        W: g => { M.el('circle', { r: 2.1, fill: '#d4e8f2', stroke: '#386c88', 'stroke-width': 0.9 }, g); },
        X: g => { M.el('path', { d: 'M0 -3.6L3.3 0L0 3.6L-3.3 0Z', fill: '#e2b36b', stroke: '#966e2f', 'stroke-width': 1.1, 'stroke-linejoin': 'round' }, g); }
      };
      const pg = M.el('g', {}, root);
      let nW = 0;
      for (let i = 0; E0 + i * DT < T.stop; i++) {
        const k = PAT[i % PAT.length];
        let route;
        if (k === 'R' || k === 'P') route = R.blood;            // 커서 여과되지 않음
        else if (k === 'X') route = R.secr;                      // 분비
        else if (k === 'G') route = R.reabs;                     // 포도당: 모두 재흡수
        else if (k === 'W') route = (nW++ % 3 === 2) ? R.urine : R.reabs;   // 물: 대부분 재흡수
        else route = R.urine;                                    // 요소: 오줌으로
        const g = M.el('g', {}, pg); look[k](g);
        S.p.push({ e: E0 + i * DT, route, g, rot: k === 'R' });
      }

      M.hud.innerHTML = '<div class="chip" id="a17key">' +
        '<svg viewBox="-6 -6 12 12"><ellipse rx="4.6" ry="3.1" fill="#e9a091" stroke="#a35746" stroke-width="1"/></svg><span>혈구</span>' +
        '<svg viewBox="-6 -6 12 12"><circle r="4.6" fill="#c9b6d9" stroke="#6d4f8a" stroke-width="1.1"/></svg><span>단백질</span>' +
        '<svg viewBox="-6 -6 12 12"><path d="' + hexD(4.4) + '" fill="#d8ebe3" stroke="#28695f" stroke-width="1.2"/></svg><span>포도당</span>' +
        '<svg viewBox="-6 -6 12 12"><circle r="3" fill="#d4e8f2" stroke="#386c88" stroke-width="1"/></svg><span>물</span>' +
        '<svg viewBox="-6 -6 12 12"><circle r="3.6" fill="#f0d68a" stroke="#966e2f" stroke-width="1.1"/></svg><span>요소</span>' +
        '<svg viewBox="-6 -6 12 12"><path d="M0 -4.4L4 0L0 4.4L-4 0Z" fill="#e2b36b" stroke="#966e2f" stroke-width="1.1"/></svg><span>노폐물</span></div>';
      S.key = document.getElementById('a17key');
    },

    frame(M, t) {
      const { prog, clamp } = M;
      const fade = 1 - prog(t, T.fade, 0.5);
      for (const q of S.p) {
        const a = t - q.e;
        if (a < 0 || a > q.route.dur || fade <= 0) { q.g.style.opacity = 0; continue; }
        const p = atT(q.route, a);
        q.g.style.opacity = (clamp(a / 0.25) * clamp((q.route.dur - a) / 0.25) * fade).toFixed(3);
        q.g.setAttribute('transform', `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)})` + (q.rot ? ` rotate(${(p[2] * 180 / Math.PI).toFixed(1)})` : ''));
      }
      S.key.style.opacity = (prog(t, 0.2, 0.4) * (1 - prog(t, T.o1 - 0.4, 0.35))).toFixed(3);
    }
  });
})();
