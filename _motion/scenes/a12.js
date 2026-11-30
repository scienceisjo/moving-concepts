/* 동물과 에너지 12쪽 · 혈액 순환 (2026-11-30 새 판)
   혈액 알갱이가 카드의 혈관 선을 따라 한 바퀴를 돈다:
   우심실 → 폐동맥 → 허파의 모세혈관(산소를 받아 빨강) → 폐정맥 → 좌심방 → 좌심실
   → 대동맥 → 온몸의 모세혈관(산소를 내주어 파랑) → 대정맥 → 우심방 → 우심실. 심장 방 안에서는 숨는다.
   카메라: 허파순환(위) → 온몸순환(아래) → 전체. 길은 카드 px(900×720)로 적고 0.75 배로 pt 에 맞춘다. */
(function () {
  const K = 0.75;
  const T = { pan0: 3.6, pan1: 4.4, out0: 7.0, out1: 8.0, fade: 7.9 };
  const V = 78, PA = 0.42, W = 2 * Math.PI * 1.15;   // 흐름 빠르기(px/s), 박동
  const GAP = 24;                                     // 알갱이 사이(px)
  const RICH = [189, 76, 83], POOR = [64, 74, 119];   // #bd4c53, #404a77
  const BOX = [[140, 256, 228, 300], [140, 314, 228, 360], [262, 256, 350, 300], [262, 314, 350, 360]];
  const LOOP = [
    [[[228, 337], [245, 337], [245, 230], [168, 230], [168, 207]], 'pa'],     // 폐동맥
    [[[168, 207], [324, 207]], 'lung'],                                       // 허파의 모세혈관
    [[[324, 207], [392, 207], [392, 278], [350, 278]], 'pv'],                 // 폐정맥
    [[[350, 278], [306, 278], [306, 337], [350, 337]], 'left'],               // 좌심방 → 좌심실
    [[[350, 337], [420, 337], [420, 410], [330, 410]], 'ao'],                 // 대동맥
    [[[330, 410], [160, 410]], 'body'],                                       // 온몸의 모세혈관
    [[[160, 410], [75, 410], [75, 278], [140, 278]], 'vc'],                   // 대정맥
    [[[140, 278], [184, 278], [184, 337], [228, 337]], 'right']               // 우심방 → 우심실
  ];
  let S = null;

  const P = t => t + PA / W * Math.sin(W * t);
  const mix = u => 'rgb(' + POOR.map((v, i) => Math.round(v + (RICH[i] - v) * u)).join(',') + ')';
  const smooth = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };

  function buildLoop() {
    const pts = [], L = [0], span = {};
    LOOP.forEach(([p, name]) => {
      const a = L[L.length - 1];
      p.forEach((q, j) => {
        if (pts.length && j === 0) return;
        if (pts.length) { const b = pts[pts.length - 1]; L.push(L[L.length - 1] + Math.hypot(q[0] - b[0], q[1] - b[1])); }
        pts.push(q);
      });
      span[name] = [a, L[L.length - 1]];
    });
    return { pts, L, len: L[L.length - 1], span };
  }
  function at(tr, s) {
    const { pts, L } = tr;
    s = ((s % tr.len) + tr.len) % tr.len;
    let lo = 0, hi = L.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (L[mid] <= s) lo = mid; else hi = mid; }
    const a = pts[lo], b = pts[hi], u = (s - L[lo]) / ((L[hi] - L[lo]) || 1);
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, Math.atan2(b[1] - a[1], b[0] - a[0]), s];
  }

  Motion.scene({
    id: 'a12', duration: 9.0, fps: 30,

    setup(M) {
      M.autoText();
      const VU = [186, 188, 272], VD = [186, 262, 290];
      M.camera([{ t: 0, v: VU }, { t: T.pan0, v: VU }, { t: T.pan1, v: VD }, { t: T.out0, v: VD }, { t: T.out1, v: M.FULL }]);

      S = { loop: buildLoop(), g: M.el('g', { transform: `scale(${K})` }), p: [] };
      const n = Math.floor(S.loop.len / GAP);
      for (let i = 0; i < n; i++) {
        const g = M.el('g', {}, S.g);
        S.p.push({ s0: i * S.loop.len / n, g, body: M.el('ellipse', { rx: 6.6, ry: 4.4, stroke: '#ffffff', 'stroke-width': 1.3 }, g), core: M.el('ellipse', { rx: 2.6, ry: 1.5, fill: '#ffffff', opacity: 0.45 }, g) });
      }
      M.hud.innerHTML = '<div class="chip" id="a12Legend"><span><i class="rich"></i>산소가 많은 혈액</span><span><i class="poor"></i>산소가 적은 혈액</span></div>';
      S.chip = document.getElementById('a12Legend');
    },

    frame(M, t) {
      const { prog, clamp } = M;
      const fade = 1 - prog(t, T.fade, 0.6), sp = S.loop.span;
      const [lA, lB] = sp.lung, [bA, bB] = sp.body;
      for (const q of S.p) {
        if (fade <= 0) { q.g.style.opacity = 0; continue; }
        const p = at(S.loop, q.s0 + V * P(t)), s = p[3];
        // 산소: 허파의 모세혈관을 지나며 많아지고, 온몸의 모세혈관을 지나며 적어진다(카드의 색이 바뀌는 곳은 각 모세혈관의 가운데)
        let ox;
        if (s < lA) ox = 0;
        else if (s < lB) ox = smooth((s - lA) / (lB - lA) * 1.6 - 0.3);
        else if (s < bA) ox = 1;
        else if (s < bB) ox = 1 - smooth((s - bA) / (bB - bA) * 1.6 - 0.3);
        else ox = 0;
        // 심장 방 안에서는 숨는다
        let d = 99;
        for (const b of BOX) d = Math.min(d, Math.max(b[0] - p[0], p[0] - b[2], b[1] - p[1], p[1] - b[3]));
        const op = clamp((d + 2) / 6) * fade;
        q.g.style.opacity = op.toFixed(3);
        if (op <= 0) continue;
        q.g.setAttribute('transform', `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)}) rotate(${(p[2] * 180 / Math.PI).toFixed(1)})`);
        q.body.setAttribute('fill', mix(ox));
      }
      S.chip.style.opacity = prog(t, 0.15, 0.3) * (1 - prog(t, T.pan0 - 0.3, 0.3)) + prog(t, T.pan1, 0.3) * (1 - prog(t, T.out0 - 0.2, 0.3));
    }
  });
})();
