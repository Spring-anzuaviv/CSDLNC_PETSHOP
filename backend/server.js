import "dotenv/config";
import express from "express";
import cors from "cors";
import { sql, poolPromise } from "./db.js";
import authRoutes from "./routes/authRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";

const app = express();

// ===== MIDDLEWARE PHẢI ĐỨNG TRƯỚC ROUTES =====
app.use(cors());

// Parse JSON body từ FE / Postman
app.use(express.json());
// Nếu sau này dùng form-urlencoded thì cái này mới cần
app.use(express.urlencoded({ extended: true }));

// ===== ROUTES =====
app.use("/api/auth", authRoutes);
app.use("/api/customers", customerRoutes);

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
