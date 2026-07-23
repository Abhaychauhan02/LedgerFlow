import express from "express";
import {
  createProduct,
  deleteProduct,
  getProductDashboard,
  getProducts,
  updateProduct,
} from "../controllers/productController.js";

const router = express.Router();

router.get("/", getProducts);
router.post("/", createProduct);
router.get("/:id/dashboard", getProductDashboard);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

export default router;
