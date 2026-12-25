/**
 * Передача истории и журнала на телефон через QR-коды.
 * Куски: начало (число), куски 1..N, конец. Смена каждые 2 секунды.
 */

let transferTimer = null;
let transferFrames = [];
let transferIndex = 0;

function loadHist() {
  try {
    if (window.Raschet && Raschet.loadHistory) return Raschet.loadHistory();
    return JSON.parse(localStorage.getItem('ekran_history') || '[]');
  } catch (e) { return []; }
}
function loadLg() {
  try {
    if (window.Raschet && Raschet.loadLog) return Raschet.loadLog();
    return JSON.parse(localStorage.getItem('ekran_log') || '[]');
  } catch (e) { return []; }
}
function buildTransferFrames() {
  const history = loadHist();
  const log = loadLg();

  const chunks = [];
  history.forEach(function (line, i) {
    chunks.push({ type: 'history', n: i + 1, text: line });
  });
  log.forEach(function (line, i) {
    chunks.push({ type: 'log', n: history.length + i + 1, text: line });
  });

  const total = chunks.length;
  const frames = [];

  frames.push({
    label: 'Начало',
    payload: JSON.stringify({ kind: 'start', total: total, app: 'ekran' })
  });

  chunks.forEach(function (c, idx) {
    frames.push({
      label: 'Кусок ' + (idx + 1) + ' из ' + total,
      payload: JSON.stringify({
        kind: 'chunk',
        index: idx + 1,
        total: total,
        type: c.type,
        text: c.text
      })
    });
  });

  frames.push({
    label: 'Конец',
    payload: JSON.stringify({ kind: 'end', total: total, app: 'ekran' })
  });

  return frames;
}

function showFrame(frame) {
  const img = document.getElementById('qrImage');
  const label = document.getElementById('qrLabel');
  if (!img || !label) return;

  // QR через публичный API (для учебной демонстрации)
  const url = 'https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=' +
    encodeURIComponent(frame.payload);
  img.src = url;
  label.textContent = frame.label;
}

function tickTransfer() {
  if (!transferFrames.length) return;
  showFrame(transferFrames[transferIndex]);
  transferIndex = (transferIndex + 1) % transferFrames.length;
}

function startTransfer() {
  transferFrames = buildTransferFrames();
  transferIndex = 0;

  const panel = document.getElementById('transferPanel');
  if (panel) panel.style.display = 'block';

  tickTransfer();
  if (transferTimer) clearInterval(transferTimer);
  transferTimer = setInterval(tickTransfer, 2000);
}

function stopTransfer() {
  if (transferTimer) {
    clearInterval(transferTimer);
    transferTimer = null;
  }
  const panel = document.getElementById('transferPanel');
  if (panel) panel.style.display = 'none';
}
