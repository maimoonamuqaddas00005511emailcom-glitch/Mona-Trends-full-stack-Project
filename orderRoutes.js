const express = require("express");
const Order = require("../models/Order");
const router = express.Router();

// Save a customer's order.
router.post("/", async (req, res, next) => {
  try {
    const { customerName, phone, address, items, total } = req.body;
    if (!customerName || !phone || !address || !Array.isArray(items) || !items.length) {
      return res.status(400).json({ message: "Please complete all checkout details." });
    }
    const order = await Order.create({ customerName, phone, address, items, total });
    res.status(201).json({ message: "Your order has been received!", order });
  } catch (error) {
    next(error);
  }
});

// Seller demo: view saved orders.
router.get("/", async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
