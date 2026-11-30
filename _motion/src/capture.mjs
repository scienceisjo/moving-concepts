// 모션 카드 HTML을 한 프레임씩 찍어 MP4로 묶는다. 설치할 것 없이 이 컴퓨터의 Chrome 과 ffmpeg 를 쓴다.
//   node capture.mjs video <html> <out.mp4>
//   node capture.mjs shots <html> <outDir> 0,1.5,3 [scale]
//   node capture.mjs eval  <html> "<js 식>"
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FFMPEG = 'C:/Users/user/AppData/Local/Programs/Python/Python314/Lib/site-packages/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v7.1.exe';
const TMP = process.env.CAP_TMP || os.tmpdir();
const W = 1350, H = 1080;

const sleep = ms => new Promise(r => setTimeout(r, ms));
const getJSON = url => new Promise((res, rej) => {
  http.get(url, r => { let d = ''; r.on('data', c => (d += c)); r.on('end', () => { try { res(JSON.parse(d)); } catch (e) { rej(e); } }); }).on('error', rej);
});

async function openPage(file, raw) {
  const profile = fs.mkdtempSync(path.join(TMP, 'chrome-'));
  const proc = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run',
    '--no-default-browser-check', '--disable-extensions', '--disable-background-networking', '--hide-scrollbars',
    '--force-device-scale-factor=1', '--disable-gpu', '--renderer-process-limit=1', '--js-flags=--max-old-space-size=384', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore', windowsHide: true });
  let port = 0;
  for (let i = 0; i < 150 && !port; i++) {
    const f = path.join(profile, 'DevToolsActivePort');
    if (fs.existsSync(f)) port = parseInt(fs.readFileSync(f, 'utf8').split('\n')[0], 10) || 0;
    if (!port) await sleep(100);
  }
  if (!port) throw new Error('Chrome 이 뜨지 않았습니다');
  const target = (await getJSON(`http://127.0.0.1:${port}/json/list`)).find(t => t.type === 'page');
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map(), listeners = new Set();
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) {
      const p = pending.get(m.id); pending.delete(m.id);
      m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result);
    } else if (m.method) for (const h of listeners) h(m);
  };
  const send = (method, params = {}) => new Promise((res, rej) => {
    const i = ++id;
    const timer = setTimeout(() => { pending.delete(i); rej(new Error('크롬 응답 없음: ' + method)); }, 60000);
    pending.set(i, { res: v => { clearTimeout(timer); res(v); }, rej: e => { clearTimeout(timer); rej(e); } });
    ws.send(JSON.stringify({ id: i, method, params }));
  });
  listeners.add(m => {
    if (m.method === 'Runtime.exceptionThrown') console.error('[page error]', JSON.stringify(m.params.exceptionDetails).slice(0, 600));
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') console.error('[console]', m.params.args.map(a => a.value || a.description).join(' ').slice(0, 600));
  });
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  const loaded = new Promise(res => { const h = m => { if (m.method === 'Page.loadEventFired') { listeners.delete(h); res(); } }; listeners.add(h); });
  await send('Page.navigate', { url: pathToFileURL(path.resolve(file)).href + '?capture=1' + (raw ? '&raw=1' : '') });
  await loaded;
  const evalJS = async expr => {
    const r = await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 900));
    return r.result.value;
  };
  const ready = await evalJS('window.__ready');
  if (typeof ready === 'string' && ready.startsWith('ERR')) throw new Error(ready);
  const shot = async (scale = 1) => Buffer.from((await send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true, clip: { x: 0, y: 0, width: W, height: H, scale } })).data, 'base64');
  const close = async () => {
    send('Browser.close').catch(() => { /* 이미 닫힘 */ });
    await sleep(500);
    try { ws.close(); } catch (e) { /* */ }
    try { proc.kill(); } catch (e) { /* */ }
    await sleep(300);
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* */ }
  };
  return { evalJS, shot, close, send };
}

const [mode, file, a3, a4, a5, a6] = process.argv.slice(2);
const page = await openPage(file, mode === 'scan');
let closed = false;
try {
  if (mode === 'pdf') {
    // 카드 한 장(900×720 CSS px)을 PDF 한 쪽으로. 글자는 글자로 남는다(PyMuPDF 가 글줄을 읽는다).
    const r = await page.send('Page.printToPDF', { paperWidth: 900 / 96, paperHeight: 720 / 96, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0,
      printBackground: true, preferCSSPageSize: true, scale: 1 });
    fs.writeFileSync(a3, Buffer.from(r.data, 'base64'));
    if (a4) fs.writeFileSync(a4, await page.shot(1));
    console.log('pdf ->', a3);
    await page.close(); closed = true;
    process.exit(0);
  }
  const info = await page.evalJS('({duration: __motion.duration, fps: __motion.fps})');
  if (mode === 'eval') {
    console.log(JSON.stringify(await page.evalJS(a3), null, 1));
  } else if (mode === 'shots') {
    fs.mkdirSync(a3, { recursive: true });
    const base = a6 || path.basename(file).slice(0, 12).replace(/[^\w가-힣]/g, '');
    for (const t of a4.split(',').map(Number)) {
      await page.evalJS(`__motion.renderAt(${t})`);
      const name = path.join(a3, `${base}_${t.toFixed(2).replace('.', 'p')}.png`);
      fs.writeFileSync(name, await page.shot(a5 ? Number(a5) : 1));
      console.log(name);
    }
  } else if (mode === 'scan') {
    // 장면을 0.1초 간격으로 찍어, 바로 앞 장면과 똑같은지(=화면이 멈춰 있는지) 적는다
    const step = 0.1, n = Math.round(info.duration / step), same = [];
    let prev = null;
    for (let i = 0; i <= n; i++) {
      await page.evalJS(`__motion.renderAt(${(i * step).toFixed(3)})`);
      const png = await page.shot(0.35);
      same.push(prev !== null && Buffer.compare(prev, png) === 0 ? 1 : 0);
      prev = png;
    }
    console.log('SCAN ' + JSON.stringify({ duration: info.duration, step, same }));
  } else if (mode === 'video') {
    // 메모리를 아끼려고 두 단계로 나눈다: ① 크롬으로 프레임을 파일로 찍고 크롬을 닫은 뒤 ② ffmpeg 로 묶는다
    const n = Math.round(info.duration * info.fps) + 1;
    const dir = fs.mkdtempSync(path.join(TMP, 'frames-'));
    const t0 = Date.now();
    try {
      for (let i = 0; i < n; i++) {
        await page.evalJS(`__motion.renderAt(${(i / info.fps).toFixed(5)})`);
        fs.writeFileSync(path.join(dir, 'f' + String(i).padStart(5, '0') + '.png'), await page.shot(1));
      }
      await page.close(); closed = true;
      const ff = spawn(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', '-framerate', String(info.fps), '-i', path.join(dir, 'f%05d.png'),
        '-an', '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-threads', '2', '-crf', '15',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', a3], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
      let err = ''; ff.stderr.on('data', d => (err += d));
      const code = await new Promise(res => ff.on('close', res));
      if (code !== 0) throw new Error('ffmpeg(' + code + ') ' + err.slice(0, 400));
    } finally {
      try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) { /* */ }
    }
    console.log(`${n} frames, ${info.duration.toFixed(1)}s @${info.fps}fps -> ${a3} (${(fs.statSync(a3).size / 1024).toFixed(0)} KB, ${((Date.now() - t0) / 1000).toFixed(0)}s)`);
  }
} finally {
  if (!closed) await page.close();
}
process.exit(0);
