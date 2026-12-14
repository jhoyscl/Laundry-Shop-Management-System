
const express = require("express");
const router = express.Router();
const pool = require("../db");

console.log("LAUNDRY ORDERS ROUTE LOADED");

// VALIDATE DATETIME-LOCAL VALUE
const isValidDateTime = (value) => {
  if (typeof value !== "string") return false;

  const match = value.match(
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/
  );

  if (!match) return false;

  const [year, month, day, hour, minute] =
    match.slice(1).map(Number);

  const date = new Date(
    Date.UTC(year, month - 1, day, hour, minute)
  );

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day &&
    date.getUTCHours() === hour &&
    date.getUTCMinutes() === minute
  );
};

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
    });
  }
});

// GET ITEMS BY ORDER ID
router.get("/:id/items", async (req, res) => {
  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        message: "Invalid laundry order ID."
      });
    }

    const result = await pool.query(`
      SELECT
        oi.*,
        sv.service_name
      FROM order_item oi
      LEFT JOIN service sv
        ON oi.service_id = sv.service_id
      WHERE oi.order_id = $1
      ORDER BY oi.item_no
    `, [orderId]);

    res.json(result.rows);

  } catch (error) {
    console.error("Get order items error:", error);

    res.status(500).json({
      message: "Failed to fetch order items."
    });
  }
});

// GET LAUNDRY ORDER BY ID
router.get("/:id", async (req, res) => {
  const orderId = Number(req.params.id);

  if (!Number.isInteger(orderId) || orderId <= 0) {
    return res.status(400).json({
      message: "Invalid laundry order ID."
    });
  }

  try {
    const result = await pool.query(
      "SELECT * FROM laundry_order WHERE order_id = $1",
      [orderId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Laundry order not found."
      });
    }

    return res.json(result.rows[0]);

  } catch (error) {
    console.error("GET LAUNDRY ORDER BY ID ERROR:", error);

    return res.status(500).json({
      message: "Failed to fetch laundry order."
    });
  }
});

// ADD LAUNDRY ORDER
router.post("/", async (req, res) => {
  let client;
  let transactionStarted = false;

  try {
    client = await pool.connect();

    const {
      customer_id,
      staff_id,
      due_date,
      status,
      notes,
      items
    } = req.body;

    // Validate customer and staff IDs
    const customerId = Number(customer_id);
    const staffId = Number(staff_id);

    if (
      !Number.isInteger(customerId) || customerId <= 0 ||
      !Number.isInteger(staffId) || staffId <= 0
    ) {
      return res.status(400).json({
        message: "Valid customer and staff IDs are required."
      });
    }
// Validate due date
const validDate = isValidDateTime(due_date);

    if (!validDate) {
      return res.status(400).json({
        message: "A valid due date is required."
      });
    }

    // Validate status
    const orderStatus = status || "Received";

    if (typeof orderStatus !== "string" || !orderStatus.trim()) {
      return res.status(400).json({
        message: "A valid order status is required."
      });
    }

    // Validate notes
    if (notes != null && typeof notes !== "string") {
      return res.status(400).json({
        message: "Notes must be text."
      });
    }

    // Validate items
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        message: "At least one order item is required."
      });
    }

    // Validate every item before saving anything
    const validatedItems = [];

    for (const item of items) {
      if (!item || typeof item !== "object") {
        return res.status(400).json({
          message: "Invalid order item."
        });
      }

      const serviceId = Number(item.service_id);
      const quantity = Number(item.quantity);
      const unitPrice = Number(item.unit_price);

      const weight =
        item.weight_kg == null || item.weight_kg === ""
          ? null
          : Number(item.weight_kg);

      if (
        !Number.isInteger(serviceId) || serviceId <= 0 ||
        !Number.isFinite(quantity) || quantity <= 0 ||
        !Number.isFinite(unitPrice) || unitPrice < 0 ||
        (weight !== null &&
          (!Number.isFinite(weight) || weight <= 0))
      ) {
        return res.status(400).json({
          message: "Invalid service, quantity, price, or weight."
        });
      }

      validatedItems.push({
        serviceId,
        quantity,
        unitPrice,
        weight
      });
    }

    // Start transaction only after validation
    await client.query("BEGIN");
    transactionStarted = true;

    const orderResult = await client.query(`
      INSERT INTO laundry_order
        (customer_id, staff_id, due_date, status, notes)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `, [
      customerId,
      staffId,
      due_date,
      orderStatus,
      notes || null
    ]);

    const order = orderResult.rows[0];

    for (let i = 0; i < validatedItems.length; i++) {
      const item = validatedItems[i];
      const subtotal = item.quantity * item.unitPrice;

      await client.query(`
        INSERT INTO order_item
          (order_id, item_no, service_id, quantity, weight_kg, unit_price, subtotal)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
      `, [
        order.order_id,
        i + 1,
        item.serviceId,
        item.quantity,
        item.weight,
        item.unitPrice,
        subtotal
      ]);
    }

    await client.query("COMMIT");
transactionStarted = false;

res.status(201).json({
  message: "Laundry order added successfully.",
  data: order
});

} catch (error) {
  if (client && transactionStarted) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      console.error("Rollback error:", rollbackError);
    }
  }

  console.error("Add laundry order error:", error);

  res.status(500).json({
    message: "Failed to add laundry order."
  });


  } finally {
    if (client) {
      client.release();
    }
  }
});

// UPDATE LAUNDRY ORDER
router.put("/:id", async (req, res) => {
  try {
    const orderId = Number(req.params.id);

    const {
      customer_id,
      staff_id,
      due_date,
      status,
      notes
    } = req.body;

    // Validate order ID
    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        message: "Invalid laundry order ID."
      });
    }

    // Validate customer and staff IDs
    const customerId = Number(customer_id);
    const staffId = Number(staff_id);

    if (
      !Number.isInteger(customerId) || customerId <= 0 ||
      !Number.isInteger(staffId) || staffId <= 0
    ) {
      return res.status(400).json({
        message: "Valid customer and staff IDs are required."
      });
    }

// Validate due date
const validDate = isValidDateTime(due_date);

    if (!validDate) {
      return res.status(400).json({
        message: "A valid due date is required."
      });
    }

    // Validate status
    if (typeof status !== "string" || !status.trim()) {
      return res.status(400).json({
        message: "A valid order status is required."
      });
    }

    // Validate notes
    if (notes != null && typeof notes !== "string") {
      return res.status(400).json({
        message: "Notes must be text."
      });
    }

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
      customerId,
      staffId,
      due_date,
      status.trim(),
      notes || null,
      orderId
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
      message: "Failed to update laundry order."
    });
  }
});

// DELETE LAUNDRY ORDER
router.delete("/:id", async (req, res) => {
  const orderId = Number(req.params.id);

  if (!Number.isInteger(orderId) || orderId <= 0) {
    return res.status(400).json({
      message: "Invalid laundry order ID."
    });
  }

  try {
    const result = await pool.query(
      "DELETE FROM laundry_order WHERE order_id = $1 RETURNING *",
      [orderId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Laundry order not found."
      });
    }

    return res.json({
      message: "Laundry order deleted successfully."
    });

  } catch (error) {
    console.error("DELETE LAUNDRY ORDER ERROR:", error);

    return res.status(500).json({
      message: "Unable to delete laundry order."
    });
  }
});

module.exports = router;
