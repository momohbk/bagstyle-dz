# BagStyle DZ - Fashion & Apparel E-Commerce

A full-featured fashion e-commerce website built with React, Node.js, Express, and MongoDB.
Focused on fashion & apparel for the Algerian market.

## Features

### Customer Features
- Browse fashion products by 12 categories
- Product variants (colors, sizes)
- Shopping cart with real-time delivery fee calculation
- Multi-language support (Arabic RTL, French, English)
- User registration & login (JWT authentication)
- Order tracking by order number
- Product reviews & ratings
- Wishlist
- Flash sales with countdown timers
- Bulk discounts & loyalty points
- Responsive design (mobile-first)

### Payment Methods
- Cash on Delivery (COD)
- Credit/Debit Card (Stripe)
- Bank Transfer
- Hybrid (deposit online + COD)

### Delivery
- All 58 Algerian wilayas with 4 delivery zones
- Free shipping for orders over 3000 DZD

### Admin Panel
- Dashboard with stats & low stock alerts
- Product management (CRUD)
- Order management with status updates
- Wilaya delivery zone management
- FAQ management (multi-language)
- Flash sale scheduler
- Sales reports with CSV export
- Loyalty points configuration

## Tech Stack

### Frontend
- React 18
- Tailwind CSS (via CDN)
- React Router v6
- Context API (Auth, Cart)
- Axios
- React Icons
- React Toastify

### Backend
- Node.js
- Express
- MongoDB + Mongoose
- JWT Authentication
- Stripe Integration
- Nodemailer

## Project Structure

```
bagstyle-dz/
├── backend/
│   ├── config/          # Database config
│   ├── controllers/     # Route handlers
│   ├── middleware/       # Auth middleware
│   ├── models/          # Mongoose models
│   ├── routes/          # Express routes
│   ├── seeds/           # Seed script
│   ├── utils/           # Utilities (email, token, etc.)
│   ├── .env             # Environment variables
│   ├── package.json
│   └── server.js        # Entry point
├── frontend/
│   ├── public/          # Static files
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── context/     # AuthContext, CartContext
│   │   ├── i18n/        # Translations (EN, FR, AR)
│   │   ├── pages/       # Page components
│   │   │   └── admin/   # Admin panel pages
│   │   └── utils/       # Axios instance
│   ├── package.json
│   └── vercel.json
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js 16+
- MongoDB (local or Atlas)

### 1. Clone the repository
```bash
git clone <repository-url>
cd bagstyle-dz
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create `.env` file in backend folder:
```env
MONGO_URI=mongodb://localhost:27017/bagstyle_dz
JWT_SECRET=your_jwt_secret_key_here
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
PORT=5000
CLIENT_URL=http://localhost:3000
```

### 3. Seed the Database
```bash
cd backend
node seeds/seed.js
```

### 4. Run Backend
```bash
cd backend
npm run dev
```
Backend runs on http://localhost:5000

### 5. Frontend Setup
```bash
cd frontend
npm install
npm start
```
Frontend runs on http://localhost:3000

## Design

- **Primary Color**: Violet (#7C3AED)
- **Accent Color**: Amber (#F59E0B)
- **Font**: Inter (Latin) / Cairo (Arabic RTL)
