
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const pool = require("./db");

console.log("SERVER POOL TYPE:", typeof pool);
console.log("SERVER POOL QUERY:", typeof pool.query);

const customerRoutes = require("./routes/customers");
const staffRoutes = require("./routes/staff");
const serviceTypeRoutes = require("./routes/serviceTypes");
const servicesRoutes = require("./routes/services");
const laundryOrderRoutes = require("./routes/laundryOrders");
const paymentRoutes = require("./routes/payments");

const app = express();

// Security headers
app.use(helmet());

// Limit repeated API requests
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Too many requests. Please try again later.",
  },
});

app.use(cors());
app.use(express.json());

// Apply rate limit to API routes
app.use("/api", apiLimiter);

// API routes
app.use("/api/customers", customerRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/service-types", serviceTypeRoutes);
app.use("/api/services", servicesRoutes);
app.use("/api/laundry-orders", (req, res, next) => {
  console.log("LAUNDRY ORDER REQUEST RECEIVED:", req.method, req.url);
  next();
}, laundryOrderRoutes);
app.use("/api/payments", paymentRoutes);

// Direct route checks
app.get("/api/laundry-orders/test-direct", (req, res) => {
  res.send("Direct Laundry Orders route is working!");
});

app.get("/api/services-direct-check", (req, res) => {
  res.send("Direct Services route is working!");
});

app.get("/api/service-types-check", (req, res) => {
  res.send("Service Type check is working!");
});

// Home route
app.get("/", (req, res) => {
  res.send("Laundry Shop Management System API is running!");
});

// Database connection test
app.get("/api/test-db", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.json({
      message: "Supabase database connected successfully!",
      time: result.rows[0].now,
    });
  } catch (error) {
    console.error("Database connection error:", error);

    res.status(500).json({
      message: "Database connection failed.",
      detail: error.message,
    });
  }
});

// LOCAL SERVER
if (require.main === module) {
  const PORT = process.env.PORT || 5000;

  const server = app.listen(PORT, "127.0.0.1", () => {
    console.log("SERVER ADDRESS:", server.address());
    console.log(`Server running on port ${PORT}`);
  });

  server.on("error", (error) => {
    console.error("SERVER ERROR:", error);
  });
}

// EXPORT EXPRESS APP FOR VERCEL
module.exports = app;