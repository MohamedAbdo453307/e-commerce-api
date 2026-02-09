const { check } = require("express-validator");
const validatorMiddleware = require("../../middlewares/validatorMiddleware");
const CategoryModel = require("../../models/categoryModel");
const SubCategory = require("../../models/subCategoryModel");
const { isValidObjectId } = require("mongoose");
exports.createProductValidator = [
  check("title")
    .notEmpty()
    .withMessage("Product required")
    .trim()
    .isLength({ min: 3 })
    .withMessage("must be at least 3 chars"),
  check("description")
    .notEmpty()
    .withMessage("Product description is required")
    .isLength({ max: 2000 })
    .withMessage("Too long description"),
  check("quantity")
    .notEmpty()
    .withMessage("Product quantity is required")
    .isNumeric()
    .withMessage("Product quantity must be a number"),
  check("sold")
    .optional()
    .isNumeric()
    .withMessage("Product quantity must be a number"),
  check("price")
    .notEmpty()
    .withMessage("Product price is required")
    .isNumeric()
    .withMessage("Product price must be a number")
    .isLength({ max: 2000 })
    .withMessage("Too long price"),
  check("priceAfterDiscount")
    .optional()
    .isNumeric()
    .withMessage("Product priceAfterDiscount must be a number")
    .toFloat()
    .custom((value, { req }) => {
      if (req.body.price <= value) {
        throw new Error("priceAfterDiscount must be lower than price");
      }
      return true;
    }),
  check("imageCover").notEmpty().withMessage("Product imageCover is required"),
  check("images")
    .optional()
    .isArray()
    .withMessage("images should be array of string"),
  check("category")
    .notEmpty()
    .withMessage("Product must be belong to a category")
    .isMongoId()
    .withMessage("Invalid Id formate")
    .custom(async (categoryId) => {
      const category = await CategoryModel.findById(categoryId);
      if (!category) {
        throw new Error("CategoryID Not Found In DB");
      }
      return true;
    }),
  check("subCategory")
    .optional()
    .isArray()
    .withMessage("subCategory must be an array")
    .custom(async (subcategoryIds, { req }) => {
      for (const id of subcategoryIds) {
        if (!isValidObjectId(id)) {
          throw new Error(`Invalid Id format: ${id}`);
        }
      }
      const subCategoryIds = await SubCategory.find({
        _id: { $in: subcategoryIds },
      });
      const foundIds = new Set(subCategoryIds.map((sc) => sc._id.toString()));
      const notFoundIds = subcategoryIds.filter((id) => !foundIds.has(id));
      if (notFoundIds.length > 0) {
        throw new Error(
          `SubCategory IDs not found in DB: ${notFoundIds.join(", ")}`,
        );
      }
      const invalidCategoryIds = subCategoryIds
        .filter((sc) => sc.category.toString() !== req.body.category)
        .map((sc) => sc._id.toString());
      if (invalidCategoryIds.length > 0) {
        throw new Error(
          `These Subcategories do not belong to Category ${req.body.category}: ${invalidCategoryIds.join(", ")}`,
        );
      }
      return true;
    }),
  check("brand").optional().isMongoId().withMessage("Invalid Id formate"),
  check("ratingsAverage")
    .optional()
    .isNumeric()
    .withMessage("ratingsAverage must be a number")
    .isLength({ max: 5 })
    .withMessage("Rating must below or equal 5.0")
    .isLength({ min: 1 })
    .withMessage("Rating must above or equal 1.0"),
  check("ratingsQuantity")
    .optional()
    .isNumeric()
    .withMessage("RatingsQuantity must be a number"),
  validatorMiddleware,
];
exports.getProductValidator = [
  check("id").isMongoId().withMessage("Invalid ID formate"),
  validatorMiddleware,
];
exports.updateProductValidator = [
  check("id").isMongoId().withMessage("Invalid ID formate"),
  validatorMiddleware,
];
exports.deleteProductValidator = [
  check("id").isMongoId().withMessage("Invalid ID formate"),
  validatorMiddleware,
];
