const express = require("express");
const Product = require("../models/Product");
const router = express.Router();

// Get all products. Optional category filter: /api/products?category=Bags
router.get("/", async (req, res, next) => {
  try {
    const filter = req.query.category && req.query.category !== "All"
      ? { category: req.query.category }
      : {};
    const products = await Product.find(filter).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    next(error);
  }
});

// Get one product by its MongoDB ID.
router.get("/:id", async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found." });
    res.json(product);
  } catch (error) {
    next(error);
  }
});

// Add a product for the seller demo.
router.post("/", async (req, res, next) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
