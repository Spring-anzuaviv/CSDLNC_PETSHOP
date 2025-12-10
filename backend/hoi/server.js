// require("dotenv").config();
// const express = require("express");
// const bodyParser = require("body-parser");
// const cors = require("cors");
// const { sql, poolPromise } = require("./db.js");
// const authRoutes = require("./routes/authRoutes");

// const app = express();
// //app.use(bodyParser.json());
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));
// app.use(cors());

// app.use("/api/auth", authRoutes);

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => console.log(`Server is ruuning on ${PORT}`));

// app.get("/api/employees", async (req, res) => {
//   try {
//     const pool = await poolPromise;
//     const result = await pool.request().query("SELECT 1");
//     console.log(result);

//     res.status(200).json({
//       success: true,
//       empData: result.recordset,
//     });
//   } catch (error) {
//     console.log("Error", error);
//     res.status(500).json({
//       success: false,
//       message: "Server error, try again",
//       error: error.message,
//     });
//   }
// });
// server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { sql, poolPromise } = require("./db");
const authRoutes = require("./routes/authRoutes");

const app = express();

// ===== MIDDLEWARE PHẢI ĐỨNG TRƯỚC ROUTES =====
app.use(cors());

// Parse JSON body từ FE / Postman
app.use(express.json());
// Nếu sau này dùng form-urlencoded thì cái này mới cần
app.use(express.urlencoded({ extended: true }));

// ===== ROUTES =====
app.use("/api/auth", authRoutes);

// Route test DB
app.get("/api/employees", async (req, res) => {
  try {
    const pool = await poolPromise;
    const result = await pool.request().query("SELECT 1");
    console.log(result);

    res.status(200).json({
      success: true,
      empData: result.recordset,
    });
  } catch (error) {
    console.log("Error", error);
    res.status(500).json({
      success: false,
      message: "Server error, try again",
      error: error.message,
    });
  }
});

// Route test body parser
app.post("/api/debug/body", (req, res) => {
  console.log("🔍 /api/debug/body req.body =", req.body);
  res.json({ body: req.body });
});

// ===== START SERVER =====
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server is ruuning on ${PORT}`));
