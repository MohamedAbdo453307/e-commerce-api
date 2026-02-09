const express = require("express");
const {
  createBrand,
  getAllBrands,
  getSpecificBrand,
  updateSpecificBrand,
  deleteSpecificBrand,
} = require("../services/brandService ");
const {
  getBrandValidator,
  updateBrandValidator,
  deleteBrandValidator,
  createBrandValidator,
} = require("../utils/validators/brandValidator");
const router = express.Router();
router.route("/").get(getAllBrands).post(createBrandValidator,createBrand);
router
  .route("/:id")
  .get(getBrandValidator, getSpecificBrand)
  .put(updateBrandValidator, updateSpecificBrand)
  .delete(deleteBrandValidator, deleteSpecificBrand);
module.exports = router;
