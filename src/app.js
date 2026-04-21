const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT = Number(process.env.PORT || 3000);

const statusOrderFlow = ['Diproses', 'Dikirim', 'Selesai'];

const db = {
  sellers: [
    {
      id: 1,
      name: 'Glow Nusantara',
      email: 'admin@glownusantara.id',
      verificationLevel: 'Trusted Seller',
      docs: { nib: 'NIB-GLW-001', businessLicense: 'IUK-GLW-001', npwp: '09.111.222.3-444.000' },
      sales: 182
    },
    {
      id: 2,
      name: 'Derma Care Official',
      email: 'owner@dermacare.id',
      verificationLevel: 'Basic',
      docs: { nib: 'NIB-DER-002', businessLicense: 'IUK-DER-002', npwp: '' },
      sales: 0
    }
  ],
  products: [
    {
      id: 1,
      sellerId: 1,
      name: 'Hydra Calm Serum',
      brand: 'Glow Nusantara',
      category: 'skincare',
      price: 129000,
      rating: 4.8,
      bpomNumber: 'NA18230100001',
      verificationStatus: 'Verified',
      expiredDate: '2028-08-01',
      stock: 40,
      description: 'Serum hydrating untuk kulit sensitif.'
    },
    {
      id: 2,
      sellerId: 1,
      name: 'Velvet Matte Cushion',
      brand: 'Glow Nusantara',
      category: 'makeup',
      price: 175000,
      rating: 4.6,
      bpomNumber: 'NC46230200020',
      verificationStatus: 'Verified',
      expiredDate: '2027-11-01',
      stock: 25,
      description: 'Cushion ringan dengan medium-to-full coverage.'
    },
    {
      id: 3,
      sellerId: 2,
      name: 'Repair Hair Tonic',
      brand: 'Derma Care',
      category: 'haircare',
      price: 89000,
      rating: 4.2,
      bpomNumber: 'NA18230100099',
      verificationStatus: 'Pending',
      expiredDate: '2027-05-10',
      stock: 15,
      description: 'Tonic untuk mengurangi kerontokan ringan.'
    }
  ],
  cart: [],
  orders: []
};

const readCss = () => fs.readFileSync(path.join(__dirname, '..', 'public', 'styles.css'));

function nextId(collection) {
  return collection.length ? Math.max(...collection.map((item) => item.id)) + 1 : 1;
}

function rupiah(amount) {
  return `Rp ${amount.toLocaleString('id-ID')}`;
}

function parseBody(req) {
  return new Promise((resolve) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => {
      const parsed = new URLSearchParams(data);
      const body = Object.fromEntries(parsed.entries());
      resolve(body);
    });
  });
}

function page(title, content) {
  return `<!doctype html>
<html lang="id"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title}</title><link rel="stylesheet" href="/public/styles.css" /></head>
<body><header><h1>Berinama</h1><nav>
<a href="/">Browse</a><a href="/cart">Cart (${db.cart.length})</a><a href="/seller/register">Seller Register</a><a href="/admin">Admin</a>
</nav></header><main>${content}</main></body></html>`;
}

function redirect(res, location) {
  res.writeHead(302, { Location: location });
  res.end();
}

function sendHtml(res, html, status = 200) {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}

function notFound(res, message = 'Halaman tidak ditemukan') {
  sendHtml(res, page('404', `<section class="panel"><p>${message}</p></section>`), 404);
}

function handleHome(url, res) {
  const params = url.searchParams;
  const category = params.get('category');
  const bpomVerified = params.get('bpomVerified');
  const brand = params.get('brand');
  const rating = params.get('rating');
  const maxPrice = params.get('maxPrice');

  let products = [...db.products];
  if (category) products = products.filter((p) => p.category === category);
  if (bpomVerified === 'true') products = products.filter((p) => p.verificationStatus === 'Verified');
  if (brand) products = products.filter((p) => p.brand.toLowerCase().includes(brand.toLowerCase()));
  if (rating) products = products.filter((p) => p.rating >= Number(rating));
  if (maxPrice) products = products.filter((p) => p.price <= Number(maxPrice));

  const cards = products.map((product) => `
    <article class="card"><h3>${product.name}</h3><p><strong>Brand:</strong> ${product.brand}</p>
    <p><strong>Kategori:</strong> ${product.category}</p><p><strong>Harga:</strong> ${rupiah(product.price)}</p>
    <p><strong>Rating:</strong> ${product.rating}</p><p><strong>BPOM:</strong> ${product.bpomNumber}</p>
    <p><strong>Status:</strong> <span class="badge ${product.verificationStatus === 'Verified' ? 'ok' : 'pending'}">${product.verificationStatus}</span></p>
    <a href="/products/${product.id}">Lihat detail</a></article>
  `).join('');

  const content = `<section class="panel"><h2>Browse Produk</h2>
    <form method="GET" action="/" class="grid-form">
      <label>Kategori<select name="category"><option value="">Semua</option><option value="skincare">Skincare</option><option value="makeup">Makeup</option><option value="haircare">Haircare</option><option value="bodycare">Bodycare</option></select></label>
      <label>Brand <input type="text" name="brand" placeholder="Cari brand" /></label>
      <label>Rating min <input type="number" min="0" max="5" step="0.1" name="rating" /></label>
      <label>Harga max <input type="number" min="0" name="maxPrice" /></label>
      <label class="check"><input type="checkbox" name="bpomVerified" value="true" /> BPOM verified</label>
      <button type="submit">Terapkan Filter</button></form></section>
      <section class="grid">${cards || '<p>Tidak ada produk untuk filter ini.</p>'}</section>`;

  sendHtml(res, page('Berinama | Marketplace Kosmetik Legal', content));
}

function handleProductDetail(productId, res) {
  const product = db.products.find((p) => p.id === Number(productId));
  if (!product) return notFound(res, 'Produk tidak ditemukan.');

  const content = `<article class="panel"><h2>${product.name}</h2><p>${product.description}</p><ul>
    <li><strong>Brand:</strong> ${product.brand}</li><li><strong>Nomor BPOM:</strong> ${product.bpomNumber}</li>
    <li><strong>Status:</strong> ${product.verificationStatus}</li><li><strong>Expired:</strong> ${product.expiredDate}</li>
    <li><strong>Stock:</strong> ${product.stock}</li></ul><p><strong>Harga:</strong> ${rupiah(product.price)}</p>
    <form method="POST" action="/cart/add"><input type="hidden" name="productId" value="${product.id}" />
    <label>Qty <input type="number" name="qty" min="1" max="${product.stock}" value="1" required /></label>
    <button type="submit">Tambah ke cart</button></form></article>`;

  sendHtml(res, page(product.name, content));
}

function handleCart(res) {
  const items = db.cart.map((item) => {
    const product = db.products.find((p) => p.id === item.productId);
    return { ...item, product, subtotal: product.price * item.qty };
  });

  const total = items.reduce((sum, item) => sum + item.subtotal, 0);
  const shipping = total > 0 ? 18000 : 0;

  const content = `<section class="panel"><h2>Cart</h2>${items.length ?
    `<ul>${items.map((item) => `<li>${item.product.name} x${item.qty} — ${rupiah(item.subtotal)}</li>`).join('')}</ul>
    <p>Subtotal: ${rupiah(total)}</p><p>Ongkir: ${rupiah(shipping)}</p><p><strong>Total: ${rupiah(total + shipping)}</strong></p>
    <form method="POST" action="/checkout" class="grid-form">
      <label>Alamat Pengiriman<textarea name="shippingAddress" required placeholder="Jalan, kota, provinsi"></textarea></label>
      <label>Metode Pembayaran<select name="paymentMethod"><option value="Midtrans-VA">Midtrans VA</option><option value="Xendit-Ewallet">Xendit E-Wallet</option></select></label>
      <button type="submit">Checkout</button></form>` : '<p>Cart kosong.</p>'}</section>`;

  sendHtml(res, page('Cart', content));
}

function handleSellerRegisterForm(res) {
  const content = `<section class="panel"><h2>Registrasi Seller</h2><form method="POST" action="/seller/register" class="grid-form">
    <label>Nama bisnis <input name="name" required /></label><label>Email <input type="email" name="email" required /></label>
    <label>NIB <input name="nib" required /></label><label>Izin usaha kosmetik <input name="businessLicense" required /></label>
    <label>NPWP (opsional) <input name="npwp" /></label><button type="submit">Submit verifikasi</button></form></section>`;
  sendHtml(res, page('Seller Register', content));
}

function handleSellerDashboard(url, res) {
  const sellerId = Number(url.searchParams.get('sellerId'));
  const seller = db.sellers.find((s) => s.id === sellerId);
  if (!seller) return sendHtml(res, page('Seller Dashboard', '<section class="panel"><p>Seller tidak ditemukan. Tambahkan sellerId di query.</p></section>'));

  const products = db.products.filter((p) => p.sellerId === seller.id);
  const content = `<section class="panel"><h2>Seller Dashboard: ${seller.name}</h2><p><strong>Verification:</strong> ${seller.verificationLevel}</p>
    <h3>Produk Saya</h3><ul>${products.length ? products.map((p) => `<li>${p.name} (${p.verificationStatus})</li>`).join('') : '<li>Belum ada produk.</li>'}</ul>
    <h3>Upload Produk</h3><form method="POST" action="/seller/products" class="grid-form">
      <input type="hidden" name="sellerId" value="${seller.id}" />
      <label>Nama produk <input name="name" required /></label><label>Brand <input name="brand" required /></label>
      <label>Kategori<select name="category"><option value="skincare">Skincare</option><option value="makeup">Makeup</option><option value="haircare">Haircare</option><option value="bodycare">Bodycare</option></select></label>
      <label>Nomor BPOM <input name="bpomNumber" required /></label><label>Expired date <input type="date" name="expiredDate" required /></label>
      <label>Harga <input type="number" name="price" min="1000" required /></label><label>Stok <input type="number" name="stock" min="1" required /></label>
      <label>Deskripsi <textarea name="description" required></textarea></label><button type="submit">Upload (status Pending)</button>
    </form></section>`;

  sendHtml(res, page('Seller Dashboard', content));
}

function handleAdmin(res) {
  const sellerRows = db.sellers.map((seller) => `<tr><td>${seller.id}</td><td>${seller.name}</td><td>${seller.verificationLevel}</td><td>${seller.docs.nib}</td><td>
    <form method="POST" action="/admin/sellers/${seller.id}/verify" class="inline"><select name="level"><option value="Verified">Verified</option><option value="Trusted Seller">Trusted Seller</option><option value="Basic">Basic</option></select><button type="submit">Update</button></form></td></tr>`).join('');

  const productRows = db.products.map((product) => `<tr><td>${product.id}</td><td>${product.name}</td><td>${product.bpomNumber}</td><td>${product.verificationStatus}</td><td>
    <form method="POST" action="/admin/products/${product.id}/verify" class="inline"><select name="status"><option value="Verified">Verified</option><option value="Pending">Pending</option></select><button type="submit">Update</button></form></td></tr>`).join('');

  const content = `<section class="panel"><h2>Admin Panel</h2><h3>Verifikasi Seller</h3><table>
    <thead><tr><th>ID</th><th>Nama</th><th>Level</th><th>NIB</th><th>Aksi</th></tr></thead><tbody>${sellerRows}</tbody></table>
    <h3>Verifikasi Produk</h3><table><thead><tr><th>ID</th><th>Nama</th><th>BPOM</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${productRows}</tbody></table></section>`;

  sendHtml(res, page('Admin Panel', content));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === 'GET' && url.pathname === '/public/styles.css') {
    res.writeHead(200, { 'Content-Type': 'text/css; charset=utf-8' });
    res.end(readCss());
    return;
  }

  if (req.method === 'GET' && url.pathname === '/') return handleHome(url, res);
  if (req.method === 'GET' && url.pathname.startsWith('/products/')) return handleProductDetail(url.pathname.split('/')[2], res);
  if (req.method === 'GET' && url.pathname === '/cart') return handleCart(res);
  if (req.method === 'GET' && url.pathname === '/seller/register') return handleSellerRegisterForm(res);
  if (req.method === 'GET' && url.pathname === '/seller/dashboard') return handleSellerDashboard(url, res);
  if (req.method === 'GET' && url.pathname === '/admin') return handleAdmin(res);
  if (req.method === 'GET' && url.pathname.startsWith('/orders/')) {
    const order = db.orders.find((o) => o.id === Number(url.pathname.split('/')[2]));
    if (!order) return notFound(res, 'Order tidak ditemukan.');
    const content = `<section class="panel"><h2>Tracking Order #${order.id}</h2><p><strong>Status:</strong> ${order.status}</p><p><strong>Pembayaran:</strong> ${order.paymentMethod}</p><p><strong>Alamat:</strong> ${order.shippingAddress}</p><p><strong>Total:</strong> ${rupiah(order.total)}</p><ul>${order.lineItems.map((item) => `<li>${item.name} x${item.qty}</li>`).join('')}</ul></section>`;
    return sendHtml(res, page(`Order #${order.id}`, content));
  }

  if (req.method === 'POST' && url.pathname === '/cart/add') {
    const body = await parseBody(req);
    const productId = Number(body.productId);
    const qty = Number(body.qty || 1);
    const product = db.products.find((p) => p.id === productId);
    if (!product) return notFound(res, 'Produk tidak ditemukan.');

    const existing = db.cart.find((item) => item.productId === productId);
    if (existing) existing.qty += qty;
    else db.cart.push({ productId, qty });

    return redirect(res, '/cart');
  }

  if (req.method === 'POST' && url.pathname === '/checkout') {
    if (!db.cart.length) return sendHtml(res, page('Checkout', '<section class="panel"><p>Cart kosong.</p></section>'), 400);
    const body = await parseBody(req);

    const lineItems = db.cart.map((item) => {
      const product = db.products.find((p) => p.id === item.productId);
      product.stock = Math.max(0, product.stock - item.qty);
      return { productId: product.id, name: product.name, qty: item.qty, unitPrice: product.price };
    });

    const subtotal = lineItems.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    const order = {
      id: nextId(db.orders),
      lineItems,
      shippingAddress: body.shippingAddress,
      paymentMethod: body.paymentMethod,
      total: subtotal + 18000,
      status: statusOrderFlow[0],
      createdAt: new Date().toISOString()
    };

    db.orders.push(order);
    db.cart = [];
    return redirect(res, `/orders/${order.id}`);
  }

  if (req.method === 'POST' && url.pathname === '/seller/register') {
    const body = await parseBody(req);
    const seller = {
      id: nextId(db.sellers),
      name: body.name,
      email: body.email,
      verificationLevel: 'Basic',
      docs: { nib: body.nib, businessLicense: body.businessLicense, npwp: body.npwp || '' },
      sales: 0
    };
    db.sellers.push(seller);
    return redirect(res, `/seller/dashboard?sellerId=${seller.id}`);
  }

  if (req.method === 'POST' && url.pathname === '/seller/products') {
    const body = await parseBody(req);
    const product = {
      id: nextId(db.products),
      sellerId: Number(body.sellerId),
      name: body.name,
      brand: body.brand,
      category: body.category,
      price: Number(body.price),
      rating: 0,
      bpomNumber: body.bpomNumber,
      verificationStatus: 'Pending',
      expiredDate: body.expiredDate,
      stock: Number(body.stock),
      description: body.description
    };
    db.products.push(product);
    return redirect(res, `/seller/dashboard?sellerId=${product.sellerId}`);
  }

  if (req.method === 'POST' && url.pathname.startsWith('/admin/sellers/')) {
    const sellerId = Number(url.pathname.split('/')[3]);
    const seller = db.sellers.find((s) => s.id === sellerId);
    if (!seller) return notFound(res, 'Seller tidak ditemukan.');
    const body = await parseBody(req);
    seller.verificationLevel = body.level;
    return redirect(res, '/admin');
  }

  if (req.method === 'POST' && url.pathname.startsWith('/admin/products/')) {
    const productId = Number(url.pathname.split('/')[3]);
    const product = db.products.find((p) => p.id === productId);
    if (!product) return notFound(res, 'Produk tidak ditemukan.');
    const body = await parseBody(req);
    product.verificationStatus = body.status;
    return redirect(res, '/admin');
  }

  return notFound(res);
});

server.listen(PORT, () => {
  console.log(`Berinama MVP running on http://localhost:${PORT}`);
});
