# 🛒 SuperMart – Supermarket E-Commerce Platform

A modern, responsive, full-stack supermarket e-commerce platform designed to provide customers with a seamless online grocery shopping experience. SuperMart allows customers to browse products, select their preferred supermarket, manage shopping carts, and place orders conveniently online.

## 🚀 Project Overview

SuperMart is built to demonstrate a complete online supermarket shopping experience with a premium user interface and a scalable backend architecture.

The platform supports multiple supermarkets with centralized product pricing and inventory management, ensuring consistent product availability and pricing across all participating stores.

## ✨ Key Features

### 🏬 Supermarket Selection
- Select a preferred supermarket.
- View and switch between available supermarkets.
- Dynamic homepage banners based on the selected supermarket.

### 🛍️ Product Management
- Browse products by categories and subcategories.
- View product details, images, and pricing.
- Display MRP, selling price, and discount information.
- Centralized product and inventory management.

### 🛒 Shopping Cart
- Add and remove products.
- Update product quantities.
- View cart subtotal and delivery charges.
- Persistent cart experience for authenticated customers.

### 🔐 Authentication
- Phone number-based OTP authentication.
- Automatic account creation for new customers.
- JWT-based authentication.
- Persistent customer login sessions.

### 📦 Checkout & Orders
- Manage delivery addresses.
- Secure checkout for authenticated customers.
- Cash on Delivery (COD) payment support.
- View order details and order history.
- Track order status.

## 🛠️ Technology Stack

### Frontend
- Next.js
- React.js
- TypeScript
- Tailwind CSS
- Framer Motion
- Lucide React

### Backend
- Python
- Django
- Django REST Framework
- Django REST Framework Simple JWT

### Database
- MySQL

### Development Tools
- Git & GitHub
- VS Code
- Postman

## 📁 Project Structure

```text
SuperMart/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── app/
│       ├── components/
│       ├── context/
│       ├── lib/
│       └── types/
│
├── backend/
│   ├── catalog/
│   ├── customers/
│   ├── supermarkets/
│   ├── cart/
│   ├── orders/
│   ├── manage.py
│   └── requirements.txt
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone <your-github-repository-url>
cd SuperMart
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

```text
http://localhost:3000
```

### 3. Backend Setup

Open another terminal:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment.

**Windows PowerShell:**

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your database and environment variables in the backend settings.

Run migrations:

```bash
python manage.py makemigrations
python manage.py migrate
```

Start the Django development server:

```bash
python manage.py runserver
```

Backend runs at:

```text
http://127.0.0.1:8000
```

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/home/` | Homepage data |
| GET | `/api/store-products/` | Store product listing |
| GET | `/api/auth/profile/` | Customer profile |
| POST | `/api/auth/send-otp/` | Send login OTP |
| POST | `/api/auth/verify-otp/` | Verify OTP |
| GET | `/api/cart/` | Retrieve shopping cart |
| POST | `/api/cart/add/` | Add product to cart |
| GET | `/api/auth/addresses/` | Retrieve customer addresses |
| POST | `/api/orders/checkout/` | Place an order |
| GET | `/api/orders/my-orders/` | Retrieve customer orders |

## 🏗️ Core Architecture

- **Multi-supermarket support:** Customers can choose their preferred supermarket.
- **Centralized product management:** All supermarkets share common product prices and stock quantities.
- **Category hierarchy:** Supports groups, categories, and subcategories.
- **REST API architecture:** Frontend and backend communicate through Django REST Framework APIs.
- **Authentication:** Protected customer operations use JWT authentication.
- **Order management:** Orders store product and pricing snapshots for reliable order records.

## 🔮 Future Enhancements

- Online payment gateway integration.
- Real-time order tracking.
- SMS OTP integration.
- Product reviews and ratings.
- Wishlist functionality.
- Advanced product search and filtering.
- Admin dashboard and sales analytics.
- Delivery management system.

## 👩‍💻 Development

SuperMart is being developed as a full-stack supermarket e-commerce solution, with a focus on responsive design, reusable components, API integration, centralized inventory management, and scalable backend architecture.

## 📄 License

This project is developed as a supermarket e-commerce demonstration platform.
