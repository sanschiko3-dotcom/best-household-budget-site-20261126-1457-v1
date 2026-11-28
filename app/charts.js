// Small, accessible SVG charts generated from the active ledger values.
export function donutChart(items, total) {
  const size = 172;
  const radius = 59;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const arcs = items.filter((item) => item.spent > 0).map((item) => {
    const length = total ? circumference * item.spent / total : 0;
    const dash = Math.max(0, length - 2);
    const circle = '<circle cx="86" cy="86" r="' + radius + '" fill="none" stroke="' + item.color + '" stroke-width="22" stroke-dasharray="' + dash + ' ' + (circumference - dash) + '" stroke-dashoffset="' + (-offset) + '"/>';
    offset += length;
    return circle;
  }).join('');
  return '<svg class="donut" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="Spending by category, total $' + total.toLocaleString() + '"><circle cx="86" cy="86" r="' + radius + '" fill="none" stroke="#eee9df" stroke-width="22"/><g transform="rotate(-90 86 86)">' + arcs + '</g><text x="86" y="81" text-anchor="middle" class="donut-caption">SPENT</text><text x="86" y="103" text-anchor="middle" class="donut-total">$' + Math.round(total / 1000 * 10) / 10 + 'k</text></svg>';
}
export function comparisonChart(income, spent, saved) {
  const max = Math.max(income, spent + saved, 1);
  const height = 112;
  const width = 290;
  const baseline = 83;
  const scale = 65 / max;
  const bars = [
    { label: 'Income', value: income, x: 50, color: '#275f4b' },
    { label: 'Spent', value: spent, x: 132, color: '#d28735' },
    { label: 'Saved', value: saved, x: 214, color: '#88a78e' },
  ];
  return '<svg class="comparison" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="Income $' + income + ', spending $' + spent + ', saved $' + saved + '">' + bars.map((bar) => {
    const h = Math.max(3, bar.value * scale);
    return '<rect x="' + bar.x + '" y="' + (baseline - h) + '" width="36" height="' + h + '" rx="6" fill="' + bar.color + '"/><text x="' + (bar.x + 18) + '" y="' + (baseline - h - 7) + '" text-anchor="middle" class="bar-value">$' + Math.round(bar.value / 100) / 10 + 'k</text><text x="' + (bar.x + 18) + '" y="106" text-anchor="middle" class="bar-label">' + bar.label + '</text>';
  }).join('') + '<line x1="24" x2="270" y1="' + baseline + '" y2="' + baseline + '" stroke="#e9e4da"/></svg>';
}
export function progress(value, target, color) {
  const pct = target > 0 ? Math.min(100, Math.max(0, value / target * 100)) : 0;
  return '<div class="progress-track" role="progressbar" aria-valuenow="' + Math.round(pct) + '" aria-valuemin="0" aria-valuemax="100"><span style="width:' + pct + '%;background:' + color + '"></span></div>';
}
