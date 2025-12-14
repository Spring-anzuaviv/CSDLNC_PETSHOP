import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import { sql, poolPromise } from './db.js';
import branchRoutes from './routes/branchRoutes.js';
import authRoutes from './routes/authRoutes';

dotenv.config();
const express = require("express");
const cors = require("cors");
const { sql, poolPromise } = require("./db");

const app = express();

app.use(cors());

// Routes
app.use('/api/branches', branchRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
