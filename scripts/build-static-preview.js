const fs = require('fs');
const path = require('path');
const ejs = require('ejs');
const demoData = require('../seed-data');

const root = path.join(__dirname, '..');
const views = path.join(root, 'views');
const publicDirectory = path.join(root, 'public');
const categories = [
  'Drafting tools', 'Model-making', 'Cutting tools', 'Paper & media',
  'Adhesives & finishing', 'Books & references', 'Software & licenses', 'Other',
];
const cfg = {
  ADMIN_WHATSAPP: (process.env.ADMIN_WHATSAPP || '').replace(/\D/g, ''),
  CURRENCY: process.env.CURRENCY || '₦',
  CATEGORIES: categories,
};

const locals = {
  currentUser: null,
  isAdmin: false,
  cfg,
  currency: cfg.CURRENCY,
  flash: null,
  fmtDate: ts => ts ? new Date(ts).toLocaleString('en-GB', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  }) : '',
  waLink: item => {
    if (!cfg.ADMIN_WHATSAPP) return null;
    const message = `Hello Archi Thrift! I'm interested in "${item.title}" (${cfg.CURRENCY}${item.price}) in ${item.location || 'your listings'}. Is it still available?`;
    return `https://wa.me/${cfg.ADMIN_WHATSAPP}?text=${encodeURIComponent(message)}`;
  },
};

const items = demoData.map((item, index) => {
  const status = item.status || 'approved';
  const timestamp = Date.now() - index * 60000;
  return {
    ...item,
    id: index + 1,
    sellerId: 1,
    sellerName: item.seller,
    createdAt: timestamp,
    reviewedAt: timestamp,
    soldAt: status === 'sold' ? timestamp : null,
    rejectReason: null,
    history: [{ status: 'approved', at: timestamp, note: 'Published by admin' }].concat(
      status === 'sold' ? [{ status: 'sold', at: timestamp, note: 'Marked as sold' }] : [],
    ),
  };
});

function render(view, data) {
  const filename = path.join(views, `${view}.ejs`);
  return ejs.render(fs.readFileSync(filename, 'utf8'), { ...locals, ...data }, { filename });
}

function writePage(relativePath, html) {
  const filename = path.join(publicDirectory, relativePath);
  fs.mkdirSync(path.dirname(filename), { recursive: true });
  fs.writeFileSync(filename, html);
}

const publicItems = items.filter(item => ['approved', 'sold'].includes(item.status));
const customHome = path.join(publicDirectory, 'index.html');
if (!fs.existsSync(customHome)) writePage('index.html', render('index', { items: publicItems, q: '', category: 'all' }));
const browserItems = publicItems.map(item => ({
  id: item.id,
  title: item.title,
  description: item.description || '',
  price: item.price,
  category: item.category,
  condition: item.condition || 'Used - good',
  location: item.location || 'Location N/A',
  seller: item.sellerName,
  status: item.status,
}));
writePage('js/marketplace-data.js', `window.ARCHI_CURRENCY = ${JSON.stringify(cfg.CURRENCY)};\nwindow.ARCHI_LISTINGS = ${JSON.stringify(browserItems)};\n`);
writePage('login.html', render('login', { form: {} }));
writePage('register.html', render('register', { form: {} }));
for (const item of publicItems) writePage(`item/${item.id}.html`, render('item', { item }));

console.log(`Generated the marketplace catalog, ${publicItems.length} item pages, and auth pages.`);