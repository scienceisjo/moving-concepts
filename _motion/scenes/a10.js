/* 동물과 에너지 10쪽 · 허파순환과 온몸순환
   혈액 알갱이가 한 바퀴를 돈다: 우심실 → 폐동맥 → 허파(산소를 받아 붉어짐) → 폐정맥 → 좌심방 → 좌심실
   → 대동맥 → 온몸 조직(산소를 내주어 파래짐) → 대정맥 → 우심방 → 우심실. 심장 방 안에서는 숨는다. */
(function () {
  const T = { pan0: 4.0, pan1: 4.9, out0: 7.6, out1: 8.6, fade: 9.3 };
  const V = 56, PA = 0.35, W = 2 * Math.PI * 1.2;     // 흐름 빠르기(pt/s), 박동
  const GAP = 17;                                     // 알갱이 사이 거리(pt)
  const RICH = [[200, 84, 64], [243, 170, 152]], POOR = [[62, 112, 150], [176, 207, 226]];
  const BOX = [[213.3, 189.9, 295.5, 223.2], [213.3, 235.3, 295.5, 268.6], [338.7, 189.9, 420.9, 223.2], [338.7, 235.3, 420.9, 268.6]];
  // 한 바퀴 길(카드의 화살표 선을 그대로 따른다). [점들, 구간 이름]
  const LOOP = [
    [[[212.6, 253], [148.8, 253], [148.8, 147.4], [275.7, 147.4]], 'pa'],                          // 폐동맥
    [[[275.7, 147.4], [287, 148.5], [300, 151.5], [315, 153], [330, 151.5], [345, 148.5], [358.6, 147.4]], 'lung'],
    [[[358.6, 147.4], [483.3, 147.4], [483.3, 207.6], [422.4, 207.6]], 'pv'],                      // 폐정맥
    [[[422.4, 207.6], [382, 207.6], [382, 253], [422.4, 253]], 'left'],                            // 좌심방 → 좌심실
    [[[422.4, 253], [483.3, 253], [483.3, 321.7], [349.4, 321.7]], 'ao'],                          // 대동맥
    [[[349.4, 321.7], [341, 324.5], [330, 332.5], [314, 334.5], [300, 330], [290, 324.5], [279.2, 323.1]], 'body'],
    [[[279.2, 323.1], [104.2, 323.1], [104.2, 207.6], [209.8, 207.6]], 'vc'],                      // 대정맥
    [[[209.8, 207.6], [253.7, 207.6], [253.7, 253], [212.6, 253]], 'right']                        // 우심방 → 우심실
  ];
  let S = null;

  const P = t => t + PA / W * Math.sin(W * t);
  const mix = (c0, c1, u) => 'rgb(' + c0.map((v, i) => Math.round(v + (c1[i] - v) * u)).join(',') + ')';
  const smooth = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };

  function buildLoop() {
    const pts = [], seg = [], L = [0];
    LOOP.forEach(([p, name]) => p.forEach((q, j) => {
      if (pts.length && j === 0) return;
      pts.push(q); seg.push(name);
      if (pts.length > 1) { const a = pts[pts.length - 2]; L.push(L[L.length - 1] + Math.hypot(q[0] - a[0], q[1] - a[1])); }
    }));
    // 구간마다 시작·끝 거리
    const span = {};
    let k = 0;
    LOOP.forEach(([p, name]) => { const a = L[k]; k += p.length - 1; span[name] = [a, L[k]]; });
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
    id: 'a10', duration: 11, fps: 30,

    setup(M) {
      M.autoText();
      const VL = [215.5, 229.1, 369], VR = [409.5, 229.1, 369];
      M.camera([{ t: 0, v: VL }, { t: T.pan0, v: VL }, { t: T.pan1, v: VR }, { t: T.out0, v: VR }, { t: T.out1, v: M.FULL }]);

      S = { loop: buildLoop(), g: M.el('g', {}), p: [] };
      const n = Math.floor(S.loop.len / GAP);
      for (let i = 0; i < n; i++) {
        const g = M.el('g', {}, S.g);
        S.p.push({ s0: i * S.loop.len / n, g, body: M.el('ellipse', { rx: 3.1, ry: 2.15, stroke: '#ffffff', 'stroke-width': 0.45 }, g), core: M.el('ellipse', { rx: 1.4, ry: 0.8 }, g) });
      }
      M.hud.innerHTML = '<div class="chip" id="o2Legend"><span><i class="rich"></i>산소가 많은 혈액</span><span><i class="poor"></i>산소가 적은 혈액</span></div>';
      S.chip = document.getElementById('o2Legend');
    },

    frame(M, t) {
      const { prog, clamp } = M;
      const fade = 1 - prog(t, T.fade, 0.5), sp = S.loop.span;
      const lungA = sp.lung[0], lungB = sp.lung[1], bodyA = sp.body[0], bodyB = sp.body[1];
      for (const q of S.p) {
        if (fade <= 0) { q.g.style.opacity = 0; continue; }
        const p = at(S.loop, q.s0 + V * P(t)), s = p[3];
        // 산소: 허파를 지나며 많아지고, 온몸 조직을 지나며 적어진다
        let ox;
        if (s < lungA) ox = 0;
        else if (s < lungB) ox = smooth((s - lungA) / (lungB - lungA) * 1.3 - 0.15);
        else if (s < bodyA) ox = 1;
        else if (s < bodyB) ox = 1 - smooth((s - bodyA) / (bodyB - bodyA) * 1.3 - 0.15);
        else ox = 0;
        // 심장 방 안에서는 숨는다
        let d = 99;
        for (const b of BOX) d = Math.min(d, Math.max(b[0] - p[0], p[0] - b[2], b[1] - p[1], p[1] - b[3]));
        const op = clamp(d / 3.5) * fade;
        q.g.style.opacity = op.toFixed(3);
        if (op <= 0) continue;
        q.g.setAttribute('transform', `translate(${p[0].toFixed(2)} ${p[1].toFixed(2)}) rotate(${(p[2] * 180 / Math.PI).toFixed(1)})`);
        q.body.setAttribute('fill', mix(POOR[0], RICH[0], ox));
        q.core.setAttribute('fill', mix(POOR[1], RICH[1], ox));
      }
      // 표시 칸: 카메라가 옮겨 가는 동안에는 잠깐 숨긴다(옮겨 오는 그림을 가리지 않게)
      S.chip.style.opacity = prog(t, 0.2, 0.3) * (1 - prog(t, T.pan0 - 0.3, 0.3)) + prog(t, T.pan1, 0.3) * (1 - prog(t, T.out0 - 0.15, 0.3));
    }
  });
})();
