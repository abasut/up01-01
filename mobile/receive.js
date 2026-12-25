/**
 * Приём QR с компьютера: начало → куски по номерам → конец.
 * Пропущенный кусок не выдумывается: «Ждём кусок N».
 */

let html5QrCode = null;
let recvState = null; // { total, chunks: {}, gotStart, gotEnd }

function setReceiveStatus(text, done) {
  const el = document.getElementById('receiveStatus');
  if (!el) return;
  el.textContent = text || '';
  el.classList.toggle('visible', !!text);
  el.classList.toggle('done', !!done);
}

function missingChunk() {
  if (!recvState || !recvState.gotStart || recvState.total == null) return null;
  for (let i = 1; i <= recvState.total; i++) {
    if (!recvState.chunks[i]) return i;
  }
  return null;
}

function tryFinishReceive() {
  if (!recvState || !recvState.gotStart || !recvState.gotEnd) return false;
  const miss = missingChunk();
  if (miss != null) {
    setReceiveStatus('Ждём кусок ' + miss, false);
    return false;
  }

  const history = [];
  const log = [];
  for (let i = 1; i <= recvState.total; i++) {
    const c = recvState.chunks[i];
    if (!c) continue;
    if (c.type === 'history') history.push(c.text);
    else if (c.type === 'log') log.push(c.text);
  }

  if (window.Raschet) {
    if (typeof Raschet.saveHistory === 'function') Raschet.saveHistory(history);
    else localStorage.setItem('ekran_history', JSON.stringify(history));
    if (typeof Raschet.saveLog === 'function') Raschet.saveLog(log);
    else localStorage.setItem('ekran_log', JSON.stringify(log));
  } else {
    localStorage.setItem('ekran_history', JSON.stringify(history));
    localStorage.setItem('ekran_log', JSON.stringify(log));
  }

  if (typeof renderHistory === 'function') renderHistory();

  setReceiveStatus('Приём закончен', true);
  stopReceive(true);
  return true;
}

function onQrDecoded(text) {
  let data;
  try { data = JSON.parse(text); } catch (e) { return; }
  if (!data || !data.kind) return;

  if (!recvState) {
    recvState = { total: null, chunks: {}, gotStart: false, gotEnd: false };
  }

  if (data.kind === 'start') {
    recvState.gotStart = true;
    recvState.total = Number(data.total) || 0;
    setReceiveStatus(recvState.total === 0
      ? 'Начало получено, кусков 0 — ждём конец'
      : 'Начало получено, кусков: ' + recvState.total, false);
  } else if (data.kind === 'chunk') {
    const idx = Number(data.index);
    if (!idx) return;
    recvState.chunks[idx] = { type: data.type, text: data.text };
    const miss = missingChunk();
    if (miss != null) setReceiveStatus('Ждём кусок ' + miss, false);
    else setReceiveStatus('Куски собраны, ждём конец', false);
  } else if (data.kind === 'end') {
    recvState.gotEnd = true;
  }

  tryFinishReceive();
}

async function startReceive() {
  const card = document.getElementById('cameraCard');
  const btn = document.getElementById('btnReceive');
  const stop = document.getElementById('btnStopReceive');
  if (card) card.style.display = 'block';
  if (btn) btn.style.display = 'none';
  if (stop) stop.style.display = 'block';

  recvState = { total: null, chunks: {}, gotStart: false, gotEnd: false };
  setReceiveStatus('Наведите камеру на QR-код компьютера', false);

  if (typeof Html5Qrcode === 'undefined') {
    setReceiveStatus('Библиотека камеры не загрузилась. Проверьте интернет.', false);
    return;
  }

  html5QrCode = new Html5Qrcode('qr-reader');
  try {
    await html5QrCode.start(
      { facingMode: 'environment' },
      { fps: 8, qrbox: { width: 240, height: 240 } },
      function (decoded) { onQrDecoded(decoded); },
      function () {}
    );
  } catch (err) {
    setReceiveStatus('Камера недоступна: ' + (err && err.message ? err.message : err), false);
  }
}

async function stopReceive(keepStatus) {
  const card = document.getElementById('cameraCard');
  const btn = document.getElementById('btnReceive');
  const stop = document.getElementById('btnStopReceive');
  if (card) card.style.display = 'none';
  if (btn) btn.style.display = 'block';
  if (stop) stop.style.display = 'none';

  if (html5QrCode) {
    try { await html5QrCode.stop(); } catch (e) {}
    try { html5QrCode.clear(); } catch (e) {}
    html5QrCode = null;
  }
  if (!keepStatus) setReceiveStatus('', false);
}
