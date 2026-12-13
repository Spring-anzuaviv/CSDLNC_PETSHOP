# PetShop – Pet Store Chain Management System

A course project for **Advanced Database Systems (CSDLNC)**. The system manages a multi-branch chain of pet stores and clinics: appointment booking, examinations and prescriptions, vaccination (single doses or packages), product sales, invoicing, loyalty points and membership tiers, and revenue reporting per branch and for the whole company.

The full project report is at [`doc/báo cáo đồ án petshop.pdf`](doc/b%C3%A1o%20c%C3%A1o%20%C4%91%E1%BB%93%20%C3%A1n%20petshop.pdf).

## Tech Stack

| Component | Technology |
|---|---|
| Frontend | Next.js 16, React 19, Tailwind CSS 4, Radix UI (shadcn/ui), Recharts, React Hook Form + Zod |
| Backend | Node.js (ES Modules), Express 5, `mssql`, `bcrypt`, `jsonwebtoken`, `dotenv`, `cors` |
| Database | Microsoft SQL Server (T-SQL: tables, stored procedures, triggers, indexes) |
| Authentication | JWT (expires after 24 hours), role-based access |

## Project Structure

```
CSDLNC_PETSHOP/
├── backend/
│   ├── server.js            # Express setup and route mounting (default port 5000)
│   ├── db.js                # SQL Server connection pool
│   ├── controllers/         # Business logic, calls stored procedures / queries
│   ├── routes/              # API definitions grouped by feature
│   └── middleware/          # authMiddleware (JWT), roleMiddleware (authorization)
├── frontend/
│   ├── app/                 # Main page, layout, global CSS
│   ├── components/
│   │   ├── auth/            # Login
│   │   ├── dashboard/       # One dashboard per role
│   │   ├── customer/        # Customer features
│   │   ├── receptionist/    # Receptionist / sales features
│   │   ├── manager/         # Branch manager features
│   │   ├── director/        # Director features
│   │   ├── common/, layout/ # Shared components
│   │   └── ui/              # UI primitives (shadcn/ui)
│   └── lib/                 # Login API calls, utilities
├── sql/
│   ├── petshop_database.sql   # Creates the PetShop database and tables
│   ├── petshop_procedure.sql  # Stored procedures
│   ├── petshop_trigger.sql    # Triggers
│   └── petshop_index.sql      # Indexes
├── doc/                     # Project report (PDF)
└── commands.txt             # Quick notes on running the app and configuring SQL Server
```

## User Roles

The role is determined at login, based on whether the account belongs to a customer or an employee, and on the employee's position in the database.

| Role | Position in DB | Main features |
|---|---|---|
| Customer (`customer`) | – | Update personal info, manage pets, book appointments, browse/buy products, register vaccine packages, view invoices and receipts, view membership card and loyalty points, submit reviews, view branch info |
| Receptionist / Sales (`receptionist`) | Tiếp tân - Bán hàng | Confirm/cancel appointments, look up customers and pets, create examination/vaccination/purchase tickets, activate tickets, create invoices, add loyalty points, search medicines, products and vaccines |
| Veterinarian (`veterinarian`) | Bác sĩ | Look up pets and medical history, update examination records, manage vaccination records, write prescriptions |
| Manager (`manager`) | Quản lý | Branch statistics, revenue by service / last 6 months, staff management, staff transfers, membership tier updates, gift vouchers |
| Director (`director`) | Giám đốc | Company-wide statistics, revenue by time range, update product/medicine/vaccine prices, transfer employees between branches |

## Database

The `PetShop` database (SQL Server) contains these main table groups:

- **Accounts and people**: `TAIKHOAN`, `KHACHHANG`, `NHANVIEN`, `THEHOIVIEN` (tiers: Basic / Loyal / VIP), `THUCUNG`
- **Branches and inventory**: `CHINHANH`, `SANPHAM_CHINHANH`, `THUOC_CHINHANH`, `VACXIN_CHINHANH`
- **Catalog**: `SANPHAM`, `THUOC`, `VACXIN`, `GOITIEMPHONG`, `GOITIEM_VACXIN`
- **Price history**: `LSGIASANPHAM`, `LSGIATHUOC`, `LSGIAVACXIN`
- Plus the business tables for appointments, examination/vaccination/purchase tickets, prescriptions and invoices (see `sql/petshop_database.sql`)

Login calls the stored procedure `sp_TaiKhoan_GetLoginInfo`, so the procedure script must be run before starting the backend.

## Getting Started

### Requirements

- Node.js 18 or later
- Microsoft SQL Server (with SQL Server Management Studio)

### 1. Create the database

Open SSMS and run the files in `sql/` in this order:

1. `petshop_database.sql`
2. `petshop_procedure.sql`
3. `petshop_trigger.sql`
4. `petshop_index.sql`

> ⚠️ `petshop_database.sql` **drops the `PetShop` database if it already exists** and recreates it.

### 2. Configure SQL Server

The backend connects over TCP/IP using SQL Server Authentication, so you need to:

1. **Create a login**: SSMS → Security → Logins → New Login. On the *General* tab choose *SQL Server Authentication* and set a username and password. On *Server Roles* select `dbcreator`, `sysadmin`, `public`. On *User Mapping* select the `PetShop` database and grant permissions.
2. **Enable TCP/IP**: SQL Server Configuration Manager → SQL Server Network Configuration → Protocols for MSSQLSERVER → enable *TCP/IP*. In the *IP Addresses* tab, under *IPAll*, set *TCP Port* to `1433`.
3. **Open the firewall port** (run CMD as Administrator):
   ```
   netsh advfirewall firewall add rule name="SQL Server" dir=in action=allow protocol=TCP localport=1433
   ```
4. **Restart** the `MSSQLSERVER` service in Services.

Screenshots for these steps: `image.png`, `image_1.png`, `image_2.png`.

### 3. Run the backend

Create `backend/.env`:

```env
DB_SERVER=<your SQL Server name>
DB_DATABASE=PetShop
DB_USERNAME=<your SQL Server username>
DB_PASSWORD=<your SQL Server password>
DB_PORT=1433

JWT_SECRET=<your secret string>
PORT=5000
```

Install and run:

```bash
cd backend
npm install
npm install jsonwebtoken   # used in the code but not declared in package.json
node server.js             # or: npm run dev (uses nodemon)
```

The API runs at `http://localhost:5000`.

### 4. Run the frontend

Create `frontend/.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
```

Install and run:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000` and sign in with an existing account from the `TAIKHOAN` table (status *Hoạt động*, i.e. active).

## API

All endpoints start with `/api`. Most require the header `Authorization: Bearer <token>` (the token is returned at login).

| Prefix | Description |
|---|---|
| `/api/auth` | Login (`POST /login`), current user (`GET /me`), logout (`POST /logout`) |
| `/api/customers` | Customer profile, pets, appointments, reviews and dashboard stats |
| `/api/appointments` | Doctors by branch, doctor schedule, create appointment |
| `/api/reception` | Receptionist workflow: pending appointments, customer/ticket lookup, create and activate tickets, create invoices |
| `/api/doctor` | Veterinarian workflow: medical history, examination records, vaccination records, prescriptions |
| `/api/branches` | Branch statistics, revenue, employees, inventory; membership tier updates; gift vouchers |
| `/api/company` | Company-wide statistics, revenue by time range, price updates, employee transfers |
| `/api/products` | Search, details and purchase registration for products |
| `/api/vaccine-packages` | Search, details, package registration, and a customer's packages |
| `/api/invoices`, `/api/receipts` | Invoices and receipts |
| `/api/membership` | Membership card info (`GET /customer/:id`) |

## Notes

- `backend/debug_invoice.js` and the `POST /api/debug/body` route are for debugging only and should be removed in production.
- Never commit your `.env` file, and use a long, random `JWT_SECRET` of your own.
