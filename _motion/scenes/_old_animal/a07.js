/* 동물과 에너지 7쪽 · 심장의 네 방과 판막
   혈액 알갱이: 대정맥 → 우심방 → (판막) → 우심실 → (판막) → 폐동맥, 폐정맥 → 좌심방 → 좌심실 → 대동맥.
   심방이 받아 심실로 보낼 때는 심방·심실 사이 판막이 열리고, 심실이 오므라들어 동맥으로 보낼 때는
   그 판막이 닫히고 심실·동맥 사이 판막이 열린다. 좌우 심장은 같은 때에 뛴다. */
(function () {
  const T = { pan0: 3.4, pan1: 4.2, out0: 6.9, out1: 7.7, end: 8.2, swap: 8.6 };
  const P = 2.2, C0 = -0.6, NC = 4;          // 한 번 뛰는 시간, 첫 박동 시작, 박동 수(마지막 박동은 T.end 에 끝남)
  const FILL = 1.21;                          // 박동 안에서 심방 → 심실로 채우는 시간(그 뒤는 심실 → 동맥)
  const DX = 255.8;                           // 오른쪽 그림(좌심장)은 왼쪽 그림(우심장)을 이만큼 옮긴 자리
  const ENTRY = [[104.2, 131.1], [106.3, 146.7], [133.2, 164.4]];
  const TOP = [[150, 157], [194, 157]];
  // 알갱이 네 개의 길: 정맥 → 심방 자리, 심방 자리 → 판막 → 심실 자리, 심실 자리 → 동맥
  const ROUTES = [
    { inn: [...ENTRY, [126, 181]], av: [[126, 181], [162, 199], [173.2, 204], [173.2, 212], [152, 215], [133, 224]], out: [[133, 224], [155, 256], [180, 260], [208, 240]] },
    { inn: [...ENTRY, [146, 191]], av: [[146, 191], [162, 199], [173.2, 204], [173.2, 212], [152, 215], [148, 251]], out: [[148, 251], [180, 260], [208, 240]] },
    { inn: [...ENTRY, ...TOP, [205, 170]], av: [[205, 170], [185, 199], [173.2, 204], [173.2, 212], [194, 215], [205, 223]], out: [[205, 223], [209, 234]] },
    { inn: [...ENTRY, ...TOP, [213, 176], [200, 190]], av: [[200, 190], [185, 199], [173.2, 204], [173.2, 212], [194, 215], [197, 251]], out: [[197, 251], [208, 241]] }
  ];
  const ART = [[226.8, 238.8], [246.6, 262.2], [246.6, 295.5]];
  // 심방·심실 사이 판막(두 잎): 열림(카드 모양) ↔ 닫힘(가운데에서 맞닿음)
  const FLAP_OPEN = [[[148.1, 202], [151.4, 208.1], [156.1, 211.9], [162.3, 213.3]], [[198.4, 202], [196.1, 205.7], [191.3, 209.5], [184.3, 213.3]]];
  const FLAP_SHUT = [[[148.1, 202], [155.5, 205.2], [164.5, 206.2], [172.5, 205.6]], [[198.4, 202], [191, 205.2], [182, 206.2], [173.9, 205.6]]];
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
  const sh = (pts, dx) => pts.map(p => [p[0] + dx, p[1]]);
  const smooth = u => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };

  // 원본 도형을 제자리에서(겹침 순서와 글자를 그대로 둔 채) 오므렸다 펴기: transform 속성만 바꾸고, 쉴 때는 원래 값으로 되돌린다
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

  Motion.scene({
    id: 'a07', duration: 9.2, fps: 30,

    setup(M) {
      const R = M.region, isPath = o => o.tag === 'path';
      const big = o => isPath(o) && o.w > 100 && o.h > 40;
      R('atrR', [105, 140, 240, 200], { filter: big }); R('venR', [112, 205, 235, 280], { filter: big });
      R('atrL', [105 + DX, 140, 240 + DX, 200], { filter: big }); R('venL', [112 + DX, 205, 235 + DX, 280], { filter: big });
      R('flapR', [146, 200, 200, 215], { hide: true, filter: o => isPath(o) && o.stroke === '#386c88' && !o.hasFill });
      R('flapL', [146 + DX, 200, 200 + DX, 215], { hide: true, filter: o => isPath(o) && o.stroke === '#a35746' && !o.hasFill });
      R('markR', [210, 195, 240, 256], { hide: true, filter: o => isPath(o) && o.stroke === '#65777a' });
      R('markL', [210 + DX, 195, 240 + DX, 256], { hide: true, filter: o => isPath(o) && o.stroke === '#65777a' });
      ['flapR', 'flapL', 'markR', 'markL'].forEach(n => M.show(n, T.swap, 0.12, 'fade'));

      M.camera([{ t: 0, v: [173, 213, 280] }, { t: T.pan0, v: [173, 213, 280] }, { t: T.pan1, v: [429, 213, 280] },
        { t: T.out0, v: [429, 213, 280] }, { t: T.out1, v: M.FULL }]);

      S = { sides: [] };
      [['R', 0, '#386c88', '#a9c8dc'], ['L', DX, '#a35746', '#ecb2a4']].forEach(([k, dx, col, fill]) => {
        const sd = { dx, atr: inPlace(M, 'atr' + k), ven: inPlace(M, 'ven' + k) };
        sd.flaps = [0, 1].map(() => M.el('path', { fill: 'none', stroke: col, 'stroke-width': 1.91, 'stroke-linecap': 'round' }));
        sd.chev1 = M.el('path', { d: `M${214.7 + dx} 197.7L${223.9 + dx} 205.5L${214.7 + dx} 212.6`, fill: 'none', stroke: '#65777a', 'stroke-width': 1.42, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
        sd.chev2 = M.el('path', { d: `M${236.0 + dx} 240.9L${228.2 + dx} 246.6L${229.6 + dx} 253.0`, fill: 'none', stroke: '#65777a', 'stroke-width': 1.42, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
        sd.parts = [];
        for (let c = 0; c < NC; c++) ROUTES.forEach((r, j) => {
          sd.parts.push({
            c: C0 + c * P, j,
            inn: poly(sh(r.inn, dx)), av: poly(sh(r.av, dx)), out: poly(sh([...r.out, ...ART], dx)),
            el: M.el('circle', { r: 2.6, fill, stroke: col, 'stroke-width': 0.9 })
          });
        });
        S.sides.push(sd);
      });
    },

    frame(M, t) {
      const { clamp, lerp, ease } = M;
      const keep = t < T.swap + 0.12 ? 1 : 0;
      const live = t < T.end;
      const ph = ((t - C0) % P + P) % P;
      // 심방·심실 사이 판막: 채울 때 열림, 심실이 보낼 때 닫힘. 마지막엔 카드처럼 열린 채로
      let open = ph < 0.1 ? smooth(ph / 0.1) : (ph < FILL - 0.06 ? 1 : (ph < FILL + 0.06 ? 1 - smooth((ph - FILL + 0.06) / 0.12) : 0));
      if (!live) open = smooth((t - T.end) / 0.1);
      // 심실·동맥 사이 판막: 심실이 보낼 때만 열림
      let semi = ph < FILL ? 0 : (ph < FILL + 0.1 ? smooth((ph - FILL) / 0.1) : (ph < P - 0.1 ? 1 : 1 - smooth((ph - P + 0.1) / 0.1)));
      if (!live) semi = 0;
      // 심실이 오므라듦(보낼 때), 심방은 채우기 끝무렵 살짝 오므라듦
      const sqV = live && ph >= FILL ? Math.sin(Math.PI * (ph - FILL) / (P - FILL)) : 0;
      const sqA = live && ph >= 0.45 && ph < FILL ? 0.6 * Math.sin(Math.PI * (ph - 0.45) / (FILL - 0.45)) : 0;

      S.sides.forEach(sd => {
        const dx = sd.dx;
        squeeze(sd.ven, 173.2 + dx, 211, 1 - 0.045 * sqV, 1 - 0.085 * sqV);
        squeeze(sd.atr, 172.6 + dx, 197, 1 - 0.03 * sqA, 1 - 0.07 * sqA);
        sd.flaps.forEach((f, i) => {
          const p = FLAP_OPEN[i].map((q, k) => [lerp(FLAP_SHUT[i][k][0], q[0], open) + dx, lerp(FLAP_SHUT[i][k][1], q[1], open)]);
          f.setAttribute('d', `M${p[0][0].toFixed(2)} ${p[0][1].toFixed(2)}C${p[1][0].toFixed(2)} ${p[1][1].toFixed(2)} ${p[2][0].toFixed(2)} ${p[2][1].toFixed(2)} ${p[3][0].toFixed(2)} ${p[3][1].toFixed(2)}`);
          f.style.opacity = keep;
        });
        sd.chev1.style.opacity = keep;
        sd.chev2.setAttribute('transform', `rotate(${(30 * semi).toFixed(2)} ${228.2 + dx} 246.6)`);
        sd.chev2.style.opacity = keep;

        // 혈액 알갱이
        sd.parts.forEach(q => {
          const j = q.j, c = q.c;
          const i0 = c - 1.15 + 0.12 * j, i1 = c - 0.3 + 0.12 * j;
          const a0 = c + 0.12 + 0.1 * j, a1 = c + 0.95 + 0.05 * j;
          const e0 = c + FILL + 0.06 + 0.07 * j, e1 = c + 2.12 + 0.07 * j;
          let p, op = 1;
          if (t < i0 || t > e1) { q.el.style.opacity = 0; return; }
          if (t < i1) { const u = ease.io((t - i0) / (i1 - i0)), s = u * q.inn.len; p = q.inn.at(s); op = clamp(s / 6); }
          else if (t < a0) p = q.inn.at(q.inn.len);
          else if (t < a1) p = q.av.at(ease.io((t - a0) / (a1 - a0)) * q.av.len);
          else if (t < e0) p = q.av.at(q.av.len);
          else { const s = ease.io((t - e0) / (e1 - e0)) * q.out.len; p = q.out.at(s); op = clamp((q.out.len - s) / 8); }
          const jig = 0.35 * Math.sin(7.3 * t + j * 1.7);
          q.el.setAttribute('cx', (p[0] + jig).toFixed(2)); q.el.setAttribute('cy', (p[1] + 0.8 * jig).toFixed(2));
          q.el.style.opacity = op.toFixed(3);
        });
      });
    }
  });
})();
