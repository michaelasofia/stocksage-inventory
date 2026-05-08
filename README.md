# StockSage - Inventory Management System

# 🚀 Live Demo

🔗 **Frontend:**  
https://extraordinary-sunburst-4cf21e.netlify.app  

🔗 **Backend API:**  
https://inventory-management-backend-1a67.onrender.com  

📄 **Swagger API Documentation:**  
https://inventory-management-backend-1a67.onrender.com/api-docs  

---

# 📖 Overview

**StockSage** is a full-stack inventory management system designed to help businesses efficiently manage stock operations.

The system provides features for product management, category organization, stock import/export tracking, and user management through a clean and responsive dashboard interface.

It includes secure authentication, role-based authorization (Admin and Standard User), real-time stock history, and cloud database integration using MongoDB.

---

# ✨ Key Features

## 🔐 Authentication System
- User Registration
- User Login
- JWT Authentication
- Protected Routes
- Role-Based Authorization (Admin / Standard User)

---

## 📦 Product Management
- Add products
- Update product details
- Delete products
- View all products
- Search and filter products

---

## 🗂️ Category Management
- Create categories
- View stock percentage per category
- Monitor category stock levels
- Retrieve category information

---

## 📥 Import Stock
- Import stock by category
- Select product and quantity
- Track all import transactions

---

## 📤 Export Stock
- Export stock by category
- Select product and quantity
- Track all export transactions

---

## 📊 Stock History
- Track all stock movements (Import/Export)
- View product, category, quantity, user, and date
- Full transaction history log

---

## 👥 User Directory (Admin Only)
- View all registered users
- Add new users
- Edit user roles
- Delete users

---

## ⚙️ Backend Features
- RESTful API Architecture
- JWT Authentication
- Role-Based Access Control
- Global Error Handling
- MongoDB Integration
- TypeScript Backend Structure

---

# 🛠️ Tech Stack

## Frontend
- Angular
- Tailwind CSS
- TypeScript
- RxJS

## Backend
- Node.js
- Express.js
- TypeScript
- JWT Authentication
- Mongoose

## Database
- MongoDB Atlas

---

# ⚙️ Getting Started

## 🔹 Frontend Setup

```bash
cd client
npm install
ng serve
```

Open:

```plaintext
http://localhost:4200
```

---

## 🔹 Backend Setup

```bash
cd server
npm install
npm run dev
```

Create `.env` file in the server folder:

```env
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
ADMIN_KEY=your_admin_key
PORT=5000
CLIENT_URL=http://localhost:4200
```

---

# 📂 Project Structure

```plaintext
IM-SYSTEM/
│
├── client/                 # Angular Frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/
│   │   │   ├── services/
│   │   │   └── guards/
│   │   └── environments/
│
├── server/                 # Node.js + Express Backend
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server.ts
│
├── screenshots/            # System screenshots and UI previews
│
└── README.md
```

---

# 🖼️ UI Screenshots

## Login & Register

| Page | Screenshot |
|---|---|
| Login Page | ![Login](screenshots/login.jpg) |
| Admin Login | ![Admin Login](screenshots/adminlogin.jpg) |
| User Login | ![User Login](screenshots/userlogin.jpg) |
| Register Page | ![Register](screenshots/register.jpg) |

---

## Admin Panel

| Page | Screenshot |
|---|---|
| Admin Dashboard | ![Admin Dashboard](screenshots/admindashboard.jpg) |
| Admin Products | ![Admin Products](screenshots/adminproduct.jpg) |
| Admin Categories | ![Admin Categories](screenshots/admincategory.jpg) |
| Admin Import Stock | ![Admin Import](screenshots/adminimport.jpg) |
| Admin Export Stock | ![Admin Export](screenshots/adminexport.jpg) |
| Admin History | ![Admin History](screenshots/adminhistory.jpg) |
| Admin Sign Out | ![Admin Sign Out](screenshots/adminsignout.jpg) |
| User Directory | ![User Directory](screenshots/adinuserdirectory.jpg) |

---

## User Panel

| Page | Screenshot |
|---|---|
| User Dashboard | ![User Dashboard](screenshots/userdashboard.jpg) |
| User Products | ![User Products](screenshots/userproduct.jpg) |
| User Categories | ![User Categories](screenshots/usercategory.jpg) |
| User Import Stock | ![User Import](screenshots/userimport.jpg) |
| User Export Stock | ![User Export](screenshots/userexport.jpg) |
| User History | ![User History](screenshots/userhistory.jpg) |

---

# 🔗 API Endpoints

## 🔐 Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/profile` | Get authenticated user profile |

---

## 🗂️ Categories

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/categories` | Get all categories |
| POST | `/api/categories` | Create a new category |
| GET | `/api/categories/:id` | Get category by ID |
| PUT | `/api/categories/:id` | Update a category |
| DELETE | `/api/categories/:id` | Delete a category |

---

## 📦 Products

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | Get all products |
| POST | `/api/products` | Create a new product |
| GET | `/api/products/:id` | Get product by ID |
| PUT | `/api/products/:id` | Update a product |
| DELETE | `/api/products/:id` | Delete a product |

---

## 📊 Stock Transactions

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/stock-transactions` | Get all stock transactions |
| POST | `/api/stock-transactions/import` | Import stock |
| POST | `/api/stock-transactions/export` | Export stock |

---

## 👥 Users

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users` | Get all users (Admin only) |
| POST | `/api/users` | Create a new user (Admin only) |
| PUT | `/api/users/:id` | Update a user |
| DELETE | `/api/users/:id` | Delete a user (Admin only) |

---

# 🎨 UI/UX Highlights

- 📱 Fully Responsive Design
- ⚡ Fast Angular SPA Performance
- 🎯 Modern Dashboard UI with Charts
- 🔄 Dynamic Stock Data Updates
- 🌙 Clean and Organized Interface
- 🔔 Real-time Notifications

---

# 📊 System Status

| Component | Status |
|---|---|
| Frontend | ✅ Deployed on Netlify |
| Backend | ✅ Deployed on Render |
| Database | ✅ MongoDB Atlas |
| Authentication | ✅ Working |
| CRUD Operations | ✅ Working |
| Role-Based Access | ✅ Working |

---

# 🔐 Security Features

- JWT Authentication
- Password Hashing using bcrypt
- Protected Routes
- Role-Based Authorization (Admin / User)
- Input Validation

---

# 📌 Future Improvements

- 📈 Advanced Analytics Dashboard
- 📊 Sales Reporting
- 🔔 Low Stock Notifications
- 📦 Barcode Scanner Integration
- 📧 Email Notifications
- 📄 Export Reports to PDF/Excel
- 📱 Mobile App Version