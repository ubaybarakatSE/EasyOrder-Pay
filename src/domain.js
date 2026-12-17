(function (root) {
  const ORDER_STATUSES = ["New", "Preparing", "Ready", "Served"];
  const ACTIVE_STATUSES = ["New", "Preparing", "Ready"];

  function roundMoney(value) {
    return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
  }

  function calculateSubtotal(items) {
    if (!Array.isArray(items)) return 0;
    return roundMoney(items.reduce(function (total, item) {
      const price = Number(item.price);
      const quantity = Number(item.quantity);
      if (!Number.isFinite(price) || !Number.isFinite(quantity) || price < 0 || quantity < 0) return total;
      return total + price * quantity;
    }, 0));
  }

  function calculateBill(items, taxRate) {
    const rate = Number(taxRate || 0);
    const subtotal = calculateSubtotal(items);
    const tax = Number.isFinite(rate) && rate > 0 ? roundMoney(subtotal * rate) : 0;
    return { subtotal: subtotal, tax: tax, total: roundMoney(subtotal + tax) };
  }

  function createOrder(cartItems, tableNumber, id, createdAt) {
    if (!Array.isArray(cartItems) || cartItems.length === 0) throw new Error("An order must contain at least one item.");
    const items = cartItems.map(function (item) {
      const quantity = Number(item.quantity);
      const price = Number(item.price);
      if (!item.id || !item.name || !Number.isInteger(quantity) || quantity < 1 || !Number.isFinite(price) || price < 0) {
        throw new Error("The order contains invalid item information.");
      }
      return { id: item.id, name: item.name, price: roundMoney(price), quantity: quantity };
    });
    return {
      id: id,
      tableNumber: String(tableNumber),
      items: items,
      subtotal: calculateSubtotal(items),
      total: calculateBill(items, 0).total,
      status: "New",
      paymentStatus: "Unpaid",
      paymentMethod: null,
      createdAt: createdAt || new Date().toISOString(),
      updatedAt: createdAt || new Date().toISOString()
    };
  }

  function getNextOrderStatus(status) {
    const index = ORDER_STATUSES.indexOf(status);
    return index >= 0 && index < ORDER_STATUSES.length - 1 ? ORDER_STATUSES[index + 1] : null;
  }

  function estimateWaitTime(orders) {
    const activeOrders = (Array.isArray(orders) ? orders : []).filter(function (order) {
      return ACTIVE_STATUSES.includes(order.status);
    });
    if (activeOrders.length === 0) return 0;
    const newOrders = activeOrders.filter(function (order) { return order.status === "New"; }).length;
    const preparingOrders = activeOrders.filter(function (order) { return order.status === "Preparing"; }).length;
    const remainingItems = activeOrders.reduce(function (sum, order) {
      return sum + (order.items || []).reduce(function (itemSum, item) { return itemSum + Number(item.quantity || 0); }, 0);
    }, 0);
    return Math.max(3, Math.ceil(newOrders * 6 + preparingOrders * 4 + remainingItems * 1.5));
  }

  function splitBillEqually(total, peopleCount) {
    const people = Number(peopleCount);
    if (!Number.isFinite(total) || total < 0 || !Number.isInteger(people) || people < 1) {
      throw new Error("Enter a valid bill total and number of people.");
    }
    const totalCents = Math.round(Number(total) * 100);
    const base = Math.floor(totalCents / people);
    const remainder = totalCents % people;
    return Array.from({ length: people }, function (_, index) {
      return (base + (index < remainder ? 1 : 0)) / 100;
    });
  }

  function splitBillByItems(items, assignments, participants) {
    if (!Array.isArray(items) || !Array.isArray(assignments) || !Array.isArray(participants) || participants.length === 0) {
      throw new Error("Choose at least one participant and assign each item.");
    }
    const totals = participants.reduce(function (result, name) {
      result[name] = 0;
      return result;
    }, {});
    items.forEach(function (item, index) {
      const participant = assignments[index];
      if (!Object.prototype.hasOwnProperty.call(totals, participant)) throw new Error("Every item must be assigned to a participant.");
      totals[participant] = roundMoney(totals[participant] + Number(item.price) * Number(item.quantity));
    });
    return totals;
  }

  function buildTableUrl(baseUrl, tableNumber) {
    const table = String(tableNumber == null ? "" : tableNumber).trim();
    if (!/^\d{1,3}$/.test(table) || Number(table) < 1) {
      throw new Error("Table number must be between 1 and 999.");
    }
    let url;
    try {
      url = new URL(String(baseUrl || "").trim());
    } catch (error) {
      throw new Error("Enter a valid website URL.");
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error("The QR destination must start with http:// or https://.");
    }
    url.searchParams.set("table", table);
    return url.toString();
  }

  function summarizeOrders(orders) {
    const validOrders = (Array.isArray(orders) ? orders : []).filter(function (order) { return order.status !== "Cancelled"; });
    const paidOrders = validOrders.filter(function (order) { return order.paymentStatus === "Paid"; });
    const sales = roundMoney(paidOrders.reduce(function (sum, order) { return sum + Number(order.total || 0); }, 0));
    const itemCounts = {};
    validOrders.forEach(function (order) {
      (order.items || []).forEach(function (item) {
        itemCounts[item.name] = (itemCounts[item.name] || 0) + Number(item.quantity || 0);
      });
    });
    const topItems = Object.keys(itemCounts).map(function (name) {
      return { name: name, quantity: itemCounts[name] };
    }).sort(function (a, b) { return b.quantity - a.quantity || a.name.localeCompare(b.name); });
    return {
      orderCount: validOrders.length,
      paidOrderCount: paidOrders.length,
      unpaidOrderCount: validOrders.length - paidOrders.length,
      sales: sales,
      averagePaidOrder: paidOrders.length ? roundMoney(sales / paidOrders.length) : 0,
      topItems: topItems
    };
  }

  const api = {
    ORDER_STATUSES: ORDER_STATUSES,
    ACTIVE_STATUSES: ACTIVE_STATUSES,
    roundMoney: roundMoney,
    calculateSubtotal: calculateSubtotal,
    calculateBill: calculateBill,
    createOrder: createOrder,
    getNextOrderStatus: getNextOrderStatus,
    estimateWaitTime: estimateWaitTime,
    splitBillEqually: splitBillEqually,
    splitBillByItems: splitBillByItems,
    buildTableUrl: buildTableUrl,
    summarizeOrders: summarizeOrders
  };

  root.QRDomain = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
