# 🍯 Honey CRM - Business Management System

A full-stack customer relationship and sales management system built for small honey businesses.

## Setup

1. **Install MongoDB** - Make sure MongoDB is running locally on port 27017 (or update `.env.local`)

2. **Install dependencies:**
   ```bash
   cd honey-crm
   npm install
   ```

3. **Configure environment** - Edit `.env.local`:
   ```
   MONGODB_URI=mongodb://localhost:27017/honey-crm
   NEXTAUTH_SECRET=your-secret-key-change-this
   NEXTAUTH_URL=http://localhost:3000
   ADMIN_EMAIL=admin@honeycrm.com
   ADMIN_PASSWORD=admin123
   ```

4. **Start the app:**
   ```bash
   npm run dev
   ```

5. **Seed the database** - Visit or POST to:
   ```
   http://localhost:3000/api/seed
   ```
   This creates the admin user and default categories (Honey, Mustard Oil, Ghee, Black Seed Oil).

6. **Login** at `http://localhost:3000/login` with your admin credentials.

## Features

- Dashboard with stats, alerts, and recent activity
- Customer CRUD with search, district filter, and Excel import
- Customer profiles with purchase history and favorite products
- Product & stock management with auto-reduce on sales
- Sales entry with customer search, multi-item, discount
- Follow-up system (15-day, 30-day, frequent buyer reminders)
- Reports: Sales, Products, Customers, Location, Business Insights
- Export to Excel/CSV
- WhatsApp integration (opens chat via mobile number)
- Mobile responsive, dark mode ready
