/* 전기와 자기 8쪽 · 저항의 직렬·병렬연결 (전류 알갱이) */
(function () {
  // 알갱이 간격은 어느 도선에서나 D 로 같고, 속력이 전류에 비례한다.
  // 저항 두 개가 같다고 보고: 병렬 한 갈래 C(= V ÷ R), 병렬 전체 2C(= 두 갈래의 합), 직렬 C/2(저항이 2배)
  const D = 22, C = 60, VS = C / 2;
  function path(pts, nom) {
    const cum = [0];
    for (let i = 0; i < pts.length - 1; i++) cum.push(cum[i] + Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]));
    const len = cum[cum.length - 1];
    return { pts, cum, len, nom: nom || len };
  }
  // 직렬: (+)극에서 나와 한 길로 돌아 (-)극으로
  const SER = path([[172, 278], [54, 278], [54, 199], [340, 199], [340, 278], [184, 278]]);
  // 병렬: 들어가는 길 → 위 갈래(R₁) / 가운데 갈래(R₂) → 나가는 길.
  // 갈림점과 합류점에서 알갱이가 딱 이어지도록 두 갈래의 길이를 간격의 정수배(18칸, 13칸)로 센다(실제 길이와 1% 이내 차이)
  const PIN = path([[495, 288], [414, 288], [414, 254]]);
  const PB1 = path([[414, 254], [414, 199], [702, 199], [702, 254]], 18 * D);
  const PB2 = path([[414, 254], [702, 254]], 13 * D);
  const POUT = path([[702, 254], [702, 288], [507, 288]]);
  // 병렬에서 R₂ 를 끊는 때와 다시 잇는 때: 알갱이 하나가 위 갈래로 막 들어선 순간(그래야 줄이 흐트러지지 않는다)
  const TC = (PIN.len / 2 + 15 * D) / C, TR = (PIN.len / 2 + 19 * D) / C;
  const T = { cutS: 1.8, conS: 3.0, pan0: 4.0, pan1: 4.8, out0: 8.8, out1: 9.6, swap: 9.6, band: 10.7, fade: 12.0, end: 13.2 };
  let S = null;

  function at(p, s) {
    const r = s * p.len / p.nom;
    let i = 0; while (i < p.cum.length - 2 && r > p.cum[i + 1]) i++;
    const u = (r - p.cum[i]) / (p.cum[i + 1] - p.cum[i]);
    return [p.pts[i][0] + (p.pts[i + 1][0] - p.pts[i][0]) * u, p.pts[i][1] + (p.pts[i + 1][1] - p.pts[i][1]) * u];
  }
  // 저항 기호(톱니 모양)의 높이. u = 저항 왼쪽 끝에서 잰 거리, hp = 톱니 반 칸
  function zig(u, hp) {
    if (u <= 0 || u >= 6 * hp) return 0;
    const q = (u - hp / 2) / hp;
    if (q < 0) return -8 * u / (hp / 2);
    if (q >= 5) return 8 * (1 - (u - 5.5 * hp) / (hp / 2));
    const n = Math.floor(q), a = n % 2 ? 8 : -8;
    return a * (1 - 2 * (q - n));
  }
  const mod = (a, b) => ((a % b) + b) % b;

  Motion.scene({
    id: 'e08', duration: T.end, fps: 30,

    setup(M) {
      const R = M.region, show = M.show, isPath = o => o.tag === 'path';
      const wire = o => isPath(o) && o.stroke === '#252d31' && o.sw === 1.6;
      // ── 끊었다 이을 저항 R₂ (원본은 숨기고 반쪽 둘로 다시 그린다)
      R('r2s0', [276, 197, 280, 201], { hide: true, filter: wire });
      R('r2p0', [593, 252, 597, 256], { hide: true, filter: wire });
      M.autoText();
      const at0 = (x, y) => {
        const r = Object.values(M.R).find(q => q.auto && Math.abs(q.rect[0] - x) < 2 && Math.abs(q.rect[1] - y) < 2);
        if (!r) throw new Error('글줄 없음: ' + x + ',' + y);
        return r;
      };
      // 회로 그림 속 글자(I, R₁, V₁, + - …)는 처음부터 보인다
      Object.values(M.R).filter(r => r.auto && r.rect[1] > 160 && r.rect[3] < 317.5).forEach(r => M.keep(r));

      // ── 나타나는 때
      show(at0(28, 131), 0.3, 0.6);
      show(at0(34, 318.8), 1.0, 0.2); show(at0(140, 318.8), 1.15, 0.5);
      show(at0(34, 340.8), T.conS + 0.15, 0.2); show(at0(140, 340.8), T.conS + 0.3, 0.5);
      show(at0(390, 131), T.pan1 - 0.3, 0.6);
      show(at0(431, 318.8), T.pan1 + 0.5, 0.5); show(at0(431, 340.8), TR + 0.1, 0.5);
      M.writeRest(T.out0 + 0.1, T.band - 0.05);
      show('r2s0', T.swap, 0.15, 'fade'); show('r2p0', T.swap, 0.15, 'fade');

      M.camera([{ t: 0, v: [187.5, 262, 345] }, { t: T.pan0, v: [187.5, 262, 345] }, { t: T.pan1, v: [550.5, 262, 345] },
        { t: T.out0, v: [550.5, 262, 345] }, { t: T.out1, v: M.FULL }]);

      // ── 다시 그리는 요소
      S = {};
      const zz = { fill: 'none', stroke: '#252d31', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' };
      const half = d => { const g = M.el('g', {}); M.el('path', Object.assign({ d }, zz), g); return g; };
      S.sL = half('M258 199L261.3333 191L268 207L274.6667 191L278 199'); S.sR = half('M278 199L281.3333 207L288 191L294.6667 207L298 199');
      S.pL = half('M574 254L577.5 246L584.5 262L591.5 246L595 254'); S.pR = half('M595 254L598.5 262L605.5 246L612.5 262L616 254');
      const gD = S.gD = M.el('g', {});
      const pool = p => { const list = []; for (let i = 0; i < Math.floor(p.nom / D) + 2; i++) list.push(M.el('circle', { r: 2.5, 'stroke-width': 0.8 }, gD)); return list; };
      S.ser = pool(SER); S.pin = pool(PIN); S.pb1 = pool(PB1); S.pb2 = pool(PB2); S.pout = pool(POUT);

      // ── 표의 전류·전압 두 줄에 잠깐 긋는 형광펜(끝나기 전에 지워서 마지막 장면은 원본과 같다)
      S.bands = [at0(140, 318.8), at0(431, 318.8), at0(140, 340.8), at0(431, 340.8)].map(r => M.bandBehind(r, '#b0e98d'));
      S.bandEls = Array.from(M.card.querySelectorAll('polygon'));

      M.hud.innerHTML = '<div class="chip" id="swChip"><span class="sw"><i id="swKnob"></i></span><span id="swTxt"></span></div>';
      S.chip = document.getElementById('swChip'); S.knob = document.getElementById('swKnob'); S.txt = document.getElementById('swTxt');
    },

    frame(M, t) {
      const { prog, clamp, ease } = M;
      const swap = 1 - prog(t, T.swap + 0.15, 0.15);
      const dotOp = prog(t, 0, 0.15) * (1 - prog(t, T.fade, 0.4));
      // 저항이 끊어진 정도(0 이어짐 ~ 1 끊어짐)
      const brS = prog(t, T.cutS, 0.18, ease.out) * (1 - prog(t, T.conS - 0.18, 0.18, ease.io));
      const brP = prog(t, TC, 0.18, ease.out) * (1 - prog(t, TR - 0.18, 0.18, ease.io));
      const stopS = t >= T.cutS && t < T.conS, stopP = t >= TC && t < TR;

      const draw = (list, p, phase, o) => {
        const s0 = mod(phase, D);
        list.forEach((c, n) => {
          const s = s0 + n * D;
          if (s > p.nom) { c.style.opacity = 0; return; }
          const q = at(p, s);
          let y = q[1], op = 1;
          if (o.zig) for (const z of o.zig) if (Math.abs(q[1] - z[1]) < 0.01) y += zig(q[0] - z[0], z[2]);
          if (o.inEnd) op *= clamp(s / 6);
          if (o.outEnd) op *= clamp((p.nom - s) / 6);
          if (o.gap && q[0] > o.gap[0] && q[0] < o.gap[1] && Math.abs(q[1] - o.gap[2]) < 0.01) op *= 1 - o.br;   // 끊어진 저항 자리에는 그리지 않는다
          c.setAttribute('cx', q[0].toFixed(2)); c.setAttribute('cy', y.toFixed(2));
          c.setAttribute('fill', o.stop ? '#c3c9cc' : '#6aa8e8'); c.setAttribute('stroke', o.stop ? '#6a767c' : '#345f8b');
          c.style.opacity = op * dotOp;
        });
      };

      // ── 직렬: 길이 하나라 어디서나 같은 빠르기. 한 곳이 끊기면 전부 멈춘다
      const ps = VS * (Math.min(t, T.cutS) + Math.max(0, t - T.conS));
      draw(S.ser, SER, ps, { zig: [[110, 199, 40 / 6], [258, 199, 40 / 6]], inEnd: true, outEnd: true, gap: [257, 299, 199], br: brS, stop: stopS });

      // ── 병렬: 갈림점에서 번갈아 나뉘고(I = I₁ + I₂) 합류점에서 다시 모인다. R₂ 가 끊기면 그 갈래만 멈춘다
      const p1 = C * t, p2 = C * (Math.min(t, TC) + Math.max(0, t - TR)), pm = p1 + p2;
      draw(S.pin, PIN, pm, { inEnd: true });
      draw(S.pb1, PB1, p1 - PIN.len / 2, { zig: [[574, 199, 7]] });
      draw(S.pb2, PB2, p2 - PIN.len / 2 - D / 2, { zig: [[574, 254, 7]], gap: [573, 617, 254], br: brP, stop: stopP });
      draw(S.pout, POUT, pm - PIN.len, { outEnd: true });

      S.sL.setAttribute('transform', `rotate(${(-16 * brS).toFixed(2)} 258 199)`); S.sR.setAttribute('transform', `rotate(${(-16 * brS).toFixed(2)} 298 199)`);
      S.pL.setAttribute('transform', `rotate(${(-16 * brP).toFixed(2)} 574 254)`); S.pR.setAttribute('transform', `rotate(${(-16 * brP).toFixed(2)} 616 254)`);
      S.sL.style.opacity = S.sR.style.opacity = S.pL.style.opacity = S.pR.style.opacity = swap;

      [0, 0.15, 0.45, 0.6].forEach((dt, i) => S.bands[i].set(prog(t, T.band + dt, 0.45, ease.io)));
      const bandOp = 1 - prog(t, T.end - 0.3, 0.25);
      S.bandEls.forEach(e => { e.style.opacity = bandOp; });

      // ── 표시 칸: 지금 보고 있는 회로의 저항 R₂ 가 이어져 있는지
      const br = t < (T.pan0 + T.pan1) / 2 ? brS : brP, k = 1 - br;
      S.knob.style.transform = `translateX(${(46 * k).toFixed(1)}px)`;
      S.knob.style.background = k > 0.5 ? '#345f8b' : '#6a767c';
      S.txt.textContent = k > 0.5 ? '저항 연결' : '저항 끊김';
      S.chip.style.opacity = prog(t, 0.1, 0.2) * (1 - prog(t, T.out0 - 0.1, 0.3));
    }
  });
})();
