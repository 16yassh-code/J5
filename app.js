(() => {
  const finance = window.J5_FINANCE;
  const summary = finance.calculate();
  const hypothec = finance.calculateHypothec();
  const page = document.body.dataset.page;
  const money = finance.money;
  const whole = finance.wholeMoney;
  const fmtDate = finance.formatDate;
  const pct = finance.config.annualRate * 100;

  function setText(id, value) {
    document.querySelectorAll(`[id="${id}"], [data-bind="${id}"]`).forEach(node => { node.textContent = value; });
  }

  function renderNav() {
    const links = [
      { key: 'home', href: './index.html', label: 'Overview', icon: '⌂' },
      { key: 'payments', href: './payment-details.html', label: 'Payments', icon: '↗' },
      { key: 'analysis', href: './interest-analysis.html', label: 'Interest', icon: '％' }
    ];
    const desktop = document.getElementById('desktopNav');
    const mobile = document.getElementById('bottomNav');
    if (desktop) desktop.innerHTML = links.map(link => `<a class="nav-link" href="${link.href}"${link.key === page ? ' aria-current="page"' : ''}>${link.label}</a>`).join('');
    if (mobile) mobile.innerHTML = links.map(link => `<a class="bottom-link" href="${link.href}"${link.key === page ? ' aria-current="page"' : ''}><span aria-hidden="true">${link.icon}</span><span>${link.label}</span></a>`).join('');
  }

  function setSummaries() {
    setText('asOfDate', `Calculated through ${fmtDate(summary.asOf)}`);
    setText('principalValue', whole(summary.principal));
    setText('outstandingValue', money(summary.totalOutstanding));
    setText('interestValue', money(summary.cumulativeInterest));
    setText('heroPrincipal', whole(summary.principal));
    setText('heroInterest', money(summary.cumulativeInterest));
    setText('paidValue', whole(summary.totalPaid));
    setText('paymentCount', String(summary.rows.length));
    setText('interestRate', `${pct.toFixed(1)}% p.a.`);
    setText('formulaRate', `${pct.toFixed(1)}% ÷ 365`);
    setText('formulaText', `Simple interest = opening principal × ${pct.toFixed(1)}% × days ÷ 365. Interest is tracked separately and is not capitalized.`);
    setText('hypothecInterest', money(hypothec.cumulativeInterest));
    setText('hypothecPrincipal', whole(hypothec.principal));
    setText('hypothecStartPrincipal', whole(hypothec.openingPrincipal));
    setText('hypothecRate', `${pct.toFixed(1)}% p.a.`);
  }

  function renderPayments(containerId, limit = Infinity) {
    const list = document.getElementById(containerId);
    if (!list) return;
    list.innerHTML = summary.rows.slice().reverse().slice(0, limit).map(row => `
      <article class="payment-row">
        <div><div class="payment-date">${fmtDate(row.date)}</div><div class="payment-type">${row.type}</div></div>
        <div class="payment-balance">Principal after payment: ${whole(row.closingBalance)}</div>
        <div class="payment-amount">−${whole(row.amount)}</div>
      </article>`).join('');
  }

  function tableCell(value, label, classes = '') {
    return `<td data-label="${label}"${classes ? ` class="${classes}"` : ''}>${value}</td>`;
  }

  function renderAnalysisRows(rows, targetId, isHypothec = false) {
    const target = document.getElementById(targetId);
    if (!target) return;
    target.innerHTML = rows.map(row => `<tr>
      ${tableCell(`<strong>${fmtDate(row.date)}</strong>`, 'Date')}
      ${tableCell(whole(row.openingBalance), 'Opening balance')}
      ${tableCell(row.days, 'Days')}
      ${tableCell(money(row.interest), 'Interest', 'money')}
      ${tableCell(whole(row.closingBalance), 'Closing balance', 'cyan-text')}
      ${tableCell(money(row.cumulativeInterest), 'Cumulative interest')}
      ${tableCell(`−${whole(row.amount)}`, 'Payment')}
    </tr>`).join('');
  }

  function renderChart() {
    const svg = document.getElementById('balanceChart');
    if (!svg) return;
    const principalAtInterestStart = finance.config.total - summary.rows
      .filter(row => row.date < finance.config.interestStart)
      .reduce((sum, row) => sum + row.amount, 0);
    const points = [{ date: finance.config.interestStart, principal: principalAtInterestStart }]
      .concat(summary.rows.filter(row => row.date >= finance.config.interestStart).map(row => ({ date: row.date, principal: row.closingBalance })));
    const width = 620, height = 205, pad = { x: 12, y: 18, bottom: 24 };
    const min = Math.min(...points.map(point => point.principal));
    const max = finance.config.total;
    const span = Math.max(1, max - min);
    const dateStart = Date.parse(`${finance.config.interestStart}T00:00:00Z`);
    const dateEnd = Date.parse(`${summary.asOf}T00:00:00Z`);
    const dateSpan = Math.max(1, dateEnd - dateStart);
    const coords = points.map(point => ({
      x: pad.x + ((Date.parse(`${point.date}T00:00:00Z`) - dateStart) / dateSpan) * (width - pad.x * 2),
      y: pad.y + ((max - point.principal) / span) * (height - pad.y - pad.bottom)
    }));
    const line = coords.map((point, index) => `${index ? 'L' : 'M'} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`).join(' ');
    const area = `${line} L ${coords.at(-1).x.toFixed(1)} ${height - pad.bottom} L ${coords[0].x.toFixed(1)} ${height - pad.bottom} Z`;
    const last = coords.at(-1);
    svg.innerHTML = `<defs><linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5ee3f4" stop-opacity=".24"/><stop offset="100%" stop-color="#5ee3f4" stop-opacity="0"/></linearGradient></defs>
      <line class="chart-gridline" x1="0" y1="22" x2="620" y2="22"/><line class="chart-gridline" x1="0" y1="90" x2="620" y2="90"/><line class="chart-gridline" x1="0" y1="174" x2="620" y2="174"/>
      <path class="chart-area" d="${area}"/><path class="chart-line" d="${line}"/><circle class="chart-dot" cx="${last.x.toFixed(1)}" cy="${last.y.toFixed(1)}" r="5"/>
      <text class="chart-label" x="4" y="15">${whole(max)}</text><text class="chart-label" x="4" y="169">${whole(min)}</text>`;
  }

  function renderHypothecRows() {
    const tbody = document.getElementById('hypothecRows');
    if (!tbody) return;
    tbody.innerHTML = hypothec.rows.map(row => `<tr>
      ${tableCell(`<strong>${fmtDate(row.date)}</strong>`, 'Date')}
      ${tableCell(whole(row.openingBalance), 'Opening balance')}
      ${tableCell(row.days, 'Days')}
      ${tableCell(money(row.interest), 'Interest', 'money')}
      ${tableCell(whole(row.closingBalance), 'Closing balance', 'cyan-text')}
      ${tableCell(money(row.cumulativeInterest), 'Cumulative interest')}
      ${tableCell(`−${whole(row.amount)}`, 'Payment')}
    </tr>`).join('');
  }

  renderNav();
  setSummaries();
  renderChart();
  renderPayments('recentPayments', 5);
  renderPayments('allPayments');
  renderAnalysisRows(summary.rows, 'analysisRows');
  renderHypothecRows();
})();
