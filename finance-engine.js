/* Shared simple daily interest engine. Interest is accrued separately and never capitalized. */
(() => {
  const config = window.J5_CONFIG;
  const payments = [...window.J5_PAYMENTS].sort((a, b) => a.date.localeCompare(b.date));
  const DAY_MS = 86400000;

  function utcDay(value) {
    const [year, month, day] = value.split('-').map(Number);
    return Date.UTC(year, month - 1, day);
  }

  function daysBetween(from, to) {
    return Math.max(0, Math.round((utcDay(to) - utcDay(from)) / DAY_MS));
  }

  function money(value) {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency', currency: 'AUD', maximumFractionDigits: 2
    }).format(value);
  }

  function wholeMoney(value) {
    return new Intl.NumberFormat('en-AU', {
      style: 'currency', currency: 'AUD', maximumFractionDigits: 0
    }).format(value);
  }

  function formatDate(value, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
    return new Intl.DateTimeFormat('en-AU', { timeZone: 'UTC', ...options })
      .format(new Date(utcDay(value)));
  }

  function calculate() {
    let principal = config.total;
    let cumulativeInterest = 0;
    let anchor = config.interestStart;
    const rows = [];

    payments.forEach((payment) => {
      const openingBalance = principal;
      const eligible = payment.date > config.interestStart;
      const days = eligible ? daysBetween(anchor, payment.date) : 0;
      const interest = openingBalance * config.annualRate * days / 365;
      cumulativeInterest += interest;
      principal = Math.max(0, principal - payment.amount);
      if (eligible) anchor = payment.date;
      rows.push({
        ...payment,
        openingBalance,
        days,
        interest,
        closingBalance: principal,
        cumulativeInterest
      });
    });

    const accruedDays = daysBetween(anchor, config.asOf);
    const accruedInterest = principal * config.annualRate * accruedDays / 365;
    cumulativeInterest += accruedInterest;

    return {
      rows,
      totalPaid: payments.reduce((sum, payment) => sum + payment.amount, 0),
      principal,
      accruedDays,
      accruedInterest,
      cumulativeInterest,
      totalOutstanding: principal + cumulativeInterest,
      asOf: config.asOf
    };
  }

  function calculateHypothec() {
    let principal = config.total - payments
      .filter(payment => payment.date < config.hypothecStart)
      .reduce((sum, payment) => sum + payment.amount, 0);
    let anchor = config.hypothecStart;
    let cumulativeInterest = 0;
    const rows = [];

    payments.filter(payment => payment.date >= config.hypothecStart).forEach(payment => {
      const openingBalance = principal;
      const days = daysBetween(anchor, payment.date);
      const interest = openingBalance * config.annualRate * days / 365;
      cumulativeInterest += interest;
      principal = Math.max(0, principal - payment.amount);
      anchor = payment.date;
      rows.push({ ...payment, openingBalance, days, interest, closingBalance: principal, cumulativeInterest });
    });

    const accruedDays = daysBetween(anchor, config.asOf);
    const accruedInterest = principal * config.annualRate * accruedDays / 365;
    cumulativeInterest += accruedInterest;
    return { rows, openingPrincipal: config.total - payments
      .filter(payment => payment.date < config.hypothecStart)
      .reduce((sum, payment) => sum + payment.amount, 0), principal, accruedDays,
      cumulativeInterest, accruedInterest, totalOutstanding: principal + cumulativeInterest };
  }

  window.J5_FINANCE = Object.freeze({
    config, payments, calculate, calculateHypothec, daysBetween, formatDate, money, wholeMoney
  });
})();
