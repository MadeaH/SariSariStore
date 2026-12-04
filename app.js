const STORE = "Sari Sari Store";
const $ = id => document.getElementById(id);
const load = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const peso = n => '₱' + Number(n).toFixed(2);
const catOf = p => p.category || 'Others';
const CATEGORIES = load('categories', ['Food', 'Drinks', 'Snacks', 'Household', 'Others']);

if (!load('products', null)) save('products', [
  { id: 1, name: 'Rice (1 kg)', price: 60, cost: 52, stock: 30, category: 'Food', code: '01', expiry: '' },
  { id: 2, name: 'Instant Noodles', price: 15, cost: 11, stock: 50, category: 'Food', code: '02', expiry: '' },
  { id: 3, name: 'Soft Drink (small)', price: 20, cost: 15, stock: 24, category: 'Drinks', code: '03', expiry: '' },
  { id: 4, name: 'Egg', price: 10, cost: 8, stock: 40, category: 'Food', code: '04', expiry: '' },
  { id: 5, name: 'Dishwashing Soap', price: 12, cost: 9, stock: 4, category: 'Household', code: '05', expiry: '' }]);

function computeTotal(cart) {
  let total = 0;
  for (const item of cart) total += item.price * item.qty;
  return total;
}
function computeChange(cash, total) { return cash - total; }

function computeProfit(items) {
  let profit = 0;
  for (const i of items) profit += (i.price - (i.cost || 0)) * i.qty;
  return profit;
}

function checkPayment(cash, total) {
  if (isNaN(cash) || cash < total) return false;
  else return true;
}

function stockStatus(n) {
  switch (true) {
    case n <= 0: return 'out';
    case n <= 5: return 'low';
    default: return 'ok';
  }
}
function expiryStatus(p) {
  if (!p.expiry) return 'none';
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const left = Math.round((new Date(p.expiry + 'T00:00:00') - t) / 864e5);
  switch (true) {
    case left < 0: return 'expired';
    case left <= 14: return 'soon';
    default: return 'ok';
  }
}

async function addCategory() {
  const v = await popup({ title: 'New category', message: 'Type the category name.', input: { value: '' }, ok: 'Add', cancel: true });
  if (v === null) return null;
  const name = v.replace(/[<>&"'\\]/g, '').trim();
  if (name === '') { popup({ title: 'No name', message: 'Please type a category name.' }); return null; }
  const found = CATEGORIES.find(c => c.toLowerCase() === name.toLowerCase());
  if (found) return found;
  CATEGORIES.push(name); save('categories', CATEGORIES);
  toast('Category added');
  return name;
}

function renameCategory(oldN, newN) {
  CATEGORIES[CATEGORIES.indexOf(oldN)] = newN; save('categories', CATEGORIES);
  const ps = load('products', []);
  for (const p of ps) if (catOf(p) === oldN) p.category = newN;
  save('products', ps);
}

function deleteCategory(n) {
  CATEGORIES.splice(CATEGORIES.indexOf(n), 1); save('categories', CATEGORIES);
  const ps = load('products', []);
  for (const p of ps) if (catOf(p) === n) p.category = 'Others';
  save('products', ps);
}

function addUtang(name, amount, note) {
  const list = load('utang', []);
  let c = list.find(x => x.name.toLowerCase() === name.toLowerCase());
  if (!c) { c = { name, history: [] }; list.push(c); }
  c.history.push({ date: new Date().toLocaleString(), amount, note, clerk: getClerk() });
  save('utang', list);
}
function utangBalance(c) {
  let b = 0;
  for (const h of c.history) b += h.amount;
  return b;
}

function modal(html) {
  const d = document.createElement('div');
  d.className = 'modal'; d.innerHTML = html;
  document.body.appendChild(d);
  return d;
}
function popup({ title, message = '', input = null, ok = 'OK', cancel = false }) {
  return new Promise(resolve => {
    
    const d = modal(`<div class="card pop"><h2>${title}</h2><p>${message}</p>
      ${input ? `<input id="popIn" type="${input.type || 'text'}" value="${input.value ?? ''}">` : ''}
      <div class="actions"><button class="go" id="popOk">${ok}</button>${cancel ? '<button id="popNo">Cancel</button>' : ''}</div></div>`);
    
    const close = v => { d.remove(); resolve(v); };

    d.querySelector('#popOk').onclick = () => close(input ? d.querySelector('#popIn').value : true);
    if (cancel) d.querySelector('#popNo').onclick = () => close(input ? null : false);

    const f = d.querySelector('#popIn'); if (f) f.focus();

  });
}

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'snack'; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2500);
}

function showReceipt(s, isNew = false, onClose) {
  const rows = s.items.map(i => `<div class="r"><span>${i.qty} x ${i.name}</span><span>${peso(i.price * i.qty)}</span></div>`).join('');

  const pay = s.credit
    ? `<div class="r"><span>Charged to utang</span><span>${s.customer}</span></div>`
    : `<div class="r"><span>Cash</span><span>${peso(s.cash)}</span></div><div class="r"><span>Change</span><span>${peso(s.change)}</span></div>`;

  const d = modal(`<div class="receipt">${isNew ? '<div class="toast">Sale complete! Receipt ready.</div>' : ''}${s.voided ? '<div class="warn">VOIDED SALE</div>' : ''}
    <h3 style="text-align:center">${STORE}</h3><p style="text-align:center">${s.date}<br>Clerk: ${s.clerk}</p><hr>${rows}<hr>
    <div class="r"><b>TOTAL</b><b>${peso(s.total)}</b></div>${pay}<p style="text-align:center">Thank you!</p>
    <div class="actions"><button class="go" onclick="window.print()">Print</button><button id="rc">Close</button></div></div>`);
  d.querySelector('#rc').onclick = () => { d.remove(); if (onClose) onClose(); };

}

const getClerk = () => sessionStorage.getItem('clerk');
async function logout() {
  const yes = await popup({ title: 'Log out?', message: 'Are you done working for now?', ok: 'Yes, log out', cancel: true });
  if (yes) { sessionStorage.removeItem('clerk'); location.href = 'index.html'; }
}
function initPage(active) {
  if (!getClerk()) { location.href = 'index.html'; return; }
  const pages = [['sales.html', 'Sales'], ['products.html', 'Products'], ['inventory.html', 'Inventory'], ['utang.html', 'Utang'], ['records.html', 'Sales Record'], ['clerks.html', 'Clerks']];
  let links = '';
  for (const [href, label] of pages) links += `<a href="${href}" class="${href === active ? 'on' : ''}">${label}</a>`;
  $('top').innerHTML = `<h1>${STORE}</h1><nav>${links}<a href="#" onclick="logout()">Logout (${getClerk()})</a></nav>`;
}
