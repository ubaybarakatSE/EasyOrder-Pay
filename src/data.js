(function (root) {
  const menu = [
    { id: "M-001", name: "Classic Beef Burger", category: "Main Course", description: "Beef patty, lettuce, tomato and house sauce.", price: 6.50, active: true },
    { id: "M-002", name: "Grilled Chicken Wrap", category: "Main Course", description: "Grilled chicken, fresh vegetables and garlic sauce.", price: 5.25, active: true },
    { id: "M-003", name: "Margherita Pizza", category: "Main Course", description: "Tomato, mozzarella and fresh basil.", price: 7.00, active: true },
    { id: "M-004", name: "Caesar Salad", category: "Starters", description: "Romaine lettuce, parmesan and croutons.", price: 4.50, active: true },
    { id: "M-005", name: "French Fries", category: "Starters", description: "Crispy golden fries with house seasoning.", price: 2.25, active: true },
    { id: "M-006", name: "Chocolate Brownie", category: "Desserts", description: "Warm chocolate brownie.", price: 3.25, active: true },
    { id: "M-007", name: "Cheesecake", category: "Desserts", description: "Creamy cheesecake with berry topping.", price: 3.75, active: true },
    { id: "M-008", name: "Fresh Lemonade", category: "Drinks", description: "Fresh lemon juice, water and mint.", price: 1.75, active: true },
    { id: "M-009", name: "Iced Coffee", category: "Drinks", description: "Cold coffee served over ice.", price: 2.50, active: true }
  ];

  const sampleState = { menu: menu, orders: [] };
  root.QRData = { menu: menu, sampleState: sampleState };
  if (typeof module !== "undefined" && module.exports) module.exports = root.QRData;
})(typeof globalThis !== "undefined" ? globalThis : this);
