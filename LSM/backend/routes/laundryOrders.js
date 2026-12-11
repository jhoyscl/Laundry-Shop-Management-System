
const express = require("express");
const router = express.Router();
const pool = require("../db");

console.log("LAUNDRY ORDERS ROUTE LOADED");

// TEST ROUTE
router.get("/test", (req, res) => {
  res.send("Laundry Orders route is working!");
});

// GET ALL LAUNDRY ORDERS
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        lo.*,
        c.full_name AS customer_name,
        s.full_name AS staff_name,
        COALESCE(items.total, 0) AS total,
        COALESCE(payments.paid, 0) AS paid,
        COALESCE(items.total, 0) - COALESCE(payments.paid, 0) AS balance
      FROM laundry_order lo
      LEFT JOIN customer c
        ON lo.customer_id = c.customer_id
      LEFT JOIN staff s
        ON lo.staff_id = s.staff_id
      LEFT JOIN (
        SELECT order_id, SUM(subtotal) AS total
        FROM order_item
        GROUP BY order_id
      ) items ON lo.order_id = items.order_id
      LEFT JOIN (
        SELECT order_id, SUM(amount) AS paid
        FROM payment
        GROUP BY order_id
      ) payments ON lo.order_id = payments.order_id
      ORDER BY lo.order_id DESC
    `);

    res.json(result.rows);

  } catch (error) {
    console.error("Get laundry orders error:", error);

    res.status(500).json({
      message: "Failed to fetch laundry orders.",
      error: error.message
    });
  }
});

// GET ALL ORDER ITEMS
router.get("/items", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        oi.*,
        sv.service_name
      FROM order_item oi
      LEFT JOIN service sv
        ON oi.service_id = sv.service_id
      ORDER BY oi.order_id, oi.item_no
    `);

    res.json(result.rows);

  } catch (error) {
    console.error("Get order items error:", error);

    res.status(500).json({
      message: "Failed to fetch order items.",
      error: error.message
    });
  }
});

// GET ITEMS BY ORDER ID
router.get("/:id/items", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      SELECT
        oi.*,
        sv.service_name
      FROM order_item oi
      LEFT JOIN service sv
        ON oi.service_id = sv.service_id
      WHERE oi.order_id = $1
      ORDER BY oi.item_no
    `, [id]);

    res.json(result.rows);

  } catch (error) {
    console.error("Get order items error:", error);

    res.status(500).json({
      message: "Failed to fetch order items.",
      error: error.message
    });
  }
});

// ADD LAUNDRY ORDER
router.post("/", async (req, res) => {
  const client = await pool.connect();

  try {
    const {
      customer_id,
      staff_id,
      due_date,
      status,
      notes,
      items
    } = req.body;

    if (!customer_id || !staff_id || !due_date || !items?.length) {
      return res.status(400).json({
        message: "Customer, staff, due date, and items are required."
      });
    }

    await client.query("BEGIN");

    const orderResult = await client.query(`
      INSERT INTO laundry_order
        (customer_id, staff_id, due_date, status, notes)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `, [
      customer_id,
      staff_id,
      due_date,
      status || "Received",
      notes || null
    ]);

    const order = orderResult.rows[0];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];

      const quantity = Number(item.quantity);
      const unitPrice = Number(item.unit_price);
      const weight = item.weight_kg == null || item.weight_kg === ""
        ? null
        : Number(item.weight_kg);

      if (
        !item.service_id ||
        !Number.isFinite(quantity) ||
        quantity <= 0 ||
        !Number.isFinite(unitPrice) ||
        unitPrice < 0 ||
        (weight !== null && (!Number.isFinite(weight) || weight <= 0))
      ) {
        throw new Error("Invalid order item details.");
      }

      const subtotal = quantity * unitPrice;

      await client.query(`
        INSERT INTO order_item
          (order_id, item_no, service_id, quantity, weight_kg, unit_price, subtotal)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [
        order.order_id,
        i + 1,
        item.service_id,
        quantity,
        weight,
        unitPrice,
        subtotal
      ]);
    }

    await client.query("COMMIT");

    res.status(201).json({
      message: "Laundry order added successfully.",
      data: order
    });

  } catch (error) {
    await client.query("ROLLBACK");

    console.error("Add laundry order error:", error);

    res.status(500).json({
      message: "Failed to add laundry order.",
      error: error.message
    });

  } finally {
    client.release();
  }
});

// UPDATE LAUNDRY ORDER
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const {
      customer_id,
      staff_id,
      due_date,
      status,
      notes
    } = req.body;

    const result = await pool.query(`
      UPDATE laundry_order
      SET
        customer_id = $1,
        staff_id = $2,
        due_date = $3,
        status = $4,
        notes = $5
      WHERE order_id = $6
      RETURNING *
    `, [
      customer_id,
      staff_id,
      due_date,
      status,
      notes || null,
      id
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Laundry order not found."
      });
    }

    res.json({
      message: "Laundry order updated successfully.",
      data: result.rows[0]
    });

  } catch (error) {
    console.error("Update laundry order error:", error);

    res.status(500).json({
      message: "Failed to update laundry order.",
      error: error.message
    });
  }
});

// DELETE LAUNDRY ORDER
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      DELETE FROM laundry_order
      WHERE order_id = $1
      RETURNING *
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Laundry order not found."
      });
    }

    res.json({
      message: "Laundry order deleted successfully.",
      data: result.rows[0]
    });

  } catch (error) {
    console.error("Delete laundry order error:", error);

    res.status(500).json({
      message: "Failed to delete laundry order.",
      error: error.message
    });
  }
});

module.exports = router;
