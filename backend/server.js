import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import { sql, poolPromise } from './db.js';
import branchRoutes from './routes/branchRoutes.js';
import authRoutes from './routes/authRoutes.js'
import customerRoutes from './routes/customerRoutes.js'
import appointmentRoutes from './routes/appointmentRoutes.js'
import companyRoutes from './routes/companyRoutes.js';
import receptionRoutes from './routes/receptionRoutes.js';
import vaccineRoutes from './routes/vaccineRoutes.js';
import invoiceRoutes from './routes/invoiceRoutes.js';
import receiptRoutes from './routes/receiptRoutes.js';
import membershipRoutes from './routes/membershipRoutes.js';
import productRoutes from './routes/productRoutes.js';
import doctorRoutes from './routes/doctorRoutes.js'
const app = express();
app.use(cors());
// Routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoutes);
app.use('/api/branches', branchRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/company", companyRoutes);
app.use('/api/reception', receptionRoutes);
app.use("/api/vaccine-packages", vaccineRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/receipts", receiptRoutes);
app.use("/api/membership", membershipRoutes);
app.use("/api/products", productRoutes);
app.use("/api/doctor", doctorRoutes);

// Route test body parser
app.post("/api/debug/body", (req, res) => {
  console.log("🔍 /api/debug/body req.body =", req.body);
  res.json({ body: req.body });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server is ruuning on ${PORT}`));
