# Grandma's Pickles - E-commerce Platform

A responsive, SEO-friendly e-commerce platform for selling authentic pickles and homemade foods. Built with Node.js, Express, SQLite, and Vanilla HTML/CSS/JS.

## Features
- **Storefront**: Responsive landing page, product categories, and product details.
- **Shopping Cart**: LocalStorage-based cart with server-side order processing.
- **User Accounts**: Register, Login, and Order History.
- **Admin Panel**: Manage products (CRUD) and view orders.
- **Checkout**: Integrated with Razorpay/Stripe (Mock/Sandbox).
- **Security**: JWT authentication, bcrypt password hashing.

## Tech Stack
- **Frontend**: HTML5, CSS3 (BEM), Vanilla JavaScript.
- **Backend**: Node.js, Express.js.
- **Database**: SQLite.
- **Authentication**: JWT & Bcrypt.

## Setup & Installation

1.  **Clone the repository**
    ```bash
    git clone <repository-url>
    cd my-website
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Environment Variables**
    Create a `.env` file in the root directory (optional, defaults provided in code):
    ```env
    PORT=3000
    JWT_SECRET=your_super_secret_key
    ```

4.  **Seed Database**
    Populate the database with sample products and users:
    ```bash
    node src/models/seed.js
    ```

5.  **Run the Server**
    ```bash
    node src/app.js
    ```
    The server will start at `http://localhost:3000`.
## Usage

### User Accounts
- **User Login**: `user@example.com` / `user123`
- **Admin Login**: `admin@pickle.com` / `admin123`

### Admin Panel
- Access API endpoints via Postman or similar tools for now (UI is minimal).
- **Add Product**: POST `/api/products` (requires Admin Token)
- **View Orders**: GET `/api/orders/admin` (requires Admin Token)

## Deployment
- **VPS/Railway/Heroku**:
    - Ensure `node` and `npm` are installed.
    - Run `npm install --production`.
    - Set `NODE_ENV=production`.
    - Use a process manager like `pm2` to keep the server running.
    - For persistent data on cloud platforms (like Heroku), migrate from SQLite to PostgreSQL.

## API Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/products` - List all products
- `GET /api/products/:id` - Get product details
- `POST /api/orders/checkout` - Place an order
- `GET /api/orders/my-orders` - Get user order history

## License
ISC
