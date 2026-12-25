/**
 * Файл формы — читает поля, показывает историю, вызывает расчёт.
 * Цен (PRICES) здесь нет.
 */

function readFields() {
  return {
    employee: document.getElementById('employee').value.trim(),
    hall: document.getElementById('hall').value.trim(),
    seatsStr: document.getElementById('seats').value.trim(),
    format: document.getElementById('format').value,
    session: document.getElementById('session').value
  };
}

function showMessage(text, success) {
  const resultEl = document.getElementById('result');
  resultEl.textContent = text;
  resultEl.className = 'result visible ' + (success ? 'success' : 'error');
}

function renderHistory(lines) {
  const historyEl = document.getElementById('history');
  historyEl.innerHTML = '';

  if (!lines || lines.length === 0) {
    historyEl.innerHTML = '<div class="history-empty">История пуста</div>';
    return;
  }

  lines.forEach(function (line) {
    const row = document.createElement('div');
    row.className = 'history-row';
    row.textContent = line;
    historyEl.appendChild(row);
  });
}

function calculate() {
  const fields = readFields();
  const result = window.Raschet.calculateTicket(fields);

  if (result.ok) {
    showMessage(result.phrase, true);
    renderHistory(result.history);
  } else {
    showMessage(result.message, false);
    // историю не меняем
  }
}

function clearAll() {
  document.getElementById('hall').value = '';
  document.getElementById('seats').value = '';
  document.getElementById('format').value = '';
  document.getElementById('session').value = '';
  // сотрудника не очищаем

  const result = document.getElementById('result');
  result.className = 'result';
  result.textContent = '';

  const empty = window.Raschet.clearHistoryAndLogInfo();
  renderHistory(empty);
}

function setExample(hall, seats, format, session) {
  document.getElementById('hall').value = hall;
  document.getElementById('seats').value = seats;
  document.getElementById('format').value = format;
  document.getElementById('session').value = session;
}

function initHistory() {
  const lines = window.Raschet.loadHistory();
  renderHistory(lines);
}

['employee', 'hall', 'seats', 'format', 'session'].forEach(function (id) {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') calculate();
    });
  }
});

document.addEventListener('DOMContentLoaded', function () {
  initHistory();
});
