/* 전기와 자기 6쪽 · 물 흐름 모형과 저항을 정하는 요인 */
(function () {
  const TAU = Math.PI * 2, DT = 1 / 240;
  // 물길: 펌프 가운데에서 위로 나가 시계 방향으로 한 바퀴(카드의 화살표 방향)
  const LOOP = [[72, 230], [72, 181], [239, 181], [239, 292], [72, 292], [72, 230]];
  const CUM = [0];
  for (let i = 0; i < LOOP.length - 1; i++) CUM.push(CUM[i] + Math.hypot(LOOP[i + 1][0] - LOOP[i][0], LOOP[i + 1][1] - LOOP[i][1]));
  const LLEN = CUM[CUM.length - 1], NW = 20, WGAP = LLEN / NW;
  const WHEEL = [239, 228], WR = 23, TURN = 36 * (TAU / 6) * WR;   // 물이 흐른 거리. 물레방아가 60°의 배수만큼 돌고 멈춘다
  // 도선 네 줄: 짧은 것·긴 것, 가는 것·굵은 것
  const WX = 396, L1 = 41, L2 = 75, W1 = 2, W2 = 9, BGAP = 12.5, BN = 7, V0 = 46;
  const T = { on: 0.15, close: 2.7, open: 3.9, pan0: 4.6, pan1: 5.4, len0: 5.9, len1: 6.8, mid: 7.5, thk0: 7.7, thk1: 8.6,
    out0: 9.8, out1: 10.6, band: 11.45, stop0: 12.1, stop1: 12.8, swap: 12.85, end: 13.5 };
  const FLOW = [], PSI = [];
  let S = null;

  const look = (tab, t) => { const x = t / DT, i = Math.min(tab.length - 2, Math.floor(x)); return tab[i] + (tab[i + 1] - tab[i]) * (x - i); };
  function loopPos(p) {
    let i = 0; while (i < CUM.length - 2 && p > CUM[i + 1]) i++;
    const u = (p - CUM[i]) / (CUM[i + 1] - CUM[i]);
    return [LOOP[i][0] + (LOOP[i + 1][0] - LOOP[i][0]) * u, LOOP[i][1] + (LOOP[i + 1][1] - LOOP[i][1]) * u];
  }

  Motion.scene({
    id: 'e06', duration: T.end, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      const { prog, lerp, ease } = M;
      S = {};
      // 수도꼭지가 잠긴 정도(0 열림 ~ 1 잠김), 긴 도선의 길이, 굵은 도선의 굵기
      S.shut = t => prog(t, T.close, 0.3, ease.io) - prog(t, T.open, 0.3, ease.io);
      S.len = t => lerp(L1, L2, prog(t, T.len0, T.len1 - T.len0, ease.io));
      S.thick = t => lerp(W1, W2, prog(t, T.thk0, T.thk1 - T.thk0, ease.io));
      // 물이 흐른 거리(수도꼭지가 열린 만큼 흐른다), 길어지는 도선 속 전자가 간 거리(길이에 반비례하는 속력)
      let acc = 0, psi = 0; const raw = [];
      for (let i = 0; i <= T.end / DT + 1; i++) {
        const t = i * DT;
        raw.push(acc); PSI.push(psi);
        acc += prog(t, T.on, 0.45) * (1 - S.shut(t)) * (1 - prog(t, T.stop0, T.stop1 - T.stop0, ease.io)) * DT;
        psi += V0 * L1 / S.len(t) * DT;
      }
      raw.forEach(v => FLOW.push(v * TURN / acc));

      // ── 그림 구역
      const blue15 = o => isPath(o) && o.stroke === '#345f8b' && o.sw === 1.5;
      R('arrU', [66, 184, 78, 206], { filter: blue15 }); R('arrR', [123, 176, 168, 186], { filter: blue15 }); R('arrD', [234, 257, 244, 280], { filter: blue15 });
      R('spokes0', [217, 208, 261, 248], { hide: true, filter: o => isPath(o) && o.stroke === '#3f7a62' && o.sw === 1.2 });
      R('tick', [262, 228, 267, 232], { filter: o => isPath(o) && o.stroke === '#3f7a62' });
      R('handle0', [137, 268, 169, 272], { hide: true, filter: o => isPath(o) && o.stroke === '#252d31' });
      R('ptrTap', [189, 299, 214, 312], { filter: o => isPath(o) && o.stroke === '#252d31' && o.sw === 1 });
      const wire = o => isPath(o) && o.stroke === '#6a767c';
      R('wS', [395, 211, 440, 215], { filter: wire }); R('wL0', [395, 229, 472, 233], { hide: true, filter: wire });
      R('wT', [395, 259, 472, 263], { filter: wire }); R('wK0', [395, 275, 472, 285], { hide: true, filter: wire });
      M.autoText();

      // ── 나타나는 때
      M.keep('P', '펌프');
      show('arrU', 0.35, 0.3, 'draw'); show('arrR', 0.6, 0.3, 'draw'); show('arrD', 0.85, 0.3, 'draw');
      M.showText('물레방아', 1.0, 0.3); show('tick', 1.05, 0.2, 'fade');
      M.showText('수도꼭지', 1.35, 0.3); show('ptrTap', 1.3, 0.25, 'draw');
      M.showText('전지', 1.7, 0.7);
      M.showText('스위치', 3.0, 0.7);
      show('wS', T.pan0 + 0.45, 0.25, 'fade'); show('wT', T.pan0 + 0.45, 0.25, 'fade');
      M.showText('같은 재질', T.pan1 - 0.05, 0.55);
      M.showText('길수록', T.len1 - 0.2, 0.5); M.showText('충돌할 기회', T.len1 + 0.25, 0.4);
      M.showText('굵을수록', T.thk1 - 0.2, 0.5); M.showText('단면을 통과', T.thk1 + 0.25, 0.4);
      M.showText('같은 전압에서', T.thk1 + 0.7, 0.45);
      M.writeRest(T.out0 + 0.1, T.band - 0.05);
      ['spokes0', 'handle0', 'wL0', 'wK0'].forEach(n => show(n, T.swap, 0.15, 'fade'));

      M.camera([{ t: 0, v: [175, 297, 330] }, { t: T.pan0, v: [175, 297, 330] }, { t: T.pan1, v: [517, 268, 270] },
        { t: T.out0, v: [517, 268, 270] }, { t: T.out1, v: M.FULL }]);

      // ── 다시 그리는 요소: 물 알갱이, 물레방아 살, 수도꼭지 손잡이
      const gW = S.gW = M.el('g', {});
      S.drops = []; for (let j = 0; j < NW; j++) S.drops.push(M.el('circle', { r: 3, fill: '#8cc0ea', stroke: '#345f8b', 'stroke-width': 0.9 }, gW));
      S.spokes = M.el('g', {});
      for (let k = 0; k < 6; k++) {
        const a = k * TAU / 6;
        M.el('path', { d: `M0 0L${(20 * Math.cos(a)).toFixed(2)} ${(20 * Math.sin(a)).toFixed(2)}`, stroke: '#3f7a62', 'stroke-width': 1.2, 'stroke-linecap': 'round', fill: 'none' }, S.spokes);
      }
      S.handle = M.el('path', { stroke: '#252d31', 'stroke-width': 1.4, 'stroke-linecap': 'round', fill: 'none' });

      // ── 도선과 그 속을 지나는 전자
      const gE = S.gE = M.el('g', {});
      const wireAttr = { stroke: '#6a767c', 'stroke-linecap': 'round', fill: 'none' };
      S.wL = M.el('path', Object.assign({ 'stroke-width': W1 }, wireAttr), gE);
      S.wK = M.el('path', Object.assign({ d: `M${WX} 280H${WX + L2}` }, wireAttr), gE);
      const lane = (y, off, shift) => {
        const list = []; for (let j = 0; j < BN; j++) list.push(M.el('circle', { r: 1.6, fill: '#e8f2fd', stroke: '#345f8b', 'stroke-width': 0.6 }, gE));
        return { y, off, shift, list };
      };
      S.lanes = [lane(213, 0, 0), lane(231, 0, 4), lane(261, 0, 8), lane(280, 0, 2), lane(280, -1, 8.2), lane(280, 1, 6.1)];

      // ── 결론 두 줄에 잠깐 긋는 형광펜(끝나기 전에 지워서 마지막 장면은 원본과 같다)
      S.bands = ['길수록', '굵을수록'].map(s => M.bandBehind(s, '#b0e98d'));
      S.bandEls = Array.from(M.card.querySelectorAll('polygon'));

      M.hud.innerHTML =
        '<div class="chip" id="tapChip"><span class="sw"><i id="tapKnob"></i></span><span id="tapTxt"></span></div>' +
        '<div class="chip" id="wChip"><span id="wName"></span><span class="bar"><i id="wBar"></i></span><span>전류</span><span class="bar cur"><i id="iBar"></i></span></div>';
      const $ = id => document.getElementById(id);
      S.tap = $('tapChip'); S.knob = $('tapKnob'); S.tapTxt = $('tapTxt');
      S.wChip = $('wChip'); S.wName = $('wName'); S.wBar = $('wBar'); S.iBar = $('iBar');
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const over = 1 - prog(t, T.swap + 0.15, 0.15);

      // ── 물의 순환: 흐른 거리 하나로 물 알갱이와 물레방아가 함께 움직이고 함께 멈춘다
      const flow = look(FLOW, t), shut = S.shut(t);
      const wOp = prog(t, T.on, 0.3) * (1 - prog(t, T.stop1 - 0.3, 0.3));
      S.drops.forEach((c, j) => {
        const p = (((flow + j * WGAP) % LLEN) + LLEN) % LLEN, q = loopPos(p);
        c.setAttribute('cx', q[0].toFixed(2)); c.setAttribute('cy', q[1].toFixed(2));
        // 펌프 안과 수도꼭지 몸통 뒤에서는 보이지 않는다
        const vis = Math.min(clamp((p - 22) / 5), clamp((LLEN - 22 - p) / 5), Math.max(clamp((372 - p) / 4), clamp((p - 426) / 4)));
        c.style.opacity = vis * wOp;
      });
      S.spokes.setAttribute('transform', `translate(${WHEEL[0]},${WHEEL[1]}) rotate(${(flow / WR * 360 / TAU).toFixed(2)})`);
      S.spokes.style.opacity = over;
      const hw = 14 * (1 - 0.8 * shut);
      S.handle.setAttribute('d', `M${(153 - hw).toFixed(2)} 270H${(153 + hw).toFixed(2)}`);
      S.handle.style.opacity = over;

      // ── 도선: 길어지면 전자가 느려지고, 굵어지면 지나는 줄이 늘어난다
      const L = S.len(t), W = S.thick(t);
      const eIn = prog(t, T.pan0 + 0.45, 0.25);
      S.wL.setAttribute('d', `M${WX} 231H${(WX + L).toFixed(2)}`);
      S.wK.setAttribute('stroke-width', W.toFixed(2));
      S.wL.style.opacity = S.wK.style.opacity = eIn * over;
      const bOp = eIn * (1 - prog(t, T.stop1 - 0.3, 0.3));
      const slow = V0 * L1 / L2 * t, cyc = BN * BGAP;
      S.lanes.forEach((ln, i) => {
        const len = i === 0 ? L1 : i === 1 ? L : L2;
        const dist = (i === 0 ? V0 * t : i === 1 ? look(PSI, t) : slow) + ln.shift;
        const y = ln.y + ln.off * (W - 3) / 2;
        const laneOp = ln.off === 0 ? 1 : clamp((W - 4.5) / 2.5);
        ln.list.forEach((c, j) => {
          const p = (dist + j * BGAP) % cyc;
          c.setAttribute('cx', (WX + p).toFixed(2)); c.setAttribute('cy', y.toFixed(2));
          c.style.opacity = clamp(p / 3) * clamp((len - p) / 3) * laneOp * bOp;
        });
      });

      S.bands[0].set(prog(t, T.band, 0.45, ease.io)); S.bands[1].set(prog(t, T.band + 0.3, 0.45, ease.io));
      const bandOp = 1 - prog(t, T.end - 0.3, 0.25);
      S.bandEls.forEach(e => { e.style.opacity = bandOp; });

      // ── 표시 칸
      const k = 1 - shut;
      S.knob.style.transform = `translateX(${(46 * k).toFixed(1)}px)`;
      S.knob.style.background = k > 0.5 ? '#345f8b' : '#6a767c';
      S.tapTxt.textContent = k > 0.5 ? '수도꼭지 열림' : '수도꼭지 잠김';
      S.tap.style.opacity = prog(t, 0.1, 0.2) * (1 - prog(t, T.pan0 - 0.15, 0.3));
      const second = t >= T.mid;
      S.wName.textContent = second ? '굵기' : '길이';
      S.wBar.style.width = (100 * (second ? W / W2 : L / L2)).toFixed(1) + '%';
      S.iBar.style.width = (100 * (L1 / L) * (W / W1) / ((L1 / L2) * (W2 / W1))).toFixed(1) + '%';
      S.wChip.style.opacity = prog(t, T.pan1 - 0.1, 0.25) * (1 - prog(t, T.out0 - 0.1, 0.3)) * clamp(Math.abs(t - T.mid) / 0.15);
    }
  });
})();
