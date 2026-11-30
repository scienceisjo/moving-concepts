/* 동물과 에너지 6쪽 · 소화 과정 한눈에
   세 줄(녹말 · 단백질 · 지방)의 알갱이가 동시에 왼쪽에서 오른쪽으로 칸을 지난다.
   녹말은 입에서 엿당(두 개씩)으로, 작은창자에서 포도당(하나씩)으로 끊기고,
   단백질은 위에서 짧은 사슬로, 작은창자에서 아미노산(하나씩)으로 끊기고,
   지방 덩어리는 작은창자에서 작은 방울로 나뉜 뒤 끝 칸에서 지방산 + 모노글리세라이드가 된다.
   알갱이가 칸에서 바뀔 때마다 그 칸의 그림(원본)이 남는다. 끝 장면은 카드와 같다.
   덧그리는 그림은 카드 px(900×720) 좌표로 그리고 묶음에 0.75 를 곱해 pt 로 바꾼다. */
(function () {
  const K = 0.75;
  const SF = '#d0e1c8', SS = '#28695f';                     // 녹말·포도당
  const PS = '#886496', PF = ['#dccbe3', '#e9a091', '#b9d6be', '#e8c47b', '#c4dce7', '#e9a091', '#dccbe3', '#e8c47b'];
  const FF = '#f2dc9b', FS = '#b66b31';                     // 지방
  const CX = [95, 210, 345, 555, 777.5];                    // 칸 가운데(카드 px)
  const SY = [202, 302, 402];                               // 세 줄의 그림 높이(카드 px)
  // 칸마다 알갱이 자리(칸 가운데 기준)
  const ST = {
    hdr: [-35, -21, -7, 7, 21, 35], mouth: [-48, -34, -7, 7, 34, 48], small: [-55, -33, -11, 11, 33, 55]
  };
  const PR = {
    hdr: [0, 1, 2, 3, 4, 5, 6, 7].map(k => -38.5 + 11 * k), stom: [-48.5, -37.5, -26.5, -5.5, 5.5, 16.5, 37.5, 48.5],
    small: [0, 1, 2, 3, 4, 5, 6, 7].map(k => -59.5 + 17 * k)
  };
  const DROPS = [[-50, -3, 7], [-28, 4, 5.5], [-7, -4, 6.5], [15, 3, 5], [36, -2, 6], [56, 4, 4.8]];
  const BLOB = 'M-37 0C-37 -13 -19 -17 0 -15C21 -14 38 -10 37 1C36 12 17 16 -3 15C-23 14 -37 11 -37 0Z';
  const T = {
    m1: [0.25, 1.15], c1: [1.2, 1.75], m2: [1.85, 2.75], c2: [2.8, 3.35], pan: [3.45, 4.25],
    m3: [3.55, 4.6], c3: [4.65, 5.3], m4: [5.45, 6.35], fin: 6.3, out: [6.95, 7.75]
  };
  let S = null;

  const hexD = r => 'M' + [0, 1, 2, 3, 4, 5].map(k => `${(r * Math.cos(Math.PI / 3 * k)).toFixed(2)} ${(r * Math.sin(Math.PI / 3 * k)).toFixed(2)}`).join('L') + 'Z';
  const lerpA = (A, B, u) => A.map((v, i) => v + (B[i] - v) * u);

  Motion.scene({
    id: 'a06', duration: 8.7, fps: 30,

    setup(M) {
      const R = M.region, isP = o => o.tag === 'path';
      const of = (s, f) => o => isP(o) && (o.stroke === s || o.fill === f);
      // 칸에 남을 그림(원본은 숨겼다가 알갱이가 바뀌는 때에 나타낸다)
      R('s1', [110, 140, 205, 162], { hide: true, filter: of(SS, SF) });
      R('s3', [362, 140, 470, 162], { hide: true, filter: of(SS, SF) });
      R('s4', [570, 140, 596, 162], { hide: true, filter: of(SS, SF) });
      R('p2', [212, 218, 305, 236], { hide: true, filter: o => isP(o) && (o.stroke === PS || PF.includes(o.fill)) });
      R('p3', [360, 218, 470, 236], { hide: true, filter: o => isP(o) && (o.stroke === PS || PF.includes(o.fill)) });
      R('p4', [572, 218, 595, 236], { hide: true, filter: o => isP(o) && (o.stroke === PS || PF.includes(o.fill)) });
      R('f3', [368, 288, 468, 314], { hide: true, filter: of(FS, FF) });
      R('f4', [536, 286, 620, 315], { hide: true, filter: of(FS, FF) });
      M.autoText({ badge: false });
      M.show('s1', T.c1[1] - 0.05, 0.15, 'fade');
      M.show('p2', T.c2[1] - 0.05, 0.15, 'fade');
      ['s3', 'p3', 'f3'].forEach(n => M.show(n, T.c3[1] - 0.05, 0.15, 'fade'));
      ['s4', 'p4', 'f4'].forEach(n => M.show(n, T.fin, 0.35, 'fade'));

      const V1 = [160, 228, 318], V2 = [480, 230, 335];
      M.camera([{ t: 0, v: V1 }, { t: T.pan[0], v: V1 }, { t: T.pan[1], v: V2 }, { t: T.out[0], v: V2 }, { t: T.out[1], v: M.FULL }]);

      S = { g: M.el('g', { transform: `scale(${K})` }) };
      const g = S.g;
      // 녹말: 육각형 여섯 개
      S.sparks = M.el('g', {}, g);
      S.starch = ST.hdr.map(() => M.el('path', { d: hexD(7.5), fill: SF, stroke: SS, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, g));
      // 단백질: 구슬 여덟 개와 이음 줄 일곱 개
      S.bonds = [0, 1, 2, 3, 4, 5, 6].map(() => M.el('line', { stroke: PS, 'stroke-width': 1.6 }, g));
      S.beads = PF.map(c => M.el('circle', { r: 5.5, fill: c, stroke: PS, 'stroke-width': 1.4 }, g));
      // 지방: 덩어리 → 작은 방울
      S.blob = M.el('path', { d: BLOB, fill: FF, stroke: FS, 'stroke-width': 1.8 }, g);
      S.drops = DROPS.map(d => M.el('circle', { r: d[2], fill: FF, stroke: FS, 'stroke-width': 1.5 }, g));
      // 끊기는 자리의 작은 반짝임
      S.spk = [...Array(12)].map(() => M.el('path', { fill: 'none', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, S.sparks));
    },

    frame(M, t) {
      const { prog, ease, clamp } = M;
      // 알갱이 줄의 가운데 x
      const mv = (a, b, w) => CX[a] + (CX[b] - CX[a]) * prog(t, w[0], w[1] - w[0], ease.io);
      let x;
      if (t < T.m2[0]) x = mv(0, 1, T.m1);
      else if (t < T.m3[0]) x = mv(1, 2, T.m2);
      else if (t < T.m4[0]) x = mv(2, 3, T.m3);
      else x = mv(3, 4, T.m4);
      const u1 = prog(t, T.c1[0], T.c1[1] - T.c1[0], ease.back), u2 = prog(t, T.c2[0], T.c2[1] - T.c2[0], ease.back);
      const u3 = prog(t, T.c3[0], T.c3[1] - T.c3[0], ease.back);
      const u4 = prog(t, T.m4[0] + 0.35, T.m4[1] - T.m4[0] - 0.35, ease.io);   // 끝 칸으로 가면서 한데 모임
      const dim = 1 - 0.3 * prog(t, T.m4[0], 0.25);                        // 칸에 남은 그림과 구별되게 조금 흐리게
      const gone = 1 - prog(t, T.fin - 0.05, 0.35);                         // 끝 칸에서 사라짐
      let sp = 0;
      const spark = (cx, cy, t0, col) => {                                  // 끊기는 자리: 짧은 빛살이 퍼졌다 사라짐
        const e = S.spk[sp++]; if (!e) return;
        const a = clamp((t - t0) / 0.45);
        if (a <= 0 || a >= 1) { e.style.opacity = 0; return; }
        const r0 = 3 + 6 * a, r1 = 6 + 9 * a;
        e.setAttribute('d', [0, 1, 2, 3].map(k => { const an = Math.PI / 4 + k * Math.PI / 2; return `M${(cx + r0 * Math.cos(an)).toFixed(1)} ${(cy + r0 * Math.sin(an)).toFixed(1)}L${(cx + r1 * Math.cos(an)).toFixed(1)} ${(cy + r1 * Math.sin(an)).toFixed(1)}`; }).join(''));
        e.setAttribute('stroke', col); e.style.opacity = (1 - a).toFixed(2);
      };

      // ── 녹말: 입에서 엿당, 작은창자에서 포도당
      let offs = lerpA(lerpA(ST.hdr, ST.mouth, u1), ST.small, u3);
      offs = offs.map(o => o * (1 - u4));
      S.starch.forEach((e, i) => {
        e.setAttribute('transform', `translate(${(x + offs[i]).toFixed(2)} ${SY[0]})`);
        e.style.opacity = (gone * dim).toFixed(3);
      });
      spark(CX[1] - 14, SY[0], T.c1[0], SS); spark(CX[1] + 14, SY[0], T.c1[0], SS);
      [-41, 0, 41].forEach(dx => spark(CX[3] + dx, SY[0], T.c3[0], SS));

      // ── 단백질: 위에서 짧은 사슬, 작은창자에서 아미노산
      let po = lerpA(lerpA(PR.hdr, PR.stom, u2), PR.small, u3).map(o => o * (1 - u4));
      S.beads.forEach((e, i) => {
        e.setAttribute('cx', (x + po[i]).toFixed(2)); e.setAttribute('cy', SY[1]);
        e.style.opacity = (gone * dim).toFixed(3);
      });
      S.bonds.forEach((e, i) => {
        const cutAt2 = i === 2 || i === 5;                               // 위에서 끊기는 이음
        const on = cutAt2 ? 1 - prog(t, T.c2[0], 0.12) : 1 - prog(t, T.c3[0], 0.12);
        e.setAttribute('x1', (x + po[i]).toFixed(2)); e.setAttribute('x2', (x + po[i + 1]).toFixed(2));
        e.setAttribute('y1', SY[1]); e.setAttribute('y2', SY[1]);
        e.style.opacity = (on * gone * dim).toFixed(3);
      });
      spark(CX[2] - 11, SY[1], T.c2[0], PS); spark(CX[2] + 22, SY[1], T.c2[0], PS);
      [-43, -32, 0, 11, 43].forEach(dx => spark(CX[3] + dx, SY[1], T.c3[0], PS));

      // ── 지방: 작은창자에서 작은 방울로, 끝 칸에서 지방산 + 모노글리세라이드
      const br = prog(t, T.c3[0], 0.4, ease.out);
      S.blob.setAttribute('transform', `translate(${x.toFixed(2)} ${SY[2]}) scale(${(1 - 0.6 * br).toFixed(3)})`);
      S.blob.style.opacity = (1 - br).toFixed(3);
      S.drops.forEach((e, i) => {
        const d = DROPS[i];
        e.setAttribute('cx', (x + d[0] * u3 * (1 - u4)).toFixed(2)); e.setAttribute('cy', (SY[2] + d[1] * u3 * (1 - u4)).toFixed(2));
        e.style.opacity = (t < T.c3[0] ? 0 : prog(t, T.c3[0], 0.15) * gone * dim).toFixed(3);
      });
      for (; sp < S.spk.length; sp++) S.spk[sp].style.opacity = 0;
    }
  });
})();
