/* 별과 우주 3쪽 · 연주 시차는 전체 각의 절반 (지구가 반 바퀴 도는 동안 시선이 따라 움직임) */
(function () {
  const BGY = 177.8, CX = 538, EY = 385.2, RX = 102.6, RY = 20.15;   // 배경선 높이, 태양, 지구가 도는 길
  const NEAR = { s: [538, 284.4], x1: 646.5, x2: 429.5, r: 55.58, rp: 40.3, col: '#b28200', hi: '#ffe775' };
  const FAR = { s: [538, 232.5], x1: 574.8, x2: 501.2, r: 46.98, rp: 31.7, col: '#286ca6', hi: '#acd4f6' };
  const T = { go: 0.9, arr: 4.3, cam1: 4.7, cam2: 5.5, out0: 7.7, out1: 8.6, band: 10.75 };
  const CAM1 = [538, 302.5, 361], CAM2 = [521, 341.5, 310];
  let S = null;

  // 처음과 끝만 살짝 부드럽고 가운데는 일정한 빠르기(공전 속도는 일정)
  const soft = u => { const a = 0.14, v = 1 / (1 - a); return u < a ? v * u * u / (2 * a) : u > 1 - a ? 1 - v * (1 - u) * (1 - u) / (2 * a) : v * (u - a / 2); };
  // 지난 달 수 m(0~6) 일 때 지구 자리: ①에서 궤도 뒤쪽으로 돌아 ②까지
  const earth = m => { const th = Math.PI * m / 6; return [CX - RX * Math.cos(th), EY - RY * Math.sin(th)]; };
  // 지구와 별을 잇는 시선이 배경선과 만나는 x
  const hit = (e, st) => e[0] + (st.s[0] - e[0]) * (e[1] - BGY) / (e[1] - st.s[1]);

  Motion.scene({
    id: 's03', duration: 12.6, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, showText = M.showText, isPath = o => o.tag === 'path';
      const at = (name, cx, cy, opt = {}) => R(name, [cx - 1.6, cy - 1.6, cx + 1.6, cy + 1.6], Object.assign({ filter: isPath }, opt));
      const find = (cx, cy) => M.els.filter(o => isPath(o) && Math.abs(o.cx - cx) < 1.6 && Math.abs(o.cy - cy) < 1.6 && o.w < 260);

      // ── 그림 구역(가운데 좌표로 고른다)
      at('nearL1', 540.95, 281.5); at('farL1', 505.1, 281.5);
      at('nearL2', 535.05, 281.5, { hide: true }); at('farL2', 570.9, 281.5, { hide: true });
      at('nearM1', 646.5, 177.8); at('farM1', 574.8, 177.8);
      at('nearM2', 429.5, 177.8, { hide: true }); at('farM2', 501.2, 177.8, { hide: true });
      R('nearBand', [536, 179, 540, 187], { hide: true, filter: o => isPath(o) && (o.fill === '#ffe775' || o.stroke === '#b28200') });
      R('farBand', [536, 163, 540, 171], { hide: true, filter: o => isPath(o) && (o.fill === '#acd4f6' || o.stroke === '#286ca6') });
      at('earth2', 640.6, 385.2, { hide: true });
      at('ptrNear', 572.55, 284.4); at('ptrFar', 481.2, 232.5); at('ptr2N', 599.6, 333.4); at('ptr2F', 467.75, 276.9);
      at('arc2N', 538, 331.65, { hide: true }); at('arc2F', 538, 275.5, { hide: true });
      at('arcNR', 552.4, 318.65); at('arcNL', 523.6, 318.65); at('arcFR', 546.85, 261.5); at('arcFL', 529.15, 261.5);
      at('vline', 538, 308.85);
      at('frac', 198.2, 222.6);
      R('fband', [172, 295, 177, 299], { big: true, hide: true, filter: o => isPath(o) && o.fill === '#f8c59e' });
      R('box', [366, 495, 370, 500], { big: true, filter: o => isPath(o) && (o.fill === '#fff0df' || o.stroke === '#8e4c48') });
      M.autoText();
      const pNR = M.R.T20, pNL = M.R.T21, pFR = M.R.T24, pFL = M.R.T25;   // 그림 속 p 네 개

      // ── 나타나는 때
      M.keep('태양', '지구 ①');
      show('nearL1', 0.1, 1.2, 'draw'); show('farL1', 0.2, 1.2, 'draw');
      show('nearM1', 0.66, 0.12, 'fade'); show('farM1', 0.76, 0.12, 'fade');
      show('ptrNear', 0.25, 0.2, 'fade'); showText('가까운 별', 0.25, 0.25);
      show('ptrFar', 0.4, 0.2, 'fade'); showText('먼 별', 0.4, 0.2);
      showText('①에서', 0.8, 0.2);
      ['nearL2', 'farL2', 'nearM2', 'farM2', 'nearBand', 'farBand', 'earth2', 'arc2N', 'arc2F'].forEach(n => show(n, T.arr, 0.1, 'fade'));
      showText('②에서', T.arr + 0.05, 0.2); showText('지구 ②', T.arr + 0.05, 0.25);
      showText('공전 궤도 양 끝', T.arr + 0.75, 0.5);
      show('ptr2N', T.arr + 0.95, 0.2, 'fade'); showText('전체 2p', T.arr + 0.95, 0.25, 'write', 1);
      show('ptr2F', T.arr + 1.1, 0.2, 'fade'); showText('전체 2p', T.arr + 1.1, 0.25, 'write', 0);
      show('vline', 5.7, 0.25, 'fade');
      show('arcNR', 5.95, 0.6, 'draw'); show('arcFR', 5.95, 0.6, 'draw'); show(pNR, 6.2, 0.1); show(pFR, 6.2, 0.1);
      show('arcNL', 6.4, 0.6, 'draw'); show('arcFL', 6.4, 0.6, 'draw'); show(pNL, 6.65, 0.1); show(pFL, 6.65, 0.1);
      showText('가까운 별의 p', 6.85, 0.3); showText('>', 7.12, 0.1); showText('먼 별의 p', 7.2, 0.25);
      const o = T.out0;
      show('badge', o + 0.1, 0.2); showText('별까지의 거리', o + 0.15, 0.3); showText('전체 각의 절반', o + 0.2, 0.6);
      showText('배경별은', o + 0.3, 0.5);
      showText('반비례', o + 0.55, 0.45);
      showText('↑', o + 0.85, 0.45);
      showText('∝', o + 1.15, 0.3); show('frac', o + 1.4, 0.3, 'draw'); showText('1', o + 1.42, 0.1); show(M.R.T12, o + 1.5, 0.25);
      showText('거리(pc)', o + 1.7, 0.45);
      showText('1 pc: ', o + 1.95, 0.4); showText('3.26', o + 2.15, 0.3); showText('광년 =', o + 2.3, 0.35); showText('먼 별은', o + 2.45, 0.35);
      show('box', o + 2.1, 0.3, 'fade'); showText('예)', o + 2.3, 0.5); showText('비교)', o + 2.55, 0.5);

      M.camera([{ t: 0, v: CAM1 }, { t: T.cam1, v: CAM1 }, { t: T.cam2, v: CAM2 }, { t: T.out0, v: CAM2 }, { t: T.out1, v: M.FULL }]);

      // ── 다시 그리는 요소
      const clone = (list, parent) => list.forEach(q => { const c = q.el.cloneNode(true); c.removeAttribute('clip-path'); c.removeAttribute('style'); parent.appendChild(c); });
      S = { stars: [NEAR, FAR] };
      const g = S.g = M.el('g', {});
      S.stars.forEach((st, i) => {
        const cp = M.el('clipPath', { id: 's03trail' + i, clipPathUnits: 'userSpaceOnUse' }, g);
        st.clip = M.el('rect', { x: st.x1, y: 160, width: 0, height: 32 }, cp);
        clone(M.R[i ? 'farBand' : 'nearBand'].list, M.el('g', { 'clip-path': `url(#s03trail${i})` }, g));
      });
      clone(M.R.nearM1.list, g); clone(M.R.farM1.list, g);
      const thin = { fill: 'none', 'stroke-width': 0.85, 'stroke-linecap': 'round' };
      S.stars.forEach(st => { st.line = M.el('path', Object.assign({ stroke: st.col }, thin), g); });
      S.stars.forEach(st => { st.arc = M.el('path', Object.assign({ stroke: st.col }, thin), g); });
      clone(find(538, 283.6), g); clone(find(538, 231.75), g);
      NEAR.mark = M.el('g', {}, g); clone(M.R.nearM1.list, NEAR.mark);
      FAR.mark = M.el('g', {}, g); clone(M.R.farM1.list, FAR.mark);
      S.earth = M.el('g', {}, g); clone(find(435.4, 385.2), S.earth);

      // 각을 반으로 나눠 보이는 부채꼴(그림 선 아래에 깐다)
      const bg = M.els.find(q => isPath(q) && q.stroke === '#6a767c' && q.w > 300 && Math.abs(q.cy - BGY) < 1).el;
      S.stars.forEach(st => {
        st.wedge = [-1, 1].map(sg => {
          const a = Math.atan2(EY - st.s[1], sg * RX), x = st.s[0] + st.rp * Math.cos(a), y = st.s[1] + st.rp * Math.sin(a);
          const w = M.el('path', { fill: st.hi, d: `M${st.s[0]} ${st.s[1]}L${st.s[0]} ${st.s[1] + st.rp}A${st.rp} ${st.rp} 0 0 ${sg > 0 ? 0 : 1} ${x.toFixed(2)} ${y.toFixed(2)}Z` });
          M.card.insertBefore(w, bg);
          return w;
        });
      });

      S.band = M.band([[25, 276], [324, 275], [323.2, 318], [25.5, 319]], '#f8c59e', M.R.fband.list[0].el);

      M.hud.innerHTML = '<div class="chip" id="mon"><span>지난 시간</span><b id="monN">0</b><span>개월</span></div>';
      S.chip = document.getElementById('mon'); S.chipN = document.getElementById('monN');
    },

    frame(M, t) {
      const { prog, clamp } = M;
      const m = 6 * soft(clamp((t - T.go) / (T.arr - T.go)));
      const e = earth(m);
      S.g.style.opacity = (t >= T.go ? 1 : 0) * (1 - prog(t, T.arr + 0.1, 0.1));
      S.earth.setAttribute('transform', `translate(${(e[0] - 435.4).toFixed(3)},${(e[1] - EY).toFixed(3)})`);
      for (const st of S.stars) {
        const hx = hit(e, st), mx = clamp(hx, st.x2, st.x1);
        st.line.setAttribute('d', `M${e[0].toFixed(2)} ${e[1].toFixed(2)}L${hx.toFixed(2)} ${BGY}`);
        st.mark.setAttribute('transform', `translate(${(mx - st.x1).toFixed(3)},0)`);
        st.clip.setAttribute('x', mx.toFixed(2)); st.clip.setAttribute('width', Math.max(0, st.x1 + 0.6 - mx).toFixed(2));
        const a1 = Math.atan2(EY - st.s[1], -RX), a2 = Math.atan2(e[1] - st.s[1], e[0] - st.s[0]);
        const p = a => (st.s[0] + st.r * Math.cos(a)).toFixed(2) + ' ' + (st.s[1] + st.r * Math.sin(a)).toFixed(2);
        st.arc.setAttribute('d', `M${p(a1)}A${st.r} ${st.r} 0 0 0 ${p(a2)}`);
        st.arc.style.opacity = a1 - a2 > 0.02 ? 1 : 0;
        // 부채꼴: 전체 → 오른쪽 반 → 왼쪽 반 → 사라짐
        const base = 0.75 * prog(t, 5.35, 0.3) * (1 - prog(t, 7.25, 0.3));
        const pr = prog(t, 5.95, 0.2) * (1 - prog(t, 6.4, 0.2)), pl = prog(t, 6.4, 0.2) * (1 - prog(t, 6.9, 0.25));
        st.wedge[1].style.opacity = base * (1 - 0.6 * pl) + 0.25 * pr * (base > 0 ? 1 : 0);
        st.wedge[0].style.opacity = base * (1 - 0.6 * pr) + 0.25 * pl * (base > 0 ? 1 : 0);
      }
      S.chipN.textContent = Math.floor(m + 1e-3);
      S.chip.style.opacity = prog(t, 0.45, 0.25) * (1 - prog(t, T.arr + 0.4, 0.25));
      S.band.set(prog(t, T.band, 0.55, M.ease.io));
    }
  });
})();
