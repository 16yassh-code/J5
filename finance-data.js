/* Shared source of truth for every J5 page. */
window.J5_CONFIG = Object.freeze({
  total: 37000,
  annualRate: 0.075,
  interestStart: '2026-05-18',
  asOf: '2026-12-25'
});

window.J5_PAYMENTS = Object.freeze([
  { date: '2026-04-07', amount: 1000, type: 'Down payment' },
  { date: '2026-04-27', amount: 10000, type: 'Down payment' },
  { date: '2026-05-05', amount: 1500, type: 'Down payment' },
  { date: '2026-05-20', amount: 1000, type: 'Down payment' },
  { date: '2026-05-22', amount: 1500, type: 'Down payment' },
  { date: '2026-06-04', amount: 1000, type: 'Down payment' },
  { date: '2026-06-18', amount: 1250, type: 'Down payment' },
  { date: '2026-08-06', amount: 1600, type: 'Down payment' },
  { date: '2026-08-16', amount: 800, type: 'Down payment' },
  { date: '2026-08-20', amount: 1000, type: 'Down payment' },
  { date: '2026-08-26', amount: 350, type: 'Down payment' },
  { date: '2026-08-27', amount: 1000, type: 'Down payment' },
  { date: '2026-09-06', amount: 1000, type: 'Down payment' },
  { date: '2026-09-13', amount: 500, type: 'Down payment' },
  { date: '2026-09-17', amount: 1000, type: 'Down payment' },
  { date: '2026-10-29', amount: 3000, type: 'Down payment' },
  { date: '2026-11-16', amount: 1700, type: 'Down payment' },
  { date: '2026-11-17', amount: 1100, type: 'Down payment' },
  { date: '2026-11-19', amount: 700, type: 'Down payment' },
  { date: '2026-12-03', amount: 2200, type: 'Down payment' },
  { date: '2026-12-11', amount: 700, type: 'Down payment' },
  { date: '2026-12-17', amount: 1500, type: 'Down payment' },
  { date: '2026-12-25', amount: 1000, type: 'Down payment' }
].map(Object.freeze));
