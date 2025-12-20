const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const User = require("../models/User");
const Area = require("../models/Area");

// Get logged-in user details + area name
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password")
      .populate("area", "name description");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/all-areas-users", auth, async (req, res) => {
  try {
    const users = await User.find()
      .populate("area", "name")
      .select("name email phone area ppaNo");

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Server Error" });
  }
});

// Get other users in same area (for user dashboard)
router.get("/my-area-users", auth, async (req, res) => {
  try {
    if (!req.user.area)
      return res.status(400).json({ message: "No area assigned to you yet" });

    const users = await User.find({ area: req.user.area })
      .select("name email phone ppaNo")
      .lean();

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
