// Seed records and the small persistent store shared by every view.
export const categories = [
  { name: 'Housing', icon: '⌂', color: '#275f4b', budget: 1600 },
  { name: 'Groceries', icon: '✳', color: '#d28735', budget: 750 },
  { name: 'Utilities', icon: '⌁', color: '#4f8a7a', budget: 260 },
  { name: 'Transport', icon: '↗', color: '#7086a1', budget: 240 },
  { name: 'Dining', icon: '◒', color: '#bd7657', budget: 300 },
  { name: 'Kids', icon: '♡', color: '#9276a5', budget: 390 },
  { name: 'Entertainment', icon: '✦', color: '#c19242', budget: 220 },
  { name: 'Health', icon: '✚', color: '#719570', budget: 250 },
  { name: 'Subscriptions', icon: '◷', color: '#77849a', budget: 120 },
  { name: 'Misc', icon: '＋', color: '#a0876d', budget: 180 },
  { name: 'Childcare', icon: '☼', color: '#d38373', budget: 600 },
  { name: 'Insurance', icon: '◇', color: '#66809b', budget: 240 },
];

const nov = [
  ['n01', 1, 'Marlowe family pay', 'Salary', 5200, 'income'],
  ['n02', 2, 'Freelance design deposit', 'Freelance', 650, 'income'],
  ['n03', 1, 'November rent', 'Housing', 1450, 'expense'],
  ['n04', 2, 'Weekly market shop', 'Groceries', 182, 'expense'],
  ['n05', 4, 'Electric bill', 'Utilities', 94, 'expense'],
  ['n06', 5, 'Fuel — family car', 'Transport', 82, 'expense'],
  ['n07', 6, 'Friday dinner out', 'Dining', 86, 'expense'],
  ['n08', 7, 'After-school club', 'Kids', 145, 'expense'],
  ['n09', 8, 'Music and film night', 'Entertainment', 95, 'expense'],
  ['n10', 9, 'Pediatric checkup copay', 'Health', 120, 'expense'],
  ['n11', 10, 'Video, music and cloud plans', 'Subscriptions', 86, 'expense'],
  ['n12', 11, 'School art supplies', 'Kids', 95, 'expense'],
  ['n13', 12, 'Neighborhood grocery run', 'Groceries', 146, 'expense'],
  ['n14', 13, 'Water and sewer', 'Utilities', 52, 'expense'],
  ['n15', 14, 'Bus passes', 'Transport', 48, 'expense'],
  ['n16', 15, 'Lunch with the kids', 'Dining', 72, 'expense'],
  ['n17', 16, 'November childcare', 'Childcare', 540, 'expense'],
  ['n18', 17, 'Home and auto insurance', 'Insurance', 184, 'expense'],
  ['n19', 18, 'Books and school fees', 'Kids', 80, 'expense'],
  ['n20', 19, 'Groceries and pantry restock', 'Groceries', 97, 'expense'],
  ['n21', 20, 'Internet service', 'Utilities', 64, 'expense'],
  ['n22', 21, 'Fuel and parking', 'Transport', 50, 'expense'],
  ['n23', 22, 'Takeout after soccer', 'Dining', 82, 'expense'],
  ['n24', 23, 'Movie tickets', 'Entertainment', 55, 'expense'],
  ['n25', 24, 'Pharmacy and vitamins', 'Health', 60, 'expense'],
  ['n26', 25, 'Household odds and ends', 'Misc', 75, 'expense'],
  ['n27', 26, 'Fresh produce and staples', 'Groceries', 85, 'expense'],
  ['n28', 27, 'Weekend family activity', 'Misc', 45, 'expense'],
  ['n29', 28, 'Market shop', 'Groceries', 72, 'expense'],
  ['n30', 29, 'Corner store top-up', 'Groceries', 58, 'expense'],
];
const oct = [
  ['o01', 1, 'Marlowe family pay', 'Salary', 5000, 'income'],
  ['o02', 3, 'Freelance project payment', 'Freelance', 700, 'income'],
  ['o03', 1, 'October rent', 'Housing', 1450, 'expense'],
  ['o04', 4, 'Groceries — weekly shop', 'Groceries', 602, 'expense'],
  ['o05', 5, 'Electric, water and internet', 'Utilities', 205, 'expense'],
  ['o06', 7, 'Transit and fuel', 'Transport', 220, 'expense'],
  ['o07', 9, 'Family dinners out', 'Dining', 195, 'expense'],
  ['o08', 11, 'School and after-school', 'Kids', 345, 'expense'],
  ['o09', 13, 'Pumpkin patch and movie', 'Entertainment', 110, 'expense'],
  ['o10', 16, 'Dental and pharmacy', 'Health', 200, 'expense'],
  ['o11', 18, 'Streaming and family apps', 'Subscriptions', 86, 'expense'],
  ['o12', 20, 'Home supplies', 'Misc', 130, 'expense'],
  ['o13', 22, 'October childcare', 'Childcare', 520, 'expense'],
  ['o14', 24, 'Home and auto insurance', 'Insurance', 190, 'expense'],
];

function rows(items, month) {
  return items.map(([id, day, description, category, amount, type]) => ({
    id, date: '2026-' + month + '-' + String(day).padStart(2, '0'),
    description, category, amount, type,
  }));
}
const seed = {
  month: '2026-11',
  budgets: Object.fromEntries(categories.map((c) => [c.name, c.budget])),
  transactions: { '2026-11': rows(nov, '11'), '2026-10': rows(oct, '10') },
  goals: [
    { id: 'emergency', name: 'Emergency fund', target: 5000, balance: 3250, date: 'Dec 2027', monthly: 300, icon: '✳', color: '#275f4b' },
    { id: 'vacation', name: 'Family vacation', target: 1800, balance: 920, date: 'Jun 2027', monthly: 200, icon: '☼', color: '#d28735' },
    { id: 'washer', name: 'New washing machine', target: 650, balance: 390, date: 'Mar 2027', monthly: 100, icon: '◌', color: '#7086a1' },
  ],
  contributions: { '2026-11': 600, '2026-10': 450 },
  goalContributions: { '2026-11': { emergency: 300, vacation: 200, washer: 100 }, '2026-10': { emergency: 250, vacation: 150, washer: 50 } },
};
const KEY = 'marlowe-ledger-v1';
function copySeed() { return JSON.parse(JSON.stringify(seed)); }
function read() {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY));
    if (stored && stored.transactions && stored.budgets && stored.goals) return stored;
  } catch {}
  return copySeed();
}
let state = read();
function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
export function getState() { return state; }
export function setMonth(month) {
  if (!state.transactions[month]) state.transactions[month] = [];
  state.month = month;
  save();
}
export function updateBudget(name, value) {
  state.budgets[name] = value;
  save();
}
export function addTransaction(tx) {
  const month = tx.date.slice(0, 7);
  if (!state.transactions[month]) state.transactions[month] = [];
  state.transactions[month].push({ ...tx, id: 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7) });
  state.month = month;
  save();
}
export function deleteTransaction(id) {
  const list = state.transactions[state.month] || [];
  state.transactions[state.month] = list.filter((tx) => tx.id !== id);
  save();
}
export function addGoalMoney(id, amount) {
  const goal = state.goals.find((item) => item.id === id);
  if (!goal) return;
  goal.balance += amount;
  const month = state.month;
  state.goalContributions[month] ||= {};
  state.goalContributions[month][id] = (state.goalContributions[month][id] || 0) + amount;
  state.contributions[month] = Object.values(state.goalContributions[month]).reduce((sum, value) => sum + value, 0);
  save();
}
export function resetData() {
  state = copySeed();
  save();
}
export function monthLabel(month) {
  return month === '2026-10' ? 'October 2026' : 'November 2026';
}
