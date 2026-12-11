
const express = require("express");
const router = express.Router();
const pool = require("../db");


// TEST SERVICE TYPE ROUTE
router.get("/test", (req, res) => {
  res.send("Service Type route is working!");
});

// GET ALL SERVICE TYPES
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM service_type ORDER BY service_type_id ASC"
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Get service types error:", error);

    res.status(500).json({
      message: "Failed to fetch service types.",
      error: error.message
    });
  }
});

// ADD SERVICE TYPE
router.post("/", async (req, res) => {
  try {
    const { type_name } = req.body;

    if (!type_name || !type_name.trim()) {
      return res.status(400).json({
        message: "Service type name is required."
      });
    }

    const result = await pool.query(
      `INSERT INTO service_type (type_name)
       VALUES ($1)
       RETURNING *`,
      [type_name.trim()]
    );

    res.status(201).json(result.rows[0]);

  } catch (error) {
    console.error("Add service type error:", error);

    res.status(500).json({
      message: "Failed to add service type.",
      error: error.message
    });
  }
});

// DELETE SERVICE TYPE
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `DELETE FROM service_type
       WHERE service_type_id = $1
       RETURNING *`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Service type not found."
      });
    }

    res.json({
      message: "Service type deleted successfully.",
      data: result.rows[0]
    });

  } catch (error) {
    console.error("Delete service type error:", error);

    res.status(500).json({
      message: "Failed to delete service type. It may already be used by a service.",
      error: error.message
    });
  }
});

module.exports = router;
