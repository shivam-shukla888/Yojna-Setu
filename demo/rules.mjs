export const money = value => '₹' + value.toLocaleString('en-IN');
export function parseIncome(text) {
  const match = String(text).trim().toLowerCase().match(/^(?:₹|rs\.?)?\s*(\d+|\d{1,2}(?:,\d{2})*,\d{3}|\d{1,3}(?:,\d{3})+)(?:\.(\d{1,2}))?\s*(lakhs?|lacs?|लाख|k|thousand|हजार)?$/);
  if (!match) return null;
  const factor = !match[3] ? 1 : /^(k|thousand|हजार)$/.test(match[3]) ? 1000 : 100000;
  const amount = Number(match[1].replaceAll(',', '') + '.' + (match[2] || '0')) * factor;
  return amount <= 9999999999.99 ? Math.round(amount * 100) / 100 : null;
}
export function check(scheme, p, today = new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Kolkata'})) {
  const rules = [];
  const add = (label, expected, passes) => rules.push({label,expected,passes});
  function allowed(label, options, value) {
    const open = !options.length || options.includes('ALL');
    add(label, open ? 'Any' : options.join(', '), open || options.includes(value));
  }
  add('Age', scheme.min + '–' + scheme.max, p.age >= scheme.min && p.age <= scheme.max);
  allowed('Occupation', scheme.occupation, p.occupation);
  allowed('State', scheme.states, p.state);
  const cap = scheme.income;
  add('Annual income', cap === null ? 'No limit' : 'Up to '+money(cap), cap === null || p.income <= cap);
  allowed('Gender', scheme.gender, p.gender);
  allowed('Category', scheme.category, p.category);
  allowed('Community', scheme.community, p.community);
  add('Disability', scheme.disabled ? 'Required' : 'No restriction', !scheme.disabled || p.disabled);
  add('Sample period', (scheme.start || 'Open') + (scheme.end ? ' to '+scheme.end : ' onwards'),
    scheme.active && (!scheme.start || scheme.start <= today) && (!scheme.end || scheme.end >= today));
  return rules;
}
