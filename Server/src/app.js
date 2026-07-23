import express from "express";
import cors from "cors";

import lotRoutes from "./routes/lotRoutes.js";
import saleRoutes from "./routes/saleRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import investmentRoutes from "./routes/investmentRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import accountingRoutes from "./routes/accountingRoutes.js";


const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Home Route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "🚀 LedgerFlow Backend Running",
  });
});

// Routes
app.use("/api/lots", lotRoutes);
app.use("/api/v1/lots", lotRoutes);
app.use("/api/v1/sales", saleRoutes);
app.use("/api/v1/expenses", expenseRoutes);
app.use("/api/v1/investments", investmentRoutes);
app.use("/api/v1/settings", settingsRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/accounting", accountingRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);

export default app;
