
const express = require("express");
const router = express.Router();
const pool = require("../db");

// GET all staff
router.get("/test", (req, res) => {
  res.send("Staff route is working!");
});

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM staff ORDER BY staff_id ASC"
    );
    res.json(result.rows);
  } catch (error) {
   console.error("Get staff error:", error);
    res.status(500).json({ message: "Failed to fetch staff." });
  }
});

// POST new staff
router.post("/", async (req, res) => {
  try {
    const { full_name, role, phone } = req.body;

    const allowedRoles = [
      "Cashier",
      "Laundry Attendant",
      "Manager"
    ];

    if (
      typeof full_name !== "string" ||
      !full_name.trim() ||
      typeof role !== "string" ||
      !allowedRoles.includes(role) ||
      typeof phone !== "string" ||
      !phone.trim()
    ) {
      return res.status(400).json({
        message: "Valid staff name, role, and phone are required."
      });
    }

    const result = await pool.query(
      `INSERT INTO staff (full_name, role, phone, is_active)
       VALUES ($1, $2, $3, TRUE)
       RETURNING *`,
      [full_name.trim(), role, phone.trim()]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Add staff error:", error);
    res.status(500).json({ message: "Failed to add staff." });
  }
});

// PUT update staff
router.put("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { full_name, role, phone, is_active } = req.body;

    const allowedRoles = [
      "Cashier",
      "Laundry Attendant",
      "Manager"
    ];

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid staff ID."
      });
    }

    if (
      typeof full_name !== "string" ||
      !full_name.trim() ||
      typeof role !== "string" ||
      !allowedRoles.includes(role) ||
      typeof phone !== "string" ||
      !phone.trim() ||
      typeof is_active !== "boolean"
    ) {
      return res.status(400).json({
        message: "Valid staff name, role, phone, and active status are required."
      });
    }

    const result = await pool.query(
      `UPDATE staff
       SET full_name = $1, role = $2, phone = $3, is_active = $4
       WHERE staff_id = $5
       RETURNING *`,
      [full_name.trim(), role, phone.trim(), is_active, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Staff not found." });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Update staff error:", error);
    res.status(500).json({ message: "Failed to update staff." });
  }
});


module.exports = router;
