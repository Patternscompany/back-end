const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User");

async function resetPasswords() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected");

    const hash = await bcrypt.hash("123456", 10);

    const result = await User.updateMany(
      { role: "user" },
      { password: hash }
    );

    console.log(`Updated ${result.modifiedCount} passwords.`);
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

resetPasswords();
