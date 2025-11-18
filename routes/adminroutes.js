const express = require("express");
const router = express.Router();

// Middlewares
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");

// Models
const User = require("../models/User");
const Area = require("../models/Area");

/* --------------------------
   CREATE AREA
--------------------------- */
router.post("/areas", auth, admin, async (req, res) => {
  try {
    const { name, description } = req.body;
    const area = await Area.create({ name, description });
    res.json(area);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* --------------------------
   ADMIN CREATE USER
--------------------------- */
router.post("/create-user", auth, admin, async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      ppaNo,
      applicationNo,
      discom,
      village,
      substation,
      district,
      amount,
      contactNumber,
      addedInGroup,
      missingNos,
      area
    } = req.body;

    // Check if email exists
    const exists = await User.findOne({ email });
    if (exists)
      return res.status(400).json({ message: "Email already exists" });

    // Create user
    const newUser = new User({
      name,
      email,
      password, // password will be hashed by pre-save hook in schema
      phone,
      ppaNo,
      applicationNo,
      discom,
      village,
      substation,
      district,
      amount,
      contactNumber,
      addedInGroup,
      missingNos,
      area,
      role: "user"
    });

    await newUser.save();

    res.json({
      message: "User created successfully",
      user: newUser,
    });

  } catch (err) {
    console.log("Error creating user:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/* --------------------------
   GET ALL AREAS
--------------------------- */
router.get("/areas", auth, admin, async (req, res) => {
  try {
    const areas = await Area.find();
    res.json(areas);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* --------------------------
   ASSIGN AREA TO USER
--------------------------- */
router.put("/assign-area/:userId", auth, admin, async (req, res) => {
  try {
    const { areaId } = req.body;

    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { area: areaId },
      { new: true }
    ).populate("area", "name");

    res.json({ message: "Area assigned", user });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* --------------------------
   GET ALL USERS
--------------------------- */
router.get("/users", auth, admin, async (req, res) => {
  try {
    const users = await User.find()
      .select("-password")
      .populate("area", "name");

    res.json(users);

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});

/* --------------------------
   UPDATE AREA
--------------------------- */
router.put("/update-area/:id", auth, admin, async (req, res) => {
  try {
    const { name } = req.body;

    const updatedArea = await Area.findByIdAndUpdate(
      req.params.id,
      { name },
      { new: true }
    );

    res.json(updatedArea);

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error updating area name" });
  }
});

/* --------------------------
   DELETE USER
--------------------------- */
router.delete("/users/:id", auth, admin, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
