/* 동물과 에너지 1쪽 · 표지: 밥의 포도당과 허파의 산소가 순환계를 타고 근육세포로 */
(function () {
  const T = { pan0: 1.55, pan1: 2.3, out0: 2.95, out1: 3.6, stop: 3.9, swap: 4.45 };
  const V = 132;                       // 알갱이 빠르기(pt/초)
  const GAP = 0.34;                    // 알갱이 사이 시간
  // 포도당: 밥그릇 → 초록 화살표 → 심장(순환계) → 위쪽 화살표 → 근육세포
  const PG = [[127, 163], [184.3, 163], [258.7, 212.6], [290, 224], [325, 222], [346.5, 221.8], [457.8, 221.8], [497, 224]];
  // 산소: 허파 → 파란 화살표 → 심장(순환계) → 아래쪽 화살표 → 근육세포
  const PO = [[124, 287], [180.7, 287], [259.4, 242.4], [290, 236], [325, 240], [346.5, 240.9], [457.8, 240.9], [495, 238]];
  let S = null;

  function poly(pts) {
    const L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return {
      pts, L, len: L[L.length - 1],
      at(s) {
        let i = 1; while (i < L.length - 1 && s > L[i]) i++;
        const u = Math.min(1, Math.max(0, (s - L[i - 1]) / (L[i] - L[i - 1])));
        return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u];
      }
    };
  }
  // 길 위 위치 s 에서의 진하기: 화살표 위에서만 보이고, 심장 속에서는 숨고, 세포 안에서 사라진다
  function alpha(M, P, s) {
    const c = M.clamp, L = P.L;
    const a = c(s / 8) * (1 - c((s - L[2] - 2) / 14));
    const b = c((s - L[5] + 5) / 9) * (1 - c((s - L[6] - 4) / (L[7] - L[6] - 4)));
    return Math.max(a, b);
  }

  // 원본 요소를 그대로 복제해 위층에 둔다(원본의 transform 을 카드 좌표로 풀어서)
  function cloneRegion(M, name) {
    const g = M.el('g', {}), inner = M.el('g', {}, g);
    const probe = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    M.card.appendChild(probe);
    const P = probe.getScreenCTM().inverse();
    M.R[name].list.slice().sort((a, b) => a.i - b.i).forEach(o => {
      const c = o.el.cloneNode(true), m = P.multiply(o.el.getScreenCTM());
      c.setAttribute('transform', `matrix(${m.a},${m.b},${m.c},${m.d},${m.e},${m.f})`);
      c.removeAttribute('clip-path'); c.removeAttribute('style');
      inner.appendChild(c);
    });
    probe.remove();
    return { g, inner };
  }
  const scaleAbout = (cx, cy, sx, sy) => `translate(${cx} ${cy}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${-cx} ${-cy})`;

  Motion.scene({
    id: 'a01', duration: 5, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      // 움직일 그림: 심장(순환계), 허파, 근육세포. 원본은 숨기고 복제본을 움직인 뒤 끝에서 원본으로 되돌린다
      R('heart0', [274, 188, 348, 272], { hide: true, filter: isPath });
      R('lung0', [60, 254, 133, 318], { hide: true, filter: isPath });
      R('cell0', [464, 194, 560, 266], { hide: true, filter: isPath });
      ['heart0', 'lung0', 'cell0'].forEach(n => M.show(n, T.swap, 0.12, 'fade'));

      M.camera([{ t: 0, v: [186, 230, 346] }, { t: T.pan0, v: [186, 230, 346] }, { t: T.pan1, v: [438, 250, 330] },
        { t: T.out0, v: [438, 250, 330] }, { t: T.out1, v: M.FULL }]);

      S = { heart: cloneRegion(M, 'heart0'), lung: cloneRegion(M, 'lung0'), cell: cloneRegion(M, 'cell0') };
      S.PG = poly(PG); S.PO = poly(PO);
      const hex = [...Array(6)].map((_, i) => { const a = Math.PI / 6 + i * Math.PI / 3; return (i ? 'L' : 'M') + (3.9 * Math.cos(a)).toFixed(2) + ' ' + (3.9 * Math.sin(a)).toFixed(2); }).join('') + 'Z';
      const mk = (kind, n, t0) => [...Array(n)].map((_, i) => ({
        te: t0 + i * GAP,
        el: kind === 'g' ? M.el('path', { d: hex, fill: '#d3e8dc', stroke: '#28695f', 'stroke-width': 1.25, 'stroke-linejoin': 'round' })
          : M.el('circle', { r: 3.5, fill: '#d6e8f1', stroke: '#386c88', 'stroke-width': 1.25 })
      }));
      S.glu = mk('g', 8, -1.25);
      S.oxy = mk('o', 8, -1.25 + GAP / 2);
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const env = 1 - prog(t, T.stop, 0.45, ease.io);              // 끝으로 가며 움직임이 잦아든다
      const keep = t < T.swap + 0.12 ? 1 : 0;                      // 원본이 다 나타난 뒤 복제본을 치운다

      // 심장: 쿵-쿵 뛴다(순환계가 혈액을 내보냄)
      const ph = ((t + 0.2) % 0.78) / 0.78;
      const beat = Math.exp(-Math.pow((ph - 0.12) / 0.07, 2)) + 0.55 * Math.exp(-Math.pow((ph - 0.34) / 0.07, 2));
      const kh = 1 + 0.055 * beat * env;
      S.heart.inner.setAttribute('transform', scaleAbout(310, 236, kh, kh));
      S.heart.g.style.opacity = keep;

      // 허파: 천천히 부풀었다 줄었다(숨쉬기)
      const br = 0.5 - 0.5 * Math.cos(2 * Math.PI * t / 1.9);
      const kl = 1 + 0.045 * br * env;
      S.lung.inner.setAttribute('transform', scaleAbout(96, 292, kl, kl));
      S.lung.g.style.opacity = keep;

      // 근육세포: 알갱이가 닿기 시작하면 오므렸다 폈다(근육 운동)
      const cw = prog(t, 2.35, 0.3) * env * (0.5 - 0.5 * Math.cos(2 * Math.PI * Math.max(0, t - 2.35) / 0.85));
      S.cell.inner.setAttribute('transform', scaleAbout(512, 230, 1 - 0.05 * cw, 1 + 0.035 * cw));
      S.cell.g.style.opacity = keep;

      // 포도당·산소 알갱이
      const run = (list, P) => list.forEach(p => {
        const s = V * (t - p.te);
        if (s < 0 || s > P.len) { p.el.style.opacity = 0; return; }
        const q = P.at(s);
        p.el.setAttribute('transform', `translate(${q[0].toFixed(2)} ${q[1].toFixed(2)})`);
        p.el.style.opacity = alpha(M, P, s).toFixed(3);
      });
      run(S.glu, S.PG); run(S.oxy, S.PO);
    }
  });
})();
