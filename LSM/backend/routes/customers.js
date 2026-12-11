
const express = require("express");
const router = express.Router();
const pool = require("../db");

// GET all customers
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM customer ORDER BY customer_id ASC"
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Get customers error:", error.message);
    res.status(500).json({ message: "Failed to fetch customers." });
  }
});

// POST new customer
router.post("/", async (req, res) => {
  try {
    const { full_name, phone, address } = req.body;

    const result = await pool.query(
      `INSERT INTO customer (full_name, phone, address)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [full_name, phone, address]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Add customer error:", error.message);
    res.status(500).json({ message: "Failed to add customer." });
  }
});

// PUT update customer
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { full_name, phone, address } = req.body;

    const result = await pool.query(
      `UPDATE customer
       SET full_name = $1, phone = $2, address = $3
       WHERE customer_id = $4
       RETURNING *`,
      [full_name, phone, address, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Customer not found." });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Update customer error:", error.message);
    res.status(500).json({ message: "Failed to update customer." });
  }
});

// DELETE customer
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "DELETE FROM customer WHERE customer_id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Customer not found." });
    }

    res.json({ message: "Customer deleted successfully." });
  } catch (error) {
    console.error("Delete customer error:", error.message);

    if (error.code === "23503") {
      return res.status(409).json({
        message: "Cannot delete this customer because they have existing laundry orders."
      });
    }

    res.status(500).json({ message: "Failed to delete customer." });
  }
});

module.exports = router;
