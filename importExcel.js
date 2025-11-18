import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import XLSX from "xlsx";
import bcrypt from "bcryptjs";

import User from "./models/User.js";
import Area from "./models/Area.js";

// Default password for all imported users
const DEFAULT_PASSWORD = await bcrypt.hash("123456", 10);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => {
    console.error("❌ DB Connection Error:", err);
    process.exit();
  });

async function importExcel() {
  try {
    const workbook = XLSX.readFile("./import/farmers.xlsx");
    const sheet = workbook.Sheets[workbook.SheetNames[0]];

    // Read as array of rows
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

    console.log("📌 Total Rows:", rows.length);

    // Row 0 → file title
    // Row 1 → actual header
    const headers = rows[1];
    console.log("Headers:", headers);

    for (let i = 2; i < rows.length; i++) {
      const row = rows[i];
      if (!row || row.length === 0) continue;

      const userObj = {
        sno: row[0],                       // S.No
        name: row[1],                      // Name
        ppaNo: row[2],                     // PPA No
        applicationNo: row[3],             // Appl No
        discom: row[4],                    // SPDCL/NPDCL
        village: row[5],                   // Village
        substation: row[6],                // Substation
        district: row[7],                  // District
        amount: Number(row[8]) || 0,       // Amount Rs.
        contactNumber: row[9],             // Contact no.
        addedInGroup: row[10],             // Added In Group
        missingNos: row[11]                // Missing Nos
      };

      if (!userObj.name) continue;

      // AREA CREATE
      let area = null;
      if (userObj.village) {
        area = await Area.findOne({ name: userObj.village });
        if (!area) {
          area = await Area.create({ name: userObj.village });
        }
      }

      // INSERT USER
      await User.create({
        ...userObj,
        email: `${userObj.name.replace(/\s+/g, '').toLowerCase()}@gmail.com`, // dummy email
        password: DEFAULT_PASSWORD,
        phone: userObj.contactNumber,
        area: area?._id || null,
        role: "user"
      });

      console.log("✔ Inserted:", userObj.name);
    }

    console.log("🎉 Import Completed Successfully!");
    process.exit();

  } catch (error) {
    console.error("❌ Import Error:", error);
    process.exit();
  }
}

importExcel();
