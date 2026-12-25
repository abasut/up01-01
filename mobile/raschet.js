/**
 * Файл расчёта — цены, фраза, запись в историю и журнал.
 * В файле формы ставок быть не должно.
 */

const PRICES = {
  '2D': 350,
  '3D': 480,
  'IMAX': 700
};

const MORNING_DIVISION = 2;
const VALID_SESSIONS = ['обычно', 'утро'];

const HISTORY_KEY = 'ekran_history';
const LOG_KEY = 'ekran_log';

// ——— Журнал ———

function loadLog() {
  try {
    const raw = localStorage.getItem(LOG_KEY);
    if (!raw) return [];
    const lines = JSON.parse(raw);
    return Array.isArray(lines) ? lines : [];
  } catch (e) {
    return [];
  }
}

function saveLog(lines) {
  localStorage.setItem(LOG_KEY, JSON.stringify(lines));
}

function writeLog(level, message) {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  const stamp = `${h}:${m}:${s}`;
  const line = `[${level}] ${stamp} ${message}`;

  const lines = loadLog();
  lines.push(line);
  saveLog(lines);

  if (level === 'ERROR') {
    console.error(line);
  } else {
    console.info(line);
  }
  return line;
}

// ——— История ———

function loadHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const lines = JSON.parse(raw);
    return Array.isArray(lines) ? lines : [];
  } catch (e) {
    return [];
  }
}

function saveHistory(lines) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(lines));
}

function clearHistoryStorage() {
  localStorage.removeItem(HISTORY_KEY);
}

function getCurrentTime() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

/**
 * Главная функция расчёта.
 * Принимает объект полей, возвращает результат для формы.
 * { ok: true, phrase, historyLine, history } или { ok: false, message }
 */
function calculateTicket(fields) {
  const seats = Number(fields.seatsStr);
  const seatsOk = Number.isInteger(seats) && seats > 0 && String(seats) === fields.seatsStr;
  const hallOk = fields.hall !== '';
  const formatOk = Object.prototype.hasOwnProperty.call(PRICES, fields.format);
  const sessionOk = VALID_SESSIONS.includes(fields.session);

  // Пустой сотрудник — не ошибка
  if (!(hallOk && seatsOk && formatOk && sessionOk)) {
    writeLog('ERROR', 'Ввод не принят');
    return { ok: false, message: 'Ввод не принят' };
  }

  let price = PRICES[fields.format];
  if (fields.session === 'утро') {
    price = price / MORNING_DIVISION;
  }
  const total = seats * price;
  const phrase = `Билетный сбор сеанса: ${total}`;

  const time = getCurrentTime();
  const emp = fields.employee || '';
  var historyLine = `${time}, ${emp}, ${fields.hall}, ${fields.seatsStr}, ${fields.format}, ${fields.session} — ${phrase}`;
  
  if (emp == ""){
    historyLine = `${time}, ${fields.hall}, ${fields.seatsStr}, ${fields.format}, ${fields.session} — ${phrase}`;
  } 
  
  const history = loadHistory();
  history.push(historyLine);
  saveHistory(history);

  writeLog('INFO', `принят запрос: ${historyLine}`);

  return {
    ok: true,
    phrase: phrase,
    historyLine: historyLine,
    history: history
  };
}

function clearHistoryAndLogInfo() {
  clearHistoryStorage();
  writeLog('INFO', 'история очищена');
  return [];
}

// Экспорт для браузера (без modules)
window.Raschet = {
  calculateTicket,
  loadHistory,
  saveHistory,
  clearHistoryAndLogInfo,
  loadLog,
  saveLog
};
