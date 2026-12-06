~require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const Product = require("./models/Product");
const productRoutes = require("./routes/productRoutes");
const orderRoutes = require("./routes/orderRoutes");
const messageRoutes = require("./routes/messageRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 5000;

// Allow the frontend to call this backend.
app.use(cors());
app.use(express.json());

// Connect the backend to MongoDB.
mongoose.connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/monaTrendsDB")
  .then(async () => {
    console.log("MongoDB connected.");

    // Add starter products only when the products collection is empty.
    const count = await Product.countDocuments();
    if (count === 0) {
      await Product.insertMany([
        {
          name: "The Evening Edit Dress", category: "Dresses", price: 5490, oldPrice: 6990,
          image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85",
          description: "An elegant statement dress for special evenings.", badge: "BESTSELLER"
        },
        {
          name: "Classic Structured Handbag", category: "Bags", price: 3290, oldPrice: 3990,
          image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85",
          description: "A timeless everyday bag with a polished finish.", badge: "POPULAR"
        },
        {
          name: "Sculpted Evening Heels", category: "Heels", price: 4190, oldPrice: 4990,
          image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=85",
          description: "Dressy heels designed to complete your look.", badge: "NEW"
        },
        {
          name: "Everyday Minimal Sneakers", category: "Sneakers", price: 3790, oldPrice: 0,
          image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
          description: "A versatile pair for relaxed everyday styling.", badge: "NEW"
        },
        {
          name: "Soft Neutral Sandals", category: "Sandals", price: 2490, oldPrice: 2990,
          image: "https://images.unsplash.com/photo-1562273138-f46be4ebdf33?auto=format&fit=crop&w=900&q=85",
          description: "Easy-to-style sandals for casual days.", badge: "SALE"
        },
        {
          name: "City Ankle Boots", category: "Boots", price: 4890, oldPrice: 5590,
          image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=900&q=85",
          description: "A confident finishing touch for your outfit.", badge: "TRENDING"
        }
      ]);
      console.log("Sample products added.");
    }
  })
  .catch((error) => console.error("MongoDB connection error:", error.message));

// A simple health check.
app.get("/", (req, res) => res.send("Mona Trends API is running."));

// Connect API route files.
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/messages", messageRoutes);

// Handle errors in one place.
app.use(errorHandler);

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
