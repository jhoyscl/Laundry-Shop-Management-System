
const express = require("express");
const router = express.Router();
const pool = require("../db");

// TEST PAYMENT ROUTE
router.get("/test", (req, res) => {
  res.send("Payments route is working!");
});

// GET ALL PAYMENTS
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        p.*,
        lo.order_id,
        c.full_name AS customer_name
      FROM payment p
      LEFT JOIN laundry_order lo
        ON p.order_id = lo.order_id
      LEFT JOIN customer c
        ON lo.customer_id = c.customer_id
      ORDER BY p.payment_id DESC
    `);

    res.json(result.rows);

  } catch (error) {
    console.error("Fetch payments error:", error);

    res.status(500).json({
      message: "Failed to fetch payments."
    });
  }
});

// ADD PAYMENT
router.post("/", async (req, res) => {
  try {
    const { order_id, amount, payment_method } = req.body;

    const orderId = Number(order_id);
    const paymentAmount = Number(amount);

    // VALIDATE PAYMENT DETAILS
    if (
      !Number.isInteger(orderId) ||
      orderId <= 0 ||
      !Number.isFinite(paymentAmount) ||
      paymentAmount <= 0 ||
      typeof payment_method !== "string" ||
      !payment_method.trim()
    ) {
      return res.status(400).json({
        message: "Please provide a valid order, amount, and payment method."
      });
    }

    // CHECK IF LAUNDRY ORDER EXISTS
    const orderCheck = await pool.query(
      "SELECT order_id FROM laundry_order WHERE order_id = $1",
      [orderId]
    );

    if (orderCheck.rows.length === 0) {
      return res.status(404).json({
        message: "Laundry order not found."
      });
    }

    // INSERT PAYMENT
    const result = await pool.query(
      `INSERT INTO payment (order_id, amount, payment_method)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [orderId, paymentAmount, payment_method.trim()]
    );

    res.status(201).json({
      message: "Payment added successfully!",
      data: result.rows[0]
    });

  } catch (error) {
    console.error("Add payment error:", error);

    res.status(500).json({
      message: "Failed to add payment."
    });
  }
});

module.exports = router;
