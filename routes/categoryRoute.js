const express = require("express");
const {
  createCategory,
  getAllCategories,
  getSpecificCategory,
  updateSpecificCategory,
  deleteSpecificCategory,
} = require("../services/categoryService");
const {
  getCategoryValidator,
  updateCategoryValidator,
  deleteCategoryValidator,
  createCategoryValidator,
} = require("../utils/validators/categoryValidator");
const subCategoryRoute = require("../routes/subCategoryRoute");
const { protect } = require("../services/authService");
const { allowedto } = require("../services/authService");
const router = express.Router();
router.use("/:categoryId/subCategories", subCategoryRoute);
router
  .route("/")
  .get(getAllCategories)
  .post(protect, allowedto("admin"), createCategoryValidator, createCategory);
router
  .route("/:id")
  .get(getCategoryValidator, getSpecificCategory)
  .put(updateCategoryValidator, updateSpecificCategory)
  .delete(deleteCategoryValidator, deleteSpecificCategory);
module.exports = router;
