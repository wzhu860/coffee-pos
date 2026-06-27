# Coffee POS 系统 - API 设计文档

> 后端：Spring Boot | 前端：React + Vite

---

## 📌 基础信息

**Base URL**: `http://localhost:8080/api`  
**Content-Type**: `application/json`  
**默认响应格式**:

```json
{
  "code": 200,
  "message": "success",
  "data": {}
}
```

---

## 📊 数据模型

### MenuItem（菜单项）

```json
{
  "id": 1,
  "name": "Espresso",
  "category": "Coffee",
  "basePrice": 18,
  "description": "Rich double shot espresso",
  "addOns": [
    { "id": 1, "name": "Extra Shot", "price": 8 },
    { "id": 2, "name": "Oat Milk", "price": 6 },
    { "id": 3, "name": "Vanilla Syrup", "price": 5 }
  ],
  "available": true,
  "createdAt": "2026-06-19T10:00:00Z",
  "updatedAt": "2026-06-19T10:00:00Z"
}
```

### Order（订单）

```json
{
  "id": "ORD-194",
  "items": [
    {
      "menuItemId": 1,
      "name": "Espresso",
      "quantity": 2,
      "basePrice": 18,
      "selectedAddOns": [{ "id": 2, "name": "Oat Milk", "price": 6 }],
      "subtotal": 48
    }
  ],
  "cashierId": 1,
  "cashierName": "Mei Lin",
  "total": 96,
  "paymentMethod": "Cash",
  "paymentDetails": {
    "abn": "" /* 可选：客户/公司 ABN，用于发票 */,
    "gstRate": 0.1 /* 例如 10% GST，后端可根据国家配置 */,
    "gstAmount": 8.73 /* 后端计算并返回的 GST 金额 */
  },
  "status": "Paid",
  "orderNote": "",
  "createdAt": "2026-06-19T12:15:00Z"
}
```

### User（用户）

```json
{
  "id": 1,
  "fullName": "Lucas Andrade",
  "username": "admin",
  "role": "Admin",
  "active": true,
  "createdAt": "2026-06-19T10:00:00Z"
}
```

### Dashboard Stats（仪表板统计）

```json
{
  "todayRevenue": 996,
  "todayOrderCount": 10,
  "avgOrderValue": 100,
  "menuItemCount": 11,
  "topItemsToday": [
    { "name": "Cappuccino", "sold": 8, "revenue": 240 },
    { "name": "Espresso", "sold": 4, "revenue": 72 }
  ],
  "salesByCategory": [
    { "category": "Coffee", "revenue": 340, "percentage": 34 },
    { "category": "Food", "revenue": 240, "percentage": 24 }
  ]
}
```

---

## 🔌 API 端点

### 1️⃣ **菜单管理 (Menu)**

#### GET `/menu` - 获取菜单列表

**Query Params**:

- `category` (optional): Coffee, Tea, Juice, Cake, Food, All
- `search` (optional): 搜索菜单名称

**Response**:

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      /* MenuItem 对象 */
    }
  ]
}
```

---

#### POST `/menu` - 创建菜单项

**Request Body**:

```json
{
  "name": "Cappuccino",
  "category": "Coffee",
  "basePrice": 30,
  "description": "Classic Italian cappuccino",
  "addOns": [
    { "name": "Extra Shot", "price": 8 },
    { "name": "Oat Milk", "price": 6 }
  ]
}
```

**Response**: 返回创建后的 MenuItem

---

#### PUT `/menu/:id` - 编辑菜单项

**Request Body**: 同 POST

**Response**: 返回更新后的 MenuItem

---

#### DELETE `/menu/:id` - 删除菜单项

**Response**:

```json
{
  "code": 200,
  "message": "Menu item deleted successfully"
}
```

---

### 2️⃣ **订单管理 (Order)**

#### GET `/orders` - 获取订单列表

**Query Params**:

- `date` (optional): "2026-06-19"
- `status` (optional): Pending, Paid, All
- `cashier` (optional): 收银员 ID
- `search` (optional): 搜索订单 ID

**Response**:

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      /* Order 对象 */
    }
  ]
}
```

---

#### POST `/orders` - 创建订单

**Request Body**:

```json
{
  "items": [
    {
      "menuItemId": 1,
      "quantity": 2,
      "selectedAddOns": [2, 3]
    }
  ],
  "cashierId": 1,
  "paymentMethod": "Cash",
  "paymentDetails": {
    "abn": "" /* 可选，字符串 - 如果需要发票则填写 */,
    "gstRate": 0.1 /* 客户可选择适用税率或使用后端默认 */
  },
  "orderNote": ""
}
```

**Response**: 返回创建后的 Order（包含订单 ID）

---

#### PUT `/orders/:id` - 更新订单状态

**Request Body**:

```json
{
  "status": "Paid",
  "paymentMethod": "Card"
}
```

**Response**: 返回更新后的 Order

---

### 3️⃣ **仪表板 (Dashboard)**

#### GET `/dashboard/stats` - 获取今日统计

**Query Params**:

- `date` (optional): "2026-06-19"

**Response**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    /* Dashboard Stats 对象 */
  }
}
```

---

#### GET `/dashboard/weekly-revenue` - 周收入数据

**Response**:

```json
{
  "code": 200,
  "message": "success",
  "data": [
    { "date": "06-13", "revenue": 1200 },
    { "date": "06-14", "revenue": 1350 }
  ]
}
```

---

#### GET `/dashboard/hourly-revenue` - 按小时收入

**Query Params**:

- `date` (optional): "2026-06-19"

**Response**:

```json
{
  "code": 200,
  "message": "success",
  "data": [
    { "hour": "08:00", "revenue": 100 },
    { "hour": "09:00", "revenue": 150 }
  ]
}
```

---

### 4️⃣ **每日报告 (Daily Report)**

#### GET `/reports/daily` - 获取日报

**Query Params**:

- `date` (optional): "2026-06-19"

**Response**:

```json
{
  "code": 200,
  "message": "success",
  "data": {
    "date": "2026-06-19",
    "totalRevenue": 996,
    "totalOrders": 10,
    "avgOrderValue": 100,
    "itemsSold": 31,
    "byCategory": [
      { "category": "Coffee", "revenue": 340, "pcs": 13 },
      { "category": "Food", "revenue": 240, "pcs": 6 }
    ],
    "staffPerformance": [
      { "staffId": 1, "staffName": "Mei Lin", "orders": 5, "revenue": 566 },
      { "staffId": 2, "staffName": "Sofia Reyes", "orders": 4, "revenue": 407 }
    ]
  }
}
```

---

### 5️⃣ **用户管理 (User)**

#### GET `/users` - 获取用户列表

**Response**:

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      /* User 对象 */
    }
  ]
}
```

---

#### POST `/users` - 创建用户

**Request Body**:

```json
{
  "fullName": "John Doe",
  "username": "johndoe",
  "password": "password123",
  "role": "Cashier"
}
```

**Response**: 返回创建后的 User（不返回密码）

---

#### PUT `/users/:id` - 编辑用户

**Request Body**:

```json
{
  "fullName": "John Doe",
  "password": "newpassword123",
  "role": "Manager",
  "active": true
}
```

## **Response**: 返回更新后的 User

#### PUT `/orders/:id` - 更新订单状态

---

#### DELETE `/users/:id` - 删除用户

"paymentDetails": {
"abn": "", /_ 可选 _/
"gstAmount": 8.73,
"gstRate": 0.10
}
**Response**:

```json
{
  "code": 200,
  "message": "User deleted successfully"
}
```

---

## 📝 笔记

- 所有 ID 使用 UUID 或自增整数
- 时间戳使用 ISO 8601 格式
- 错误响应格式：`{ "code": 400, "message": "错误信息" }`
- 所有端点都应该有基础的验证（比如菜单名不能为空）

---

## 🔄 前后端集成步骤

1. **前端开发阶段**：使用 Mock 数据（模拟这些 API 响应）
2. **后端开发阶段**：实现这些 API 端点
3. **集成阶段**：前端指向真实 API URL，替换 Mock 数据
