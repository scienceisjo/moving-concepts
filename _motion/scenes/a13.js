/* 동물과 에너지 13쪽 · 호흡계 (2026-11-30 새 판)
   공기 알갱이가 코 → 숨관 → 숨관가지를 따라 허파로 들어가고(카메라가 따라 내려감),
   이어서 허파꽈리 확대 그림에서 숨관가지 끝을 지나 허파꽈리 속으로 들어간다.
   둘러싼 모세혈관에서는 혈액이 흐르며 파랑(산소가 적음)에서 빨강(산소가 많음)으로 바뀐다.
   그림은 카드 px(900×720) 좌표로 그리고 0.75 배로 pt 에 맞춘다. 원본은 숨기지 않는다(덧그린 알갱이는 끝에 사라짐). */
(function () {
  const K = 0.75;
  const T = { down0: 1.7, down1: 3.0, pan0: 3.9, pan1: 4.7, out0: 7.3, out1: 8.3, fade: 7.9 };
  const VA = 88, GAPT = 0.27, NA = 24;                 // 몸속 공기 알갱이: 빠르기(px/s), 간격(s), 수
  const BASE = 'M124 214L150 207C166 199 190 195 205 199C216 203 220 213 220 228V330';
  const ROUTES = [BASE + 'L250 356L264 384L284 404', BASE + 'L190 356L176 384L156 404',
    BASE + 'L250 356L264 384L256 412', BASE + 'L190 356L176 384L184 412'];
  const ALV = [[414, 396], [440, 392], [404, 422], [430, 420], [456, 416], [420, 446], [446, 442]];
  const CAP_BLUE = 'M362 438C378 436 384 458 396 458C410 460 412 466 426 464';
  const CAP = CAP_BLUE + 'C442 462 462 460 470 446C478 432 474 420 476 404C478 390 466 378 456 374C446 370 432 372 424 376';
  let S = null;

  Motion.scene({
    id: 'a13', duration: 9.0, fps: 30,

    setup(M) {
      M.autoText();
      const V1 = [150, 196, 236], V2 = [166, 272, 276], V3 = [298, 334, 192];
      M.camera([{ t: 0, v: V1 }, { t: T.down0, v: V1 }, { t: T.down1, v: V2 }, { t: T.pan0, v: V2 }, { t: T.pan1, v: V3 },
        { t: T.out0, v: V3 }, { t: T.out1, v: M.FULL }]);

      S = { root: M.el('g', { transform: `scale(${K})` }) };
      const defs = M.el('defs', {}, S.root);
      const cp = M.el('clipPath', { id: 'a13zc' }, defs);
      M.el('circle', { cx: 425, cy: 410, r: 63 }, cp);
      // 길 재기용(보이지 않음)
      S.routes = ROUTES.map(d => { const p = M.el('path', { d, fill: 'none', stroke: 'none' }, S.root); return { p, L: p.getTotalLength() }; });
      const cb = M.el('path', { d: CAP_BLUE, fill: 'none', stroke: 'none' }, S.root);
      S.cap = M.el('path', { d: CAP, fill: 'none', stroke: 'none' }, S.root);
      S.capL = S.cap.getTotalLength(); S.capB = cb.getTotalLength();

      const air = parent => M.el('circle', { r: 3.4, fill: '#cfe6ee', stroke: '#2f6f73', 'stroke-width': 1.3 }, parent);
      S.air = [...Array(NA)].map((_, i) => ({ i, el: air(S.root), r: S.routes[i % 4] }));
      const zg = M.el('g', { 'clip-path': 'url(#a13zc)' }, S.root);
      S.blood = [...Array(9)].map((_, i) => ({ s0: i / 9, el: M.el('ellipse', { rx: 5, ry: 3.4, stroke: '#ffffff', 'stroke-width': 1 }, zg) }));
      const rng = M.rng(13);
      S.zair = [...Array(14)].map((_, j) => {
        const a = ALV[j % 7], ang = rng() * Math.PI * 2, rad = 2 + rng() * 5;
        return { j, el: air(zg), to: [a[0] + rad * Math.cos(ang), a[1] + rad * Math.sin(ang)], ph: rng() * 6 };
      });
    },

    frame(M, t) {
      const { prog, clamp, lerp, ease } = M;
      const fade = 1 - prog(t, T.fade, 0.5);
      S.root.style.opacity = t < T.fade + 0.6 ? 1 : 0;
      const put = (e, x, y) => { e.setAttribute('cx', x.toFixed(2)); e.setAttribute('cy', y.toFixed(2)); };

      // ── 몸속: 코 → 숨관 → 숨관가지
      for (const a of S.air) {
        const s = (t - a.i * GAPT) * VA, L = a.r.L;
        if (s <= 0 || s >= L) { a.el.style.opacity = 0; continue; }
        const p = a.r.p.getPointAtLength(s);
        put(a.el, p.x, p.y);
        a.el.style.opacity = (clamp(s / 14) * clamp((L - s) / 18) * fade).toFixed(3);
      }

      // ── 확대 그림: 숨관가지 끝 → 허파꽈리
      for (const z of S.zair) {
        const t0 = 4.1 + z.j * 0.19, u1 = prog(t, t0, 0.55), u2 = prog(t, t0 + 0.55, 0.5, ease.out);
        if (u1 <= 0) { z.el.style.opacity = 0; continue; }
        let x = lerp(352, 400, u1), y = lerp(342, 390, u1);
        x = lerp(x, z.to[0], u2); y = lerp(y, z.to[1], u2);
        const jig = u2 * 1.4;
        put(z.el, x + jig * Math.sin(t * 5 + z.ph), y + jig * Math.cos(t * 4.3 + z.ph));
        z.el.style.opacity = (clamp(u1 / 0.2) * fade).toFixed(3);
      }

      // ── 모세혈관: 혈액이 흐르며 허파꽈리 곁을 지나 빨개진다
      const on = prog(t, 3.6, 0.5) * fade;
      for (const b of S.blood) {
        const s = ((b.s0 * S.capL + 34 * t) % S.capL), p = S.cap.getPointAtLength(s);
        put(b.el, p.x, p.y);
        const u = clamp((s - S.capB + 6) / 12);
        b.el.setAttribute('fill', u > 0.5 ? '#bd4c53' : '#404a77');
        b.el.style.opacity = (on * clamp(s / 10) * clamp((S.capL - s) / 10)).toFixed(3);
      }
    }
  });
})();
