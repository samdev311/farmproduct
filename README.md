# Online Farm Products Management System
**Twihaze Mu Biribwa Cooperative — Rulindo District, Cyinzuzi Sector**

Welcome to the full-stack digital solution for the **Twihaze Mu Biribwa Cooperative**, designed to modernize agricultural trade, cataloging, sales calculations, invoice prints, and shipment dispatches. The system eliminates manual transaction delays, data losses, and shipping tracking errors.

---

## 🚀 How Task Requirements Are Met

### 📊 Task 1: Database Design & Normalization
- **Third Normal Form (3NF)**: Structured database schemas inside `backend/schema.sql` eliminate redundancy:
  - **1NF**: Atomic values; dynamic multiple-product line items are structured in a separate `order_items` junction table rather than raw strings in `orders`.
  - **2NF**: Fully functional dependencies; product attributes are segregated into `products` and referenced by FK.
  - **3NF**: No transitive dependencies; customer metadata is stored in `customers`, and orders only save `customer_id`.
- **Entity Relationship Diagram (ERD)**: Built and modeled inside the `database_design.md` document using Mermaid diagram charts.
- **Primary & Foreign Keys**: Programmatically bound for users, products, customers, orders, order items, and deliveries.

### 🌾 Task 2: Product Module
- **CRUD Operations**: Complete creation, reading, updating, and deletion of agricultural items (Maize, Potatoes, Beans, etc.).
- **Image Uploads**: Handled through a customized file-type filter upload middleware powered by `multer` (saving to `backend/uploads/` and serving statically).
- **Search Functionality**: A real-time product search bar enables swift filtering by name or description.
- **Low Stock Warn**: Integrates warning panels alerting staff when any commodity falls below 10 kg.

### 👥 Task 3: Customer Module
- **CRUD Operations**: Operators can add new customers, edit credentials, search, and delete buyers from the interactive registry.

### 🛒 Task 4: Order System & Invoice Generation
- **Dynamic Placement**: Interactive sales form enables adding product lines dynamically.
- **Stock Limit & Price Checks**: Automatically loads current prices and locks input to max available kilograms.
- **Auto Total Calculation**: Computes live sub-totals and order grand totals instantaneously.
- **Invoice Generation**: Formulates custom invoices containing Cooperative branding (Rulindo, Cyinzuzi), customer address fields, product list breakdowns, authorized signature slots, and an instantaneous **Print** trigger utilizing system stylesheet filters.

### 🚚 Task 5: Delivery Tracking
- **Dispatches Tracking**: Tracks deliveries under four states (`Pending`, `In Transit`, `Delivered`, `Failed`) with details about drivers (name, phone) and destinations.
- **Auto Delivery Date**: Marking a shipment as `Delivered` automatically logs the current exact time as the finished delivery timestamp.

### 🔒 Task 6: Authentication & Security
- **Bcrypt Hashing**: Customer credentials and passwords are hashed using salted Bcrypt before SQL insertion.
- **JWT Protection**: Secured routes utilize stateless JSON Web Token handshakes inside `Authorization: Bearer <Token>` headers.
- **Session Control**: Session states are verified on mount. Unauthorized route redirections protect sensitive panels.

### 📈 Task 7: Dashboard Metrics & Reports
- **Visual Performance**: Home dashboard displays live sales figures, inventory stock weight (128 kg), and pending deliveries (12 awaiting dispatches) mapped to look exactly like the target paper printout.
- **SVG Charts**: Features dynamic monthly sales indicators and stock composition charts.
- **Printable Statements**: Features structured printable statements with one click.

### 📱 Task 8: UI/UX & Responsiveness
- **Premium Aesthetics**: Styled in deep forest green and organic green colors, with clean font pairings (Plus Jakarta Sans), responsive sidebar layouts, glassmorphic login overlays, and smooth transition hover triggers.

---

## 🛠️ Step-by-Step Installation & Booting

### 1. Database Setup (MySQL)
The Node.js Express backend features an **Auto-Bootstrapper** that automatically connects to your local MySQL server, creates the `form_product_db` database, sets up the tables, and seeds the sample metrics *on the very first run*!

If you prefer to load it manually:
1. Start **XAMPP / WampServer** and open **phpMyAdmin**.
2. Create a database named `form_product_db`.
3. Import the `backend/schema.sql` file.

### 2. Startup Backend API
1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Verify `.env` file credentials match your SQL database (default settings are geared for XAMPP `root` / blank password).
3. Start the Node API:
   ```bash
   npm start
   ```
   *The server will boot on port `5000`.*

### 3. Startup Frontend UI
1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Start the Vite development bundle:
   ```bash
   npm run dev
   ```
   *The React UI will launch, usually on http://localhost:5173.*

---

## 🔑 Default Login Credentials
- **Email:** `admin@twihaze.org`
- **Password:** `admin123`
- **Role:** `Admin`
