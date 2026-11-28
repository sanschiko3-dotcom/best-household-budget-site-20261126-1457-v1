import { addGoalMoney, addTransaction, deleteTransaction, getState, monthLabel, resetData, setMonth, updateBudget } from './data.js';
import { categoryView, dashboard, escapeHTML, transactions, goalsView, reportsView } from './views.js';

const root = document.getElementById('app');
let flashMessage = '';
let flashTimer;
const pages = {
  '/': dashboard,
  '/transactions': transactions,
  '/categories': categoryView,
  '/goals': goalsView,
  '/reports': reportsView,
};
function render(scroll = false) {
  window.__shotReady = false;
  const route = location.hash.replace(/^#/, '') || '/';
  const view = pages[route] || dashboard;
  root.innerHTML = view() + (flashMessage ? '<div class="toast" role="status">' + escapeHTML(flashMessage) + '</div>' : '');
  document.title = ({ '/': 'Overview', '/transactions': 'Transactions', '/categories': 'Category budgets', '/goals': 'Savings goals', '/reports': 'Monthly report' })[route] + ' | Marlowe Ledger';
  wireFilters();
  window.__shotReady = true;
  if (scroll) window.scrollTo(0, 0);
}
function announce(message) {
  flashMessage = message;
  clearTimeout(flashTimer);
  render();
  flashTimer = setTimeout(() => {
    flashMessage = '';
    const toast = root.querySelector('.toast');
    if (toast) toast.remove();
  }, 2400);
}
function wireFilters() {
  const search = document.getElementById('tx-search');
  const category = document.getElementById('category-filter');
  if (!search || !category) return;
  const apply = () => {
    const query = search.value.trim().toLowerCase();
    const filter = category.value;
    let visible = 0;
    document.querySelectorAll('#transaction-rows tr, #transaction-cards .transaction-card').forEach((row) => {
      const text = row.textContent.toLowerCase();
      const cat = row.querySelector('.category-pill')?.textContent || '';
      const isIncome = row.querySelector('.type-label')?.classList.contains('income');
      const matches = text.includes(query) && (!filter || (filter === '__income' ? isIncome : cat === filter));
      row.hidden = !matches;
      if (matches) visible++;
    });
    const count = document.getElementById('visible-count');
    if (count) count.textContent = String(visible);
  };
  search.addEventListener('input', apply);
  category.addEventListener('change', apply);
}
root.addEventListener('change', (event) => {
  if (event.target.id === 'month-switch') {
    setMonth(event.target.value);
    render(true);
  }
});
root.addEventListener('submit', (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();
  const values = new FormData(form);
  if (form.id === 'add-transaction') {
    const date = String(values.get('date'));
    const amount = Number(values.get('amount'));
    const description = String(values.get('description')).trim();
    if (!description || !Number.isFinite(amount) || amount <= 0 || !date) return;
    addTransaction({ date, amount, description, category: String(values.get('category')), type: String(values.get('type')) });
    render(true);
    announce('Transaction added to ' + monthLabel(getState().month) + '.');
    return;
  }
  const budgetName = form.dataset.budgetForm;
  if (budgetName) {
    const value = Number(values.get('budget'));
    if (!Number.isFinite(value) || value < 0) return;
    updateBudget(budgetName, value);
    render();
    announce(budgetName + ' monthly limit updated.');
    return;
  }
  const goalId = form.dataset.goalForm;
  if (goalId) {
    const amount = Number(values.get('amount'));
    if (!Number.isFinite(amount) || amount <= 0) return;
    addGoalMoney(goalId, amount);
    render();
    announce('Savings goal updated by ' + new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(amount) + '.');
  }
});
root.addEventListener('click', (event) => {
  const remove = event.target.closest('[data-delete]');
  if (remove) {
    deleteTransaction(remove.dataset.delete);
    render();
    announce('Transaction removed. Totals recalculated.');
    return;
  }
  if (event.target.closest('#reset-data')) {
    resetData();
    render(true);
    announce('Demo ledger restored to its starting figures.');
  }
});
window.addEventListener('hashchange', () => render(true));
render();
