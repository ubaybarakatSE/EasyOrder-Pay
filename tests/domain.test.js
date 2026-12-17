const test = require('node:test');
const assert = require('node:assert/strict');
const domain = require('../src/domain.js');

test('calculateSubtotal adds item price multiplied by quantity', () => {
  assert.equal(domain.calculateSubtotal([
    { price: 2.5, quantity: 2 },
    { price: 3, quantity: 1 }
  ]), 8);
});

test('calculateSubtotal safely handles an empty or invalid list', () => {
  assert.equal(domain.calculateSubtotal([]), 0);
  assert.equal(domain.calculateSubtotal(null), 0);
});

test('calculateBill returns subtotal, tax and total', () => {
  assert.deepEqual(domain.calculateBill([{ price: 10, quantity: 2 }], 0.1), {
    subtotal: 20,
    tax: 2,
    total: 22
  });
});

test('createOrder creates a new unpaid order with item snapshots', () => {
  const order = domain.createOrder([
    { id: 'M-1', name: 'Burger', price: 5, quantity: 2 }
  ], '4', 'ORD-1', '2026-12-17T10:00:00.000Z');
  assert.equal(order.id, 'ORD-1');
  assert.equal(order.tableNumber, '4');
  assert.equal(order.total, 10);
  assert.equal(order.status, 'New');
  assert.equal(order.paymentStatus, 'Unpaid');
});

test('createOrder rejects an empty order', () => {
  assert.throws(() => domain.createOrder([], '1', 'ORD-2'), /at least one item/);
});

test('createOrder rejects invalid quantities', () => {
  assert.throws(() => domain.createOrder([
    { id: 'M-1', name: 'Burger', price: 5, quantity: 0 }
  ], '1', 'ORD-3'), /invalid item/);
});

test('getNextOrderStatus follows the order workflow', () => {
  assert.equal(domain.getNextOrderStatus('New'), 'Preparing');
  assert.equal(domain.getNextOrderStatus('Preparing'), 'Ready');
  assert.equal(domain.getNextOrderStatus('Ready'), 'Served');
  assert.equal(domain.getNextOrderStatus('Served'), null);
});

test('estimateWaitTime returns zero when there are no active orders', () => {
  assert.equal(domain.estimateWaitTime([{ status: 'Served', items: [{ quantity: 1 }] }]), 0);
});

test('estimateWaitTime increases with the active queue', () => {
  const shortQueue = [{ status: 'New', items: [{ quantity: 1 }] }];
  const longerQueue = shortQueue.concat([{ status: 'Preparing', items: [{ quantity: 3 }] }]);
  assert.ok(domain.estimateWaitTime(longerQueue) > domain.estimateWaitTime(shortQueue));
});

test('splitBillEqually distributes cents without losing money', () => {
  const shares = domain.splitBillEqually(10, 3);
  assert.deepEqual(shares, [3.34, 3.33, 3.33]);
  assert.equal(domain.roundMoney(shares.reduce((sum, share) => sum + share, 0)), 10);
});

test('splitBillEqually rejects invalid people count', () => {
  assert.throws(() => domain.splitBillEqually(10, 0), /valid bill total/);
});

test('splitBillByItems totals items for their assigned participants', () => {
  const totals = domain.splitBillByItems([
    { price: 5, quantity: 2 },
    { price: 3, quantity: 1 }
  ], ['Person 1', 'Person 2'], ['Person 1', 'Person 2']);
  assert.deepEqual(totals, { 'Person 1': 10, 'Person 2': 3 });
});

test('splitBillByItems rejects an unassigned item', () => {
  assert.throws(() => domain.splitBillByItems(
    [{ price: 5, quantity: 1 }], ['Unknown'], ['Person 1']
  ), /assigned to a participant/);
});

test('summarizeOrders counts paid sales and popular items', () => {
  const summary = domain.summarizeOrders([
    { status: 'Served', paymentStatus: 'Paid', total: 10, items: [{ name: 'Burger', quantity: 2 }] },
    { status: 'Ready', paymentStatus: 'Unpaid', total: 5, items: [{ name: 'Burger', quantity: 1 }] },
    { status: 'Cancelled', paymentStatus: 'Paid', total: 8, items: [{ name: 'Fries', quantity: 2 }] }
  ]);
  assert.equal(summary.orderCount, 2);
  assert.equal(summary.paidOrderCount, 1);
  assert.equal(summary.unpaidOrderCount, 1);
  assert.equal(summary.sales, 10);
  assert.deepEqual(summary.topItems, [{ name: 'Burger', quantity: 3 }]);
});


test('buildTableUrl creates a table-specific customer URL', () => {
  assert.equal(
    domain.buildTableUrl('https://cafe.example/index.html', 5),
    'https://cafe.example/index.html?table=5'
  );
});

test('buildTableUrl replaces an existing table number', () => {
  assert.equal(
    domain.buildTableUrl('https://cafe.example/index.html?table=2&source=qr', 8),
    'https://cafe.example/index.html?table=8&source=qr'
  );
});

test('buildTableUrl rejects invalid destinations and table numbers', () => {
  assert.throws(() => domain.buildTableUrl('file:///index.html', 1), /http/);
  assert.throws(() => domain.buildTableUrl('https://cafe.example', 0), /Table number/);
});
