import { categories, getState, monthLabel } from './data.js';
import { comparisonChart, donutChart, progress } from './charts.js';

export function escapeHTML(value) {
  return String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char]);
}
export function cash(value) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(value);
}
export function dateLabel(value) {
  return new Date(value + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
function entries(month) {
  return getState().transactions[month] || [];
}
function totals(month) {
  const list = entries(month);
  const income = list.filter((tx) => tx.type === 'income').reduce((sum, tx) => sum + Number(tx.amount), 0);
  const spent = list.filter((tx) => tx.type === 'expense').reduce((sum, tx) => sum + Number(tx.amount), 0);
  const saved = getState().contributions[month] || 0;
  return { income, spent, saved, remaining: income - spent - saved };
}
function spendingByCategory(month) {
  const totalsByCategory = Object.fromEntries(categories.map((item) => [item.name, 0]));
  entries(month).filter((tx) => tx.type === 'expense').forEach((tx) => {
    totalsByCategory[tx.category] = (totalsByCategory[tx.category] || 0) + Number(tx.amount);
  });
  return categories.map((item) => ({ ...item, spent: totalsByCategory[item.name] || 0, budget: Number(getState().budgets[item.name] ?? item.budget) }));
}
function shell(active, content) {
  const state = getState();
  const links = [
    ['/', 'Overview'], ['/transactions', 'Transactions'], ['/categories', 'Categories'], ['/goals', 'Savings goals'], ['/reports', 'Reports'],
  ];
  return '<header class="topbar"><a class="brand" href="#/" aria-label="Marlowe Ledger home"><span class="brand-mark">M</span><span><strong>Marlowe</strong><small>HOUSEHOLD LEDGER</small></span></a><div class="topbar-right"><span class="household-label">The Marlowe Household</span><label class="month-select-wrap"><span class="sr-only">Choose budget month</span><select id="month-switch"><option value="2026-11"' + (state.month === '2026-11' ? ' selected' : '') + '>November 2026</option><option value="2026-10"' + (state.month === '2026-10' ? ' selected' : '') + '>October 2026</option></select></label></div></header><nav class="main-nav" aria-label="Main navigation">' + links.map(([path, label]) => '<a href="#' + path + '" class="' + (active === path ? 'active' : '') + '"' + (active === path ? ' aria-current="page"' : '') + '>' + label + '</a>').join('') + '<span class="nav-spacer"></span><button class="text-button reset-button" id="reset-data" type="button">Reset demo data</button></nav><main class="page">' + content + '</main><footer class="footer"><span>Made for real family decisions, one month at a time.</span><span>All figures in USD · Demo household</span></footer>';
}
function heading(eyebrow, title, note, extra) {
  return '<div class="page-heading"><div><div class="eyebrow">' + eyebrow + '</div><h1>' + title + '</h1>' + (note ? '<p>' + note + '</p>' : '') + '</div>' + (extra || '') + '</div>';
}
function metric(label, value, note, tone, icon) {
  return '<article class="metric-card ' + tone + '"><div class="metric-top"><span>' + label + '</span><span class="metric-icon">' + icon + '</span></div><strong>' + cash(value) + '</strong><small>' + note + '</small></article>';
}
function runningBalances(month) {
  let balance = 0;
  const result = {};
  entries(month).slice().sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)).forEach((tx) => {
    balance += tx.type === 'income' ? Number(tx.amount) : -Number(tx.amount);
    result[tx.id] = balance;
  });
  return result;
}
function txRows(list, balances) {
  return list.map((tx) => '<tr><td class="date-cell">' + dateLabel(tx.date) + '</td><td><span class="tx-name">' + escapeHTML(tx.description) + '</span></td><td><span class="category-pill">' + escapeHTML(tx.category) + '</span></td><td class="amount ' + (tx.type === 'income' ? 'positive' : '') + '">' + (tx.type === 'income' ? '+' : '−') + cash(tx.amount) + '</td><td><span class="type-label ' + tx.type + '">' + (tx.type === 'income' ? 'Income' : 'Expense') + '</span></td><td class="running-cell">' + cash(balances[tx.id] || 0) + '</td><td><button class="delete-button" type="button" data-delete="' + escapeHTML(tx.id) + '" aria-label="Delete ' + escapeHTML(tx.description) + '">×</button></td></tr>').join('');
}
function budgetRow(item) {
  const left = item.budget - item.spent;
  const over = left < 0;
  return '<div class="budget-row"><div class="budget-label"><span class="category-dot" style="background:' + item.color + '"></span><span>' + item.name + '</span></div><div class="budget-meter">' + progress(item.spent, item.budget, over ? '#bd6550' : item.color) + '</div><span class="budget-value">' + cash(item.spent) + '<small> / ' + cash(item.budget) + '</small></span></div>';
}
export function dashboard() {
  const state = getState();
  const month = state.month;
  const sum = totals(month);
  const cats = spendingByCategory(month);
  const chartItems = cats.filter((item) => item.spent > 0).sort((a, b) => b.spent - a.spent);
  const recent = entries(month).slice().sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).slice(0, 5);
  const days = month === '2026-11' ? 30 : 31;
  const daily = Math.max(0, sum.remaining / days);
  const budgetColumns = [cats.slice(0, 6), cats.slice(6)];
  const content = heading('YOUR MONTH, IN FOCUS', 'A steadier view of money.', monthLabel(month) + ' · You have ' + cash(sum.remaining) + ' available after bills and savings.', '<div class="daily-note"><span class="daily-icon">↗</span><div><small>FLEXIBLE MONEY / DAY</small><strong>' + cash(daily) + '</strong></div></div>') +
    '<section class="metrics-grid" aria-label="Monthly totals">' + metric('Income', sum.income, 'Paychecks + other income', 'income-metric', '↗') + metric('Spent', sum.spent, 'Everyday household spending', 'spent-metric', '↘') + metric('Saved', sum.saved, 'Set aside toward your goals', 'saved-metric', '✳') + metric('Remaining', sum.remaining, 'After spending and savings', 'remaining-metric', '◎') + '</section>' +
    '<section class="overview-grid"><article class="panel flow-panel"><div class="panel-heading"><div><div class="eyebrow">CASH FLOW</div><h2>Where this month stands</h2></div><span class="quiet-badge">Plan with room</span></div><div class="flow-insight"><span>Income covers spending</span><strong>' + cash(sum.income - sum.spent) + '</strong><small>before savings transfers</small></div><div class="chart-wrap">' + comparisonChart(sum.income, sum.spent, sum.saved) + '</div><div class="chart-footnote"><span><i class="legend-dot green"></i>Income</span><span><i class="legend-dot amber"></i>Spent</span><span><i class="legend-dot sage"></i>Saved</span></div></article><article class="panel category-mix"><div class="panel-heading"><div><div class="eyebrow">SPENDING MIX</div><h2>What your dollars did</h2></div><a class="inline-link" href=\"#/categories\">Budgets ↗</a></div><div class="donut-layout">' + donutChart(chartItems, sum.spent) + '<div class="mix-legend">' + chartItems.slice(0, 5).map((item) => '<div><i class="legend-dot" style="background:' + item.color + '"></i><span>' + item.name + '</span><strong>' + Math.round(item.spent / Math.max(sum.spent, 1) * 100) + '%</strong></div>').join('') + (chartItems.length > 5 ? '<small>+' + (chartItems.length - 5) + ' more categories</small>' : '') + '</div></div><p class="panel-note">Housing is the largest fixed cost; groceries are the largest flexible one.</p></article></section>' +
    '<section class="lower-grid"><article class="panel budget-overview"><div class="panel-heading"><div><div class="eyebrow">CATEGORY PACE</div><h2>Budget check-in</h2></div><a class="inline-link" href=\"#/categories\">Edit limits ↗</a></div><div class="budget-columns">' + budgetColumns.map((column) => '<div>' + column.map(budgetRow).join('') + '</div>').join('') + '</div><div class="budget-summary"><span>Across ' + cats.length + ' spending categories</span><strong>' + cash(cats.reduce((n, item) => n + item.budget, 0)) + ' planned</strong></div></article><div class="side-stack"><article class="panel goal-mini"><div class="panel-heading"><div><div class="eyebrow">SAVING WITH PURPOSE</div><h2>Goals in progress</h2></div><a class="inline-link" href=\"#/goals\">View all ↗</a></div><div class="goal-mini-list">' + state.goals.map((goal) => '<div class="goal-mini-row"><span class="goal-icon" style="color:' + goal.color + '">' + goal.icon + '</span><div class="goal-mini-main"><div><strong>' + escapeHTML(goal.name) + '</strong><span>' + cash(goal.balance) + ' <small>/ ' + cash(goal.target) + '</small></span></div>' + progress(goal.balance, goal.target, goal.color) + '</div></div>').join('') + '</div></article><article class="panel recent-panel"><div class="panel-heading"><div><div class="eyebrow">JUST RECORDED</div><h2>Recent activity</h2></div><a class="inline-link" href=\"#/transactions\">All activity ↗</a></div><div class="recent-list">' + recent.map((tx) => '<div class="recent-row"><span class="recent-date">' + dateLabel(tx.date) + '</span><span class="recent-name">' + escapeHTML(tx.description) + '</span><strong class="' + (tx.type === 'income' ? 'positive' : '') + '">' + (tx.type === 'income' ? '+' : '−') + cash(tx.amount) + '</strong></div>').join('') + '</div></article></div></section>';
  return shell('/', content);
}
export function transactions() {
  const state = getState();
  const month = state.month;
  const sum = totals(month);
  const all = entries(month).slice().sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const balances = runningBalances(month);
  const categoriesForForm = categories.map((item) => '<option' + (item.name === 'Groceries' ? ' selected' : '') + '>' + item.name + '</option>').join('');
  const list = '<table class="transaction-table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th>Type</th><th>Running net</th><th></th></tr></thead><tbody id="transaction-rows">' + txRows(all, balances) + '</tbody></table><div class="transaction-cards" id="transaction-cards">' + all.map((tx) => '<article class="transaction-card"><div class="transaction-card-head"><span>' + dateLabel(tx.date) + '</span><span class="type-label ' + tx.type + '">' + (tx.type === 'income' ? 'Income' : 'Expense') + '</span></div><strong>' + escapeHTML(tx.description) + '</strong><div><span class="category-pill">' + escapeHTML(tx.category) + '</span><strong class="amount ' + (tx.type === 'income' ? 'positive' : '') + '">' + (tx.type === 'income' ? '+' : '−') + cash(tx.amount) + '</strong></div><small class="card-running">Running net <strong>' + cash(balances[tx.id] || 0) + '</strong></small><button class="delete-button" type="button" data-delete="' + escapeHTML(tx.id) + '">Remove transaction</button></article>').join('') + '</div>';
  const content = heading('THE LEDGER', 'Transactions', 'Every paycheck and purchase, in one place. Search, filter or add a record.') +
    '<section class="transaction-summary"><div><small>MONTHLY INCOME</small><strong>' + cash(sum.income) + '</strong></div><div><small>HOUSEHOLD SPENDING</small><strong>' + cash(sum.spent) + '</strong></div><div><small>RUNNING NET</small><strong class="' + (sum.income - sum.spent >= 0 ? 'positive' : 'negative') + '">' + cash(sum.income - sum.spent) + '</strong><span>income less expenses</span></div><div><small>RECORDS</small><strong id="record-count">' + all.length + '</strong></div></section>' +
    '<section class="transactions-layout"><article class="panel ledger-panel"><div class="panel-heading"><div><div class="eyebrow">' + monthLabel(month).toUpperCase() + '</div><h2>Household activity</h2></div><span class="record-pill"><span id="visible-count">' + all.length + '</span> records</span></div><div class="filters"><label class="search-box"><span aria-hidden="true">⌕</span><input type="search" id="tx-search" placeholder="Search activity" aria-label="Search transactions"></label><label class="filter-select"><span class="sr-only">Filter by category</span><select id="category-filter"><option value=\"\">All categories</option><option value=\"__income\">Income</option>' + categories.map((c) => '<option value="' + c.name + '">' + c.name + '</option>').join('') + '</select></label></div>' + list + '</article><aside class="panel add-panel"><div class="eyebrow">ADD TO YOUR LEDGER</div><h2>New transaction</h2><p>Keep your household picture up to date.</p><form id="add-transaction" class="form-stack"><label>Description<input name="description" required maxlength="70" placeholder="e.g. Weekly market shop"></label><div class="form-row"><label>Amount<input name="amount" required type="number" min="0.01" step="0.01" inputmode="decimal" placeholder="0.00"></label><label>Type<select name="type"><option value="expense">Expense</option><option value="income">Income</option></select></label></div><label>Category<select name="category" required>' + categoriesForForm + '<optgroup label="Income"><option>Salary</option><option>Freelance</option></optgroup></select></label><label>Date<input name="date" type="date" value="' + month + '-27" required></label><button class="primary-button" type="submit">Add transaction <span>＋</span></button></form><div class="form-tip"><span>✳</span> Updates your totals and reports right away.</div></aside></section>';
  return shell('/transactions', content);
}
export function categoryView() {
  const month = getState().month;
  const cats = spendingByCategory(month);
  const totalBudget = cats.reduce((sum, c) => sum + c.budget, 0);
  const spent = cats.reduce((sum, c) => sum + c.spent, 0);
  const cards = cats.map((item) => {
    const left = item.budget - item.spent;
    const over = left < 0;
    return '<article class="panel budget-card"><div class="budget-card-head"><span class="large-category-icon" style="color:' + item.color + ';background:' + item.color + '18">' + item.icon + '</span><div><h2>' + item.name + '</h2><span>' + (over ? 'Over plan' : 'On track') + '</span></div><span class="status-dot ' + (over ? 'over' : '') + '"></span></div><div class="budget-numbers"><div><small>SPENT SO FAR</small><strong>' + cash(item.spent) + '</strong></div><div><small>MONTHLY LIMIT</small><strong>' + cash(item.budget) + '</strong></div></div>' + progress(item.spent, item.budget, over ? '#bd6550' : item.color) + '<div class="budget-foot"><span>' + (over ? cash(Math.abs(left)) + ' over budget' : cash(left) + ' left') + '</span><form class="budget-edit" data-budget-form="' + item.name + '"><label class="sr-only" for="budget-' + item.name.toLowerCase() + '">Monthly budget for ' + item.name + '</label><span>$</span><input id="budget-' + item.name.toLowerCase() + '" name="budget" type="number" min="0" step="10" value="' + item.budget + '"><button type="submit">Save</button></form></div></article>';
  }).join('');
  const content = heading('MAKE A PLAN THAT FITS', 'Category budgets', 'Adjust a monthly limit as your household needs change. Changes carry across both months.') +
    '<section class="category-overview"><div><small>PLANNED ACROSS CATEGORIES</small><strong>' + cash(totalBudget) + '</strong></div><div><small>SPENT IN ' + monthLabel(month).toUpperCase() + '</small><strong>' + cash(spent) + '</strong></div><div><small>LEFT IN YOUR PLAN</small><strong>' + cash(totalBudget - spent) + '</strong></div><div class="category-overview-mark">12 <span>household<br>categories</span></div></section><section class="budget-card-grid">' + cards + '</section>';
  return shell('/categories', content);
}
export function goalsView() {
  const state = getState();
  const total = state.goals.reduce((sum, goal) => sum + goal.balance, 0);
  const target = state.goals.reduce((sum, goal) => sum + goal.target, 0);
  const cards = state.goals.map((goal) => {
    const pct = Math.min(100, goal.balance / goal.target * 100);
    return '<article class="panel goal-card"><div class="goal-card-top"><span class="goal-emblem" style="--goal-color:' + goal.color + '">' + goal.icon + '</span><span class="target-date">TARGET · ' + goal.date + '</span></div><h2>' + escapeHTML(goal.name) + '</h2><p>Every little bit brings this closer.</p><div class="goal-progress-label"><span>' + Math.round(pct) + '% there</span><strong>' + cash(goal.balance) + ' <small>/ ' + cash(goal.target) + '</small></strong></div>' + progress(goal.balance, goal.target, goal.color) + '<div class="goal-remaining">' + cash(Math.max(0, goal.target - goal.balance)) + ' to go</div><form class="goal-add-form" data-goal-form="' + goal.id + '"><label><span>Add to this goal</span><div class="goal-input"><span>$</span><input name="amount" type="number" min="1" step="1" required placeholder="Amount" aria-label="Amount to add to ' + escapeHTML(goal.name) + '"><button type="submit">Add</button></div></label></form></article>';
  }).join('');
  const content = heading('SMALL STEPS, BIG PEACE OF MIND', 'Savings goals', 'Give the next important thing a name. Add money to keep momentum visible.') +
    '<section class="goal-total-banner"><div class="goal-total-mark">✳</div><div><small>PUT ASIDE TOWARD THESE PLANS</small><strong>' + cash(total) + '</strong><span>of ' + cash(target) + ' across three family goals</span></div><div class="overall-progress">' + progress(total, target, '#f2c679') + '<span>' + Math.round(total / target * 100) + '% of the way there</span></div></section><section class="goal-grid">' + cards + '</section><section class="panel saving-note"><span class="note-sparkle">✳</span><div><strong>Saving is part of the plan.</strong><p>New contributions update the saved total on your overview and reduce flexible money left to spend.</p></div><a class="inline-link" href=\"#/\">Back to overview ↗</a></section>';
  return shell('/goals', content);
}
function monthStats(month) {
  const list = entries(month);
  return {
    income: list.filter((tx) => tx.type === 'income').reduce((sum, tx) => sum + Number(tx.amount), 0),
    spent: list.filter((tx) => tx.type === 'expense').reduce((sum, tx) => sum + Number(tx.amount), 0),
  };
}
export function reportsView() {
  const month = getState().month;
  const current = monthStats(month);
  const oct = monthStats('2026-10');
  const nov = monthStats('2026-11');
  const cats = spendingByCategory(month).filter((item) => item.spent > 0).sort((a, b) => b.spent - a.spent);
  const list = entries(month).filter((tx) => tx.type === 'expense').slice().sort((a, b) => b.amount - a.amount);
  const groceries = cats.find((item) => item.name === 'Groceries');
  const housing = cats.find((item) => item.name === 'Housing');
  const saved = getState().contributions[month] || 0;
  const otherMonth = month === '2026-11' ? '2026-10' : '2026-11';
  const other = monthStats(otherMonth);
  const delta = current.spent - other.spent;
  const compare = (label, value, max, color, amount) => '<div class="compare-row"><div><span>' + label + '</span><strong>' + cash(amount) + '</strong></div><div class="compare-track"><span style="width:' + Math.max(2, value / max * 100) + '%;background:' + color + '"></span></div></div>';
  const content = heading('A LITTLE MORE CLARITY', 'Monthly report', 'Patterns from your ledger help the next month feel more predictable.') +
    '<section class="report-highlight"><div><div class="eyebrow">YOUR ' + monthLabel(month).toUpperCase() + ' SNAPSHOT</div><h2>' + cash(current.spent) + ' in household spending</h2><p>' + (delta <= 0 ? 'That is ' + cash(Math.abs(delta)) + ' less than ' + monthLabel(otherMonth) + '.' : 'That is ' + cash(delta) + ' more than ' + monthLabel(otherMonth) + '.') + ' You also set aside ' + cash(saved) + ' for family goals.</p></div><div class="report-highlight-number"><small>INCOME AFTER SPENDING</small><strong>' + cash(current.income - current.spent) + '</strong><span>before savings contributions</span></div></section><section class="report-grid"><article class="panel report-card"><div class="eyebrow">MONTH TO MONTH</div><h2>Spending comparison</h2><p class="panel-subtitle">Your household expenses, October and November.</p><div class="compare-chart"><div class="compare-legend"><span><i class="legend-dot" style="background:#aeb9ae"></i>October</span><span><i class="legend-dot green"></i>November</span></div><div class="compare-month"><strong>October</strong>' + compare('Spent', oct.spent, Math.max(oct.spent, nov.spent), '#aeb9ae', oct.spent) + '<span class="month-side-note">Income ' + cash(oct.income) + '</span></div><div class="compare-month"><strong>November</strong>' + compare('Spent', nov.spent, Math.max(oct.spent, nov.spent), '#275f4b', nov.spent) + '<span class="month-side-note">Income ' + cash(nov.income) + '</span></div></div></article><article class="panel report-card"><div class="eyebrow">WHERE IT GOES</div><h2>Top spending categories</h2><p class="panel-subtitle">Largest shares of current-month expenses.</p><div class="top-category-list">' + cats.slice(0, 6).map((item, index) => '<div class="top-category"><span class="rank-number">0' + (index + 1) + '</span><div class="top-category-main"><div><strong>' + item.name + '</strong><span>' + Math.round(item.spent / Math.max(current.spent, 1) * 100) + '%</span></div>' + progress(item.spent, current.spent, item.color) + '</div><strong>' + cash(item.spent) + '</strong></div>').join('') + '</div></article><article class="panel report-card"><div class="eyebrow">LARGEST PURCHASES</div><h2>Biggest transactions</h2><p class="panel-subtitle">The larger expenses already in your ledger.</p><div class="big-tx-list">' + list.slice(0, 5).map((tx, index) => '<div class="big-tx"><span class="big-tx-index">0' + (index + 1) + '</span><div><strong>' + escapeHTML(tx.description) + '</strong><small>' + tx.category + ' · ' + dateLabel(tx.date) + '</small></div><b>' + cash(tx.amount) + '</b></div>').join('') + '</div></article><article class="panel report-card insights-card"><div class="eyebrow">A FEW USEFUL SIGNALS</div><h2>What stands out</h2><p class="panel-subtitle">A plain-language read of your current month.</p><div class="insight-list"><div><span class="insight-icon">◉</span><p><strong>' + (groceries ? 'Groceries are ' + Math.round(groceries.spent / Math.max(current.spent, 1) * 100) + '% of spending.' : 'No grocery purchases yet.') + '</strong><br>' + (groceries ? cash(groceries.spent) + ' went to food at home this month.' : 'Add a transaction to start a pattern.') + '</p></div><div><span class="insight-icon">⌂</span><p><strong>Housing takes ' + Math.round((housing ? housing.spent : 0) / Math.max(current.income, 1) * 100) + '% of income.</strong><br>' + cash(housing ? housing.spent : 0) + ' is a steady anchor in your monthly plan.</p></div><div><span class="insight-icon">✳</span><p><strong>You have ' + cash(current.income - current.spent - saved) + ' still flexible.</strong><br>That is after spending and planned savings contributions.</p></div></div></article></section>';
  return shell('/reports', content);
}
