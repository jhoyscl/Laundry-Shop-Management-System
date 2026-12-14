Laundry Shop Management System

Project Overview

The Laundry Shop Management System is a web-based application designed to help laundry shop staff manage daily operations. It provides a centralized system for handling customer records, staff information, services, laundry orders, and payments.

The system helps organize records, reduce manual work, and make laundry transactions easier to monitor.

 Live Application

Frontend:[https://laundry-shop-frontend.vercel.app/](https://laundry-shop-frontend.vercel.app/)
Backend API: [https://laundry-shop-backend.vercel.app](https://laundry-shop-backend.vercel.app)
Database: Supabase PostgreSQL

 Technologies Used

 Frontend

- React
- Vite
- JavaScript
- CSS
- React Router

 Backend

- Node.js
- Express.js
- PostgreSQL (`pg`)
- Helmet
- CORS
- Express Rate Limit

 Database and Deployment

- Supabase PostgreSQL
- Vercel
- GitHub

Main Features

1. Dashboard – Displays an overview of the laundry shop's records.
2. Customers– Manage customer information.
3. Staff – Manage staff records and roles.
4. Service Types – Manage service categories.
5. Services– View and update laundry services and prices.
6. Laundry Orders – Create, view, update, search, filter, and delete laundry orders.
7. Payments– View and record customer payments.

 Database Structure

The system uses Supabase PostgreSQL for its live application database.

The database contains these main tables:

| Table           | Purpose |
| `customer`      | Stores customer information. |
| `staff`         | Stores staff information and roles. |
| `service_type`  | Stores service categories. |
| `service`       | Stores available laundry services and prices. |
| `laundry_order` | Stores laundry order information. |
| `order_item`    | Stores the services included in each order. |
| `payment`       | Stores payment records for orders. |

SQL File

The `Database/LSMS.sql` file contains the original MySQL 8.x database script. It includes table creation, sample records, analytical queries, and indexing examples.

Important: This is an academic MySQL script. The deployed application uses Supabase PostgreSQL, so this MySQL script should not be executed against the live Supabase database.

 API Routes

The backend provides the following API endpoints:

| Feature         | Method | Endpoint                        | Purpose |
| Customers       | GET    | `/api/customers`                | Get all customers |
| Customers       | POST   | `/api/customers`                | Add a customer |
| Customers       | PUT    | `/api/customers/:id`            | Update a customer |
| Customers       | DELETE | `/api/customers/:id`            | Delete a customer |
| Staff           | GET    | `/api/staff`                    | Get all staff |
| Staff           | POST   | `/api/staff`                    | Add a staff member |
| Staff           | PUT    | `/api/staff/:id`                | Update a staff member |
| Service Types   | GET    | `/api/service-types`            | Get all service types |
| Service Types   | POST   | `/api/service-types`            | Add a service type |
| Service Types   | DELETE | `/api/service-types/:id`        | Delete a service type |
| Services        | GET    | `/api/services`                 | Get all services |
| Services        | PUT    | `/api/services/:id`             | Update a service |
| Laundry Orders  | GET    | `/api/laundry-orders`           | Get all laundry orders |
| Laundry Orders  | GET    | `/api/laundry-orders/:id`       | Get a specific order |
| Laundry Orders  | GET    | `/api/laundry-orders/items`     | Get order items |
| Laundry Orders  | GET    | `/api/laundry-orders/:id/items` | Get items for a specific order |
| Laundry Orders  | POST   | `/api/laundry-orders`           | Add a laundry order |
| Laundry Orders  | PUT    | `/api/laundry-orders/:id`       | Update a laundry order |
| Laundry Orders  | DELETE | `/api/laundry-orders/:id`       | Delete a laundry order |
| Payments        | GET    | `/api/payments`                 | Get all payments |
| Payments        | POST   | `/api/payments`                 | Record a payment |

 Database Connection Check

`GET /api/test-db` checks whether the backend can connect to the Supabase database.

Project Folder Structure
LSM/
│
├── backend/
│   ├── routes/
│   │   ├── customers.js
│   │   ├── laundryOrders.js
│   │   ├── payments.js
│   │   ├── services.js
│   │   ├── serviceTypes.js
│   │   └── staff.js
│   ├── .env.example
│   ├── db.js
│   ├── server.js
│   └── package.json
│
├── Database/
│   └── LSMS.sql
│
├── docs/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── Prototype/
│   ├── customers.html
│   ├── dashboard.html
│   ├── laundry-orders.html
│   ├── payments.html
│   ├── services.html
│   ├── service_type.html
│   ├── staff.html
│   └── style.css
│
└── readme.md

 Installation and Local Setup

 Requirements

- Node.js and npm
- Git
- Supabase PostgreSQL database
- Code editor such as Visual Studio Code

 1. Clone the Repository

```bash
git clone https://github.com/jhoyscl/Laundry-Shop-Management-System.git
cd Laundry-Shop-Management-System/LSM
```

 2. Set Up the Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder using `.env.example` as a guide.

Add your own database connection details:

```env
DATABASE_URL=your_supabase_postgresql_connection_string
PORT=5000
```

Start the backend:

```bash
npm start
```

The backend will run locally on:

`http://localhost:5000`

 3. Set Up the Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` folder:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

`http://localhost:5173`

 Environment Variables

| File   | Variable | Purpose        |
| Backend `.env`    | `DATABASE_URL` | Supabase PostgreSQL connection string |
| Backend `.env`    | `PORT`         | Backend server port |
| Frontend `.env`   | `VITE_API_URL` | Backend API address |

The `.env` files contain private configuration and should not be committed to GitHub. The `.env.example` files contain sample values for setup.

 Security and Validation

The system includes:

- Parameterized SQL queries to help prevent SQL injection.
- Server-side validation for submitted and updated records.
- Helmet security headers.
- API rate limiting.
- Environment variables for database credentials.
- Generic error messages for client responses.

 Deployment

The application is deployed using Vercel.

- The React frontend is deployed separately from the Express backend.
- The backend connects to the Supabase PostgreSQL database.
- The frontend uses `VITE_API_URL` to communicate with the deployed backend.

 Prototype

The `Prototype` folder contains the initial HTML and CSS design files created during the planning and prototyping stage.

The current application is built using React and Vite.

Screenshots

Screenshots of the completed application will be included in the project submission.

 Team Members and Responsibilities

 1. Kyla Perillo
Role: Frontend Development and Documentation**

Responsibilities:
- Helped develop and organize the frontend interface.
- Worked on the system's layout and page designs.
- Assisted in testing the system's features and user interface.
- Helped prepare project documentation and screenshots.

 2. Joyme Sical
Role: Backend Development and Database Management**

Responsibilities:
- Helped develop the backend API using Node.js and Express.
- Worked on database connection and data management using Supabase PostgreSQL.
- Implemented and checked API operations for the system.
- Assisted in testing, debugging, and deployment.

Both members collaborated in planning, developing, testing, and completing the Laundry Shop Management System.

Project Status

The Laundry Shop Management System has been deployed and tested. Its main pages and available add, view, edit, and delete operations have been checked using the live application.

 Academic Purpose

This project was developed as part of an academic requirement to apply database management, frontend development, backend development, API integration, and deployment concepts in a working web application.