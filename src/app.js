(function () {
  const STORAGE_KEY = "qrCafeDemoStateV1";
  const domain = window.QRDomain;
  const app = document.getElementById("app");
  const nav = document.getElementById("mainNav");
  const roleSelect = document.getElementById("roleSelect");
  const tableFromUrl = new URLSearchParams(window.location.search).get("table");
  const tableNumber = tableFromUrl && /^\d{1,3}$/.test(tableFromUrl) ? tableFromUrl : "1";
  const pageInfo = {
    menu: ["CUSTOMER EXPERIENCE", "Customer menu", "Browse the menu and place an order for your table."],
    orders: ["ORDER MANAGEMENT", "Order management", "Review orders and update their progress."],
    kitchen: ["KITCHEN OPERATIONS", "Kitchen screen", "Track new orders and prepare them for service."],
    billing: ["PAYMENTS & BILLS", "Payments and bills", "Review bills and record demonstration payments."],
    groupBill: ["SMART GROUP BILL", "Smart group bill", "Split a table bill equally or assign items to people."],
    reports: ["MANAGER WORKSPACE", "Reports", "Review sales, order activity and popular menu items."],
    menuAdmin: ["MENU MANAGEMENT", "Menu management", "Add menu items and control item availability."],
    qrCodes: ["TABLE SETUP", "Table QR codes", "Generate and print a scannable QR code for each restaurant table."]
  };
  let state = loadState();
  let currentView = "menu";
  let currentRole = "Customer";
  let categoryFilter = "All";
  let cart = [];
  let groupOrderId = "";
  let splitMode = "equal";
  let lastSplitResult = null;
  let qrBaseUrl = getDefaultQrBaseUrl();
  let qrTableCount = 10;
  let qrCodesGenerated = false;

  function clone(value) { return JSON.parse(JSON.stringify(value)); }

  function getDefaultQrBaseUrl() {
    if (window.location.protocol !== "http:" && window.location.protocol !== "https:") return "";
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    return url.toString();
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return clone(window.QRData.sampleState);
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed.menu) || !Array.isArray(parsed.orders)) return clone(window.QRData.sampleState);
      return parsed;
    } catch (error) {
      return clone(window.QRData.sampleState);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      showToast("Browser storage is unavailable. Changes may not be saved.");
    }
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function money(value) { return "JOD " + Number(value || 0).toFixed(2); }
  function makeId(prefix) { return prefix + "-" + Date.now().toString(36).toUpperCase() + "-" + Math.random().toString(36).slice(2, 6).toUpperCase(); }
  function findOrder(id) { return state.orders.find(function (order) { return order.id === id; }); }
  function activeMenu() { return state.menu.filter(function (item) { return item.active; }); }
  function showToast(message) {
    let toast = document.getElementById("toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "toast";
      toast.className = "toast";
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("visible");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(function () { toast.classList.remove("visible"); }, 2600);
  }

  function setView(view) {
    if (!pageInfo[view]) return;
    currentView = view;
    const info = pageInfo[view];
    document.getElementById("pageEyebrow").textContent = info[0];
    document.getElementById("pageTitle").textContent = info[1];
    document.getElementById("pageDescription").textContent = info[2];
    render();
  }

  function renderNav() {
    nav.querySelectorAll("[data-view]").forEach(function (button) {
      button.classList.toggle("active", button.dataset.view === currentView);
    });
  }

  function render() {
    renderNav();
    document.getElementById("tableNumber").textContent = String(tableNumber).padStart(2, "0");
    const views = {
      menu: renderCustomerView,
      orders: renderOrdersView,
      kitchen: renderKitchenView,
      billing: renderBillingView,
      groupBill: renderGroupBillView,
      reports: renderReportsView,
      menuAdmin: renderMenuAdminView,
      qrCodes: renderQrCodesView
    };
    app.innerHTML = views[currentView]();
  }

  function renderCustomerView() {
    const categories = ["All"].concat(Array.from(new Set(activeMenu().map(function (item) { return item.category; }))));
    const visible = activeMenu().filter(function (item) { return categoryFilter === "All" || item.category === categoryFilter; });
    const wait = domain.estimateWaitTime(state.orders);
    const menuCards = visible.map(function (item) {
      return '<article class="menu-card"><div class="menu-card-top"><span class="category-tag">' + escapeHtml(item.category) + '</span><span class="item-id">' + escapeHtml(item.id) + '</span></div><h3>' + escapeHtml(item.name) + '</h3><p>' + escapeHtml(item.description) + '</p><div class="menu-card-bottom"><strong>' + money(item.price) + '</strong><button class="button button-primary button-small" data-action="add-cart" data-id="' + escapeHtml(item.id) + '">Add to order</button></div></article>';
    }).join("");
    const cartItems = cart.map(function (item) {
      return '<div class="cart-line"><div class="cart-line-main"><strong>' + escapeHtml(item.name) + '</strong><small>' + money(item.price) + ' each</small></div><div class="quantity-control"><button data-action="cart-minus" data-id="' + escapeHtml(item.id) + '" aria-label="Decrease quantity">−</button><span>' + item.quantity + '</span><button data-action="cart-plus" data-id="' + escapeHtml(item.id) + '" aria-label="Increase quantity">+</button></div><strong class="cart-line-total">' + money(item.price * item.quantity) + '</strong></div>';
    }).join("");
    const subtotal = domain.calculateSubtotal(cart);
    return '<div class="info-strip"><div><span class="info-label">TABLE</span><strong>Table ' + escapeHtml(tableNumber) + '</strong><small>Order will be sent to the kitchen.</small></div><div><span class="info-label">ESTIMATED WAIT</span><strong>' + wait + ' min</strong><small>Based on current active orders.</small></div><div><span class="info-label">MENU ITEMS</span><strong>' + activeMenu().length + '</strong><small>Available for ordering.</small></div></div>' +
      '<div class="customer-layout"><section><div class="section-heading"><div><h2>Explore the menu</h2><p>Choose items and add them to your order.</p></div></div><div class="filter-row">' + categories.map(function (category) { return '<button class="filter-chip ' + (category === categoryFilter ? "selected" : "") + '" data-action="filter-category" data-category="' + escapeHtml(category) + '">' + escapeHtml(category) + '</button>'; }).join("") + '</div><div class="menu-grid">' + (menuCards || '<div class="empty-state">No menu items are available in this category.</div>') + '</div></section>' +
      '<aside class="panel cart-panel"><div class="panel-heading"><div><span class="eyebrow">YOUR SELECTION</span><h2>Current order</h2></div><span class="count-badge">' + cart.reduce(function (n, item) { return n + item.quantity; }, 0) + '</span></div>' + (cartItems || '<div class="empty-cart">Your order is empty.<br>Choose something from the menu.</div>') + '<div class="cart-summary"><div><span>Subtotal</span><strong>' + money(subtotal) + '</strong></div><div><span>Tax</span><strong>Not applied</strong></div><div class="total-row"><span>Total</span><strong>' + money(subtotal) + '</strong></div><button class="button button-primary button-full" data-action="place-order" ' + (cart.length ? "" : "disabled") + '>Place order</button><small class="helper-text">Demo order only. Payment is handled separately.</small></div></aside></div>';
  }

  function orderItemsText(order) {
    return (order.items || []).map(function (item) { return escapeHtml(item.quantity + " × " + item.name); }).join(" · ");
  }

  function statusClass(status) { return "status-" + String(status).toLowerCase().replace(/[^a-z]+/g, "-"); }

  function renderOrderCard(order, showActions) {
    const next = domain.getNextOrderStatus(order.status);
    return '<article class="order-card"><div class="order-card-header"><div><span class="order-number">' + escapeHtml(order.id) + '</span><h3>Table ' + escapeHtml(order.tableNumber) + '</h3></div><span class="status-badge ' + statusClass(order.status) + '">' + escapeHtml(order.status) + '</span></div><p class="order-items">' + orderItemsText(order) + '</p><div class="order-card-footer"><div><strong>' + money(order.total) + '</strong><small>' + new Date(order.createdAt).toLocaleString() + '</small></div>' + (showActions && next ? '<button class="button button-secondary button-small" data-action="advance-order" data-id="' + escapeHtml(order.id) + '">Move to ' + escapeHtml(next) + '</button>' : '<span class="muted-text">' + escapeHtml(order.paymentStatus) + '</span>') + '</div></article>';
  }

  function renderOrdersView() {
    const orders = state.orders.slice().sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
    return '<div class="stats-grid"><div class="stat-card"><span>Total orders</span><strong>' + orders.length + '</strong></div><div class="stat-card"><span>Active orders</span><strong>' + orders.filter(function (o) { return domain.ACTIVE_STATUSES.includes(o.status); }).length + '</strong></div><div class="stat-card"><span>Unpaid bills</span><strong>' + orders.filter(function (o) { return o.paymentStatus === "Unpaid" && o.status !== "Cancelled"; }).length + '</strong></div></div><div class="section-heading"><div><h2>All orders</h2><p>Move an order through the service workflow.</p></div></div><div class="order-list">' + (orders.map(function (order) { return renderOrderCard(order, true); }).join("") || '<div class="empty-state">No orders yet. Place an order from the customer menu to get started.</div>') + '</div>';
  }

  function renderKitchenView() {
    const columns = ["New", "Preparing", "Ready"];
    return '<div class="info-strip compact"><div><span class="info-label">CURRENT WAIT ESTIMATE</span><strong>' + domain.estimateWaitTime(state.orders) + ' min</strong><small>Calculated from active orders.</small></div><div><span class="info-label">ACTIVE ORDERS</span><strong>' + state.orders.filter(function (o) { return domain.ACTIVE_STATUSES.includes(o.status); }).length + '</strong><small>Orders not yet served.</small></div></div><div class="kitchen-board">' + columns.map(function (status) {
      const orders = state.orders.filter(function (order) { return order.status === status; });
      return '<section class="kitchen-column"><div class="column-heading"><h2>' + status + '</h2><span class="count-badge">' + orders.length + '</span></div>' + (orders.map(function (order) { return renderOrderCard(order, true); }).join("") || '<div class="column-empty">No orders</div>') + '</section>';
    }).join("") + '</div>';
  }

  function renderBillingView() {
    const orders = state.orders.filter(function (order) { return order.status !== "Cancelled"; }).slice().sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
    const unpaid = orders.filter(function (order) { return order.paymentStatus === "Unpaid"; }).length;
    return '<div class="stats-grid"><div class="stat-card"><span>Unpaid bills</span><strong>' + unpaid + '</strong></div><div class="stat-card"><span>Paid bills</span><strong>' + orders.filter(function (o) { return o.paymentStatus === "Paid"; }).length + '</strong></div><div class="stat-card"><span>Recorded sales</span><strong>' + money(domain.summarizeOrders(orders).sales) + '</strong></div></div><div class="section-heading"><div><h2>Order bills</h2><p>Payments are simulated for this academic demonstration.</p></div></div><div class="bill-list">' + (orders.map(function (order) {
      return '<article class="bill-card"><div class="bill-main"><div><span class="order-number">' + escapeHtml(order.id) + '</span><h3>Table ' + escapeHtml(order.tableNumber) + '</h3><p>' + orderItemsText(order) + '</p></div><div class="bill-amount"><strong>' + money(order.total) + '</strong><span class="status-badge ' + (order.paymentStatus === "Paid" ? "status-served" : "status-new") + '">' + escapeHtml(order.paymentStatus) + '</span></div></div>' + (order.paymentStatus === "Unpaid" ? '<div class="bill-actions"><label>Payment method<select data-field="payment-method" data-order="' + escapeHtml(order.id) + '"><option>Cash</option><option>Card (demo)</option></select></label><button class="button button-primary button-small" data-action="pay-order" data-id="' + escapeHtml(order.id) + '">Mark as paid</button></div>' : '<div class="paid-note">Recorded by ' + escapeHtml(order.paymentMethod || "staff") + ' · No real payment was processed.</div>') + '</article>';
    }).join("") || '<div class="empty-state">No bills are available yet.</div>') + '</div>';
  }

  function unpaidOrders() { return state.orders.filter(function (order) { return order.paymentStatus === "Unpaid" && order.status !== "Cancelled"; }); }

  function renderGroupBillView() {
    const orders = unpaidOrders();
    if (!groupOrderId || !orders.some(function (order) { return order.id === groupOrderId; })) groupOrderId = orders[0] ? orders[0].id : "";
    const order = findOrder(groupOrderId);
    if (!order) return '<div class="empty-state large-empty"><h2>No unpaid order to split</h2><p>Place an order first, then return here to split its bill.</p></div>';
    const participants = ["Person 1", "Person 2", "Person 3"];
    const equal = lastSplitResult && lastSplitResult.mode === "equal" ? lastSplitResult.values : null;
    const itemized = lastSplitResult && lastSplitResult.mode === "items" ? lastSplitResult.values : null;
    return '<div class="group-bill-layout"><section class="panel"><div class="panel-heading"><div><span class="eyebrow">SELECT ORDER</span><h2>Choose a table bill</h2></div></div><label class="field-label">Unpaid order<select id="groupOrderSelect">' + orders.map(function (item) { return '<option value="' + escapeHtml(item.id) + '" ' + (item.id === order.id ? "selected" : "") + '>Table ' + escapeHtml(item.tableNumber) + ' · ' + escapeHtml(item.id) + ' · ' + money(item.total) + '</option>'; }).join("") + '</select></label><div class="bill-breakdown"><h3>Bill details</h3>' + order.items.map(function (item) { return '<div class="breakdown-line"><span>' + escapeHtml(item.quantity + " × " + item.name) + '</span><strong>' + money(item.price * item.quantity) + '</strong></div>'; }).join("") + '<div class="breakdown-line breakdown-total"><span>Total</span><strong>' + money(order.total) + '</strong></div></div></section><section class="panel"><div class="panel-heading"><div><span class="eyebrow">SPLIT OPTIONS</span><h2>Divide the bill</h2></div></div><div class="segmented"><button class="' + (splitMode === "equal" ? "selected" : "") + '" data-action="split-mode" data-mode="equal">Equal split</button><button class="' + (splitMode === "items" ? "selected" : "") + '" data-action="split-mode" data-mode="items">By items</button></div>' + (splitMode === "equal" ? '<label class="field-label">Number of people<input id="peopleCount" type="number" min="1" max="20" value="2"></label><button class="button button-primary" data-action="calculate-equal">Calculate equal shares</button>' + (equal ? '<div class="split-result"><h3>Each person pays</h3>' + equal.map(function (amount, index) { return '<div class="breakdown-line"><span>Person ' + (index + 1) + '</span><strong>' + money(amount) + '</strong></div>'; }).join("") + '</div>' : '') : '<p class="helper-text">Assign each line item to the person who ordered it. Each item is assigned once.</p><div class="assignment-list">' + order.items.map(function (item, index) { return '<label class="assignment-row"><span>' + escapeHtml(item.quantity + " × " + item.name) + '<small>' + money(item.price * item.quantity) + '</small></span><select data-field="item-assignee" data-index="' + index + '"><option>Person 1</option><option>Person 2</option><option>Person 3</option></select></label>'; }).join("") + '</div><button class="button button-primary" data-action="calculate-items">Calculate item shares</button>' + (itemized ? '<div class="split-result"><h3>Each person pays</h3>' + Object.keys(itemized).map(function (name) { return '<div class="breakdown-line"><span>' + escapeHtml(name) + '</span><strong>' + money(itemized[name]) + '</strong></div>'; }).join("") + '</div>' : '') ) + '</section></div>';
  }

  function renderReportsView() {
    const report = domain.summarizeOrders(state.orders);
    const popular = report.topItems.slice(0, 5);
    const max = popular.length ? popular[0].quantity : 1;
    return '<div class="stats-grid four-stats"><div class="stat-card"><span>Total orders</span><strong>' + report.orderCount + '</strong></div><div class="stat-card"><span>Paid orders</span><strong>' + report.paidOrderCount + '</strong></div><div class="stat-card"><span>Unpaid orders</span><strong>' + report.unpaidOrderCount + '</strong></div><div class="stat-card"><span>Recorded sales</span><strong>' + money(report.sales) + '</strong></div></div><div class="reports-grid"><section class="panel"><div class="panel-heading"><div><span class="eyebrow">MENU PERFORMANCE</span><h2>Popular items</h2></div></div>' + (popular.map(function (item) { return '<div class="bar-row"><div class="bar-label"><span>' + escapeHtml(item.name) + '</span><strong>' + item.quantity + '</strong></div><div class="bar-track"><div class="bar-fill" style="width:' + Math.max(4, item.quantity / max * 100) + '%"></div></div></div>'; }).join("") || '<div class="empty-state">Popular items will appear after orders are placed.</div>') + '</section><section class="panel"><div class="panel-heading"><div><span class="eyebrow">ORDER SUMMARY</span><h2>Business overview</h2></div></div><div class="metric-line"><span>Average paid order</span><strong>' + money(report.averagePaidOrder) + '</strong></div><div class="metric-line"><span>Paid bills</span><strong>' + report.paidOrderCount + '</strong></div><div class="metric-line"><span>Unpaid bills</span><strong>' + report.unpaidOrderCount + '</strong></div><div class="metric-line"><span>Active kitchen orders</span><strong>' + state.orders.filter(function (o) { return domain.ACTIVE_STATUSES.includes(o.status); }).length + '</strong></div><p class="helper-text">Report values are calculated from orders saved in this browser.</p></section></div>';
  }

  function renderMenuAdminView() {
    const items = state.menu.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
    return '<div class="admin-layout"><section class="panel"><div class="panel-heading"><div><span class="eyebrow">NEW MENU ENTRY</span><h2>Add an item</h2></div></div><form id="menuForm" class="menu-form"><label class="field-label">Item name<input name="name" maxlength="60" required placeholder="Example: Chicken Sandwich"></label><label class="field-label">Category<select name="category"><option>Main Course</option><option>Starters</option><option>Desserts</option><option>Drinks</option></select></label><label class="field-label">Description<input name="description" maxlength="120" placeholder="Short item description"></label><label class="field-label">Price (JOD)<input name="price" type="number" min="0.01" max="999" step="0.01" required></label><button class="button button-primary" type="submit">Add menu item</button></form></section><section class="panel"><div class="panel-heading"><div><span class="eyebrow">CURRENT MENU</span><h2>Menu items <span class="count-badge">' + items.length + '</span></h2></div></div><div class="admin-item-list">' + items.map(function (item) { return '<div class="admin-item"><div><strong>' + escapeHtml(item.name) + '</strong><small>' + escapeHtml(item.category) + ' · ' + money(item.price) + '</small></div><div class="admin-item-actions"><span class="status-badge ' + (item.active ? "status-served" : "status-new") + '">' + (item.active ? "Available" : "Unavailable") + '</span><button class="button button-quiet button-small" data-action="toggle-menu" data-id="' + escapeHtml(item.id) + '">' + (item.active ? "Disable" : "Enable") + '</button></div></div>'; }).join("") + '</div></section></div>';
  }


  function renderQrCodesView() {
    const baseUrlWarning = !qrBaseUrl
      ? '<div class="qr-warning">You opened the project directly from your computer. Enter the website address where this app will be available to customers. A file path from your computer cannot be scanned by a phone.</div>'
      : ((/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(qrBaseUrl))
        ? '<div class="qr-warning">This address uses localhost and will only work on this computer. For phone scanning, use a deployed website address or your computer’s local network IP address while both devices are on the same Wi-Fi.</div>'
        : '<div class="qr-success">Destination set. Scan a code with a phone to open the customer menu for that table.</div>');
    let cards = '';
    if (qrCodesGenerated && qrBaseUrl) {
      cards = Array.from({ length: qrTableCount }, function (_, index) {
        const table = index + 1;
        let destination;
        try { destination = domain.buildTableUrl(qrBaseUrl, table); }
        catch (error) { return ''; }
        const qrImage = 'https://api.qrserver.com/v1/create-qr-code/?size=220x220&format=png&data=' + encodeURIComponent(destination);
        return '<article class="qr-card"><h3>Table ' + table + '</h3><img src="' + escapeHtml(qrImage) + '" alt="QR code for table ' + table + '" width="220" height="220" loading="lazy"><p>Scan to open this table’s menu</p><a href="' + escapeHtml(destination) + '" target="_blank" rel="noopener">Open table link</a></article>';
      }).join('');
    }
    return '<section class="panel qr-intro"><div class="panel-heading"><div><span class="eyebrow">CUSTOMER QR ACCESS</span><h2>Generate table QR codes</h2></div><span class="count-badge">' + (qrCodesGenerated ? qrTableCount : 0) + ' codes</span></div><p>Each code opens the customer menu with its table number already selected. Print the codes and place one on each restaurant table.</p><form id="qrForm" class="qr-code-form"><label class="field-label">Website address of this application<input id="qrBaseUrl" name="baseUrl" type="url" required value="' + escapeHtml(qrBaseUrl) + '" placeholder="https://your-site.example/index.html"><small>Use a public website address, or a local network address reachable by the customer’s phone.</small></label><label class="field-label">Number of tables<input id="qrTableCount" name="tableCount" type="number" min="1" max="30" value="' + qrTableCount + '" required></label><button class="button button-primary" type="submit">Generate QR codes</button></form>' + baseUrlWarning + '<div class="qr-print-actions"><button class="button button-secondary" type="button" data-action="print-qr" ' + (qrCodesGenerated ? '' : 'disabled') + '>Print QR codes</button></div></section>' + (qrCodesGenerated ? '<section class="qr-print-area"><div class="section-heading"><div><h2>Restaurant table QR codes</h2><p>Each code is unique to its table.</p></div></div><div class="qr-grid">' + cards + '</div></section>' : '<div class="empty-state qr-empty">Enter the website address above and generate your table QR codes.</div>') + '<p class="helper-text">QR image generation uses an online QR service, so an internet connection is needed when generating or printing the codes. The ordering application itself does not require this service.</p>';
  }

  function addToCart(id) {
    const menuItem = state.menu.find(function (item) { return item.id === id && item.active; });
    if (!menuItem) return showToast("This menu item is not available.");
    const existing = cart.find(function (item) { return item.id === id; });
    if (existing) existing.quantity += 1;
    else cart.push({ id: menuItem.id, name: menuItem.name, price: menuItem.price, quantity: 1 });
    render();
  }

  function updateCart(id, change) {
    const item = cart.find(function (entry) { return entry.id === id; });
    if (!item) return;
    item.quantity += change;
    if (item.quantity <= 0) cart = cart.filter(function (entry) { return entry.id !== id; });
    render();
  }

  function placeOrder() {
    if (!cart.length) return;
    const button = app.querySelector('[data-action="place-order"]');
    if (button) button.disabled = true;
    try {
      const orderId = makeId("ORD");
      const order = domain.createOrder(cart, tableNumber, orderId, new Date().toISOString());
      if (state.orders.some(function (existing) { return existing.id === order.id; })) throw new Error("Duplicate order detected.");
      state.orders.push(order);
      cart = [];
      saveState();
      showToast("Order placed successfully.");
      setView("orders");
    } catch (error) {
      if (button) button.disabled = false;
      showToast(error.message);
    }
  }

  function advanceOrder(id) {
    const order = findOrder(id);
    if (!order) return;
    const next = domain.getNextOrderStatus(order.status);
    if (!next) return;
    order.status = next;
    order.updatedAt = new Date().toISOString();
    saveState();
    render();
    showToast("Order moved to " + next + ".");
  }

  function payOrder(id) {
    const order = findOrder(id);
    if (!order || order.paymentStatus === "Paid") return;
    const select = app.querySelector('[data-field="payment-method"][data-order="' + CSS.escape(id) + '"]');
    order.paymentMethod = select ? select.value : "Cash";
    order.paymentStatus = "Paid";
    order.updatedAt = new Date().toISOString();
    saveState();
    render();
    showToast("Demo payment recorded. No money was charged.");
  }

  function handleClick(event) {
    const viewLink = event.target.closest("[data-view-link]");
    if (viewLink) { event.preventDefault(); setView(viewLink.dataset.viewLink); return; }
    const viewButton = event.target.closest("[data-view]");
    if (viewButton) { setView(viewButton.dataset.view); return; }
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    if (action === "print-qr") { window.print(); return; }
    if (action === "add-cart") addToCart(button.dataset.id);
    else if (action === "cart-plus") updateCart(button.dataset.id, 1);
    else if (action === "cart-minus") updateCart(button.dataset.id, -1);
    else if (action === "place-order") placeOrder();
    else if (action === "advance-order") advanceOrder(button.dataset.id);
    else if (action === "pay-order") payOrder(button.dataset.id);
    else if (action === "filter-category") { categoryFilter = button.dataset.category; render(); }
    else if (action === "toggle-menu") {
      const item = state.menu.find(function (entry) { return entry.id === button.dataset.id; });
      if (item) { item.active = !item.active; saveState(); render(); showToast(item.name + (item.active ? " is available." : " is unavailable.")); }
    } else if (action === "split-mode") { splitMode = button.dataset.mode; lastSplitResult = null; render(); }
    else if (action === "calculate-equal") {
      const count = Number(document.getElementById("peopleCount").value);
      try { lastSplitResult = { mode: "equal", values: domain.splitBillEqually(findOrder(groupOrderId).total, count) }; render(); }
      catch (error) { showToast(error.message); }
    } else if (action === "calculate-items") {
      const order = findOrder(groupOrderId);
      const assignments = order.items.map(function (_, index) {
        const select = app.querySelector('[data-field="item-assignee"][data-index="' + index + '"]');
        return select ? select.value : "Person 1";
      });
      try { lastSplitResult = { mode: "items", values: domain.splitBillByItems(order.items, assignments, ["Person 1", "Person 2", "Person 3"]) }; render(); }
      catch (error) { showToast(error.message); }
    }
  }

  function handleSubmit(event) {
    if (event.target.id === "qrForm") {
      event.preventDefault();
      const values = new FormData(event.target);
      const baseUrl = String(values.get("baseUrl") || "").trim();
      const count = Number(values.get("tableCount"));
      try {
        domain.buildTableUrl(baseUrl, 1);
        if (!Number.isInteger(count) || count < 1 || count > 30) throw new Error("Choose between 1 and 30 tables.");
        qrBaseUrl = baseUrl;
        qrTableCount = count;
        qrCodesGenerated = true;
        render();
        showToast("Table QR codes generated.");
      } catch (error) {
        showToast(error.message);
      }
      return;
    }
    if (event.target.id !== "menuForm") return;
    event.preventDefault();
    const form = event.target;
    const values = new FormData(form);
    const name = String(values.get("name") || "").trim();
    const description = String(values.get("description") || "").trim();
    const price = Number(values.get("price"));
    if (!name || !Number.isFinite(price) || price <= 0) return showToast("Enter a valid item name and price.");
    state.menu.push({ id: makeId("M"), name: name, category: String(values.get("category")), description: description, price: Math.round(price * 100) / 100, active: true });
    saveState();
    render();
    showToast("Menu item added.");
  }

  function handleChange(event) {
    if (event.target.id === "groupOrderSelect") {
      groupOrderId = event.target.value;
      lastSplitResult = null;
      render();
    }
  }

  function resetDemo() {
    if (!window.confirm("Reset menu items and remove all orders saved in this browser?")) return;
    state = clone(window.QRData.sampleState);
    cart = [];
    lastSplitResult = null;
    saveState();
    setView("menu");
    showToast("Demo data has been reset.");
  }

  nav.addEventListener("click", handleClick);
  app.addEventListener("click", handleClick);
  app.addEventListener("submit", handleSubmit);
  app.addEventListener("change", handleChange);
  roleSelect.addEventListener("change", function () {
    currentRole = roleSelect.value;
    const defaultViews = { Customer: "menu", Waiter: "orders", Chef: "kitchen", Manager: "reports" };
    setView(defaultViews[currentRole]);
  });
  document.getElementById("resetButton").addEventListener("click", resetDemo);

  render();
})();
