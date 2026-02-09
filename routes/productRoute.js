const express = require("express");
const {
  createProduct,
  getAllProducts,
  getSpecificProduct,
  updateSpecificProduct,
  deleteSpecificProduct,
} = require("../services/productService");
const {
  getProductValidator,
  updateProductValidator,
  deleteProductValidator,
  createProductValidator,
} = require("../utils/validators/productValidator");
const router = express.Router();
router.route("/").get(getAllProducts).post(createProductValidator,createProduct);
router
  .route("/:id")
  .get(getProductValidator, getSpecificProduct)
  .put(updateProductValidator, updateSpecificProduct)
  .delete(deleteProductValidator, deleteSpecificProduct);
module.exports = router;
