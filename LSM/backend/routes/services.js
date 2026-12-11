
const express = require("express");
const router = express.Router();
const pool = require("../db");

console.log("SERVICES ROUTE LOADED");

// TEST SERVICES ROUTE
router.get("/test", (req, res) => {
  res.send("Services route is working!");
});

// GET ALL SERVICES
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM service ORDER BY service_id ASC"
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Get services error:", error);

    res.status(500).json({
      message: "Failed to fetch services.",
      error: error.message
    });
  }
});

// UPDATE SERVICE PRICE
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { current_price } = req.body;

    if (
      current_price === undefined ||
      current_price === null ||
      current_price === "" ||
      !Number.isFinite(Number(current_price)) ||
      Number(current_price) < 0
    ) {
      return res.status(400).json({
        message: "Please provide a valid service price."
      });
    }

    const result = await pool.query(
      `UPDATE service
       SET current_price = $1
       WHERE service_id = $2
       RETURNING *`,
      [Number(current_price), id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Service not found."
      });
    }

    res.json({
      message: "Service price updated successfully!",
      service: result.rows[0]
    });
  } catch (error) {
    console.error("Update service price error:", error);

    res.status(500).json({
      message: "Failed to update service price.",
      error: error.message
    });
  }
});

module.exports = router;
