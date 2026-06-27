export const navigationItems = [
  { key: 'dashboard', label: 'Dashboard', path: '/dashboard' },
  { key: 'newOrder', label: 'New Order', path: '/new-order' },
  { key: 'orderHistory', label: 'Order History', path: '/order-history' },
  { key: 'dailyReport', label: 'Daily Report', path: '/daily-report' },
  { key: 'menu', label: 'Menu', path: '/menu' },
  { key: 'addOns', label: 'Add-ons', path: '/add-ons', roles: ['Admin', 'Manager'] },
  { key: 'users', label: 'Users', path: '/users', roles: ['Admin'] },
  { key: 'settings', label: 'Settings', path: '/settings', roles: ['Admin', 'Manager'] },
];
