// All amounts stay in the browser. Accept plain digits and groups of three.
document.querySelectorAll('[data-cost-model]').forEach(panel => {
  const fields = Array.from(panel.querySelectorAll('input'));
  const result = panel.querySelector('output');
  const rubles = new Intl.NumberFormat('ru-RU', {style: 'currency', currency: 'RUB', maximumFractionDigits: 2, minimumFractionDigits: 0});

  function readNumber(field) {
    const text = field.value.trim();
    if (!/^(?:[0-9]{1,9}|[0-9]{1,3}(?:[ \u00a0\u202f][0-9]{3}){1,2})$/.test(text)) return NaN;
    return Number(text.replace(/\s/g, ''));
  }

  function calculate() {
    const values = fields.map(readNumber);
    fields.forEach((field, i) => field.setAttribute('aria-invalid', String(Number.isNaN(values[i]))));
    if (values.some(Number.isNaN)) {
      result.textContent = 'Заполните все поля целыми числами от 0 до 999 999 999. Например, 10 000.';
      return;
    }
    if (panel.dataset.costModel === 'cac') {
      const [ads, team, services, buyers] = values;
      result.textContent = buyers ? 'Один новый клиент обходится в ' + rubles.format((ads + team + services) / buyers)
        : 'Без новых клиентов рассчитать CAC пока нельзя.';
      return;
    }
    const [perOrder, ads, fixed, previous] = values;
    if (!perOrder) {
      result.textContent = 'Введите в первое поле сумму больше нуля. Если с процедуры ничего не остаётся, покрыть расходы за счёт заказов не получится.';
      return;
    }
    const costs = ads + fixed;
    const count = n => n + ' ' + (n % 100 >= 11 && n % 100 <= 14 ? 'процедур'
      : n % 10 === 1 ? 'процедуру' : [2, 3, 4].includes(n % 10) ? 'процедуры' : 'процедур');
    result.textContent = 'Чтобы покрыть расходы, нужно провести ' + count(Math.ceil(costs / perOrder))
      + '. Чтобы заработать больше, чем в прошлом месяце, нужно провести ' + count(Math.floor((costs + previous) / perOrder) + 1) + '.';
  }
  panel.addEventListener('input', calculate);
  panel.addEventListener('focusout', event => {
    if (!fields.includes(event.target)) return;
    const value = readNumber(event.target);
    if (Number.isFinite(value)) event.target.value = value.toLocaleString('ru-RU');
  });
  calculate();
});
