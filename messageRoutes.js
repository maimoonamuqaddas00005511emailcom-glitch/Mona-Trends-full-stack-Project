const express = require("express");
const Message = require("../models/Message");
const router = express.Router();

// Save a message sent from the contact page.
router.post("/", async (req, res, next) => {
  try {
    const { name, email, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ message: "Please fill in every field." });
    }
    const savedMessage = await Message.create({ name, email, message });
    res.status(201).json({ message: "Thank you! Your message has been sent.", savedMessage });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
