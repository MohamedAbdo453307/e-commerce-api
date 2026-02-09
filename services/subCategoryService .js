const asyncHandler = require("express-async-handler");
const slugify = require("slugify");
const ApiFeatures = require("../utils/apiFeatures");
const SubCategory = require("../models/subCategoryModel");
const { StatusCodes } = require("http-status-codes");
const ApiError = require("../utils/apiError");
const { isValidObjectId } = require("mongoose");
const {
  deleteOne,
  updateOne,
  createOne,
  getOne,
  getAll,
} = require("./handlersFactory");
exports.setCategoryIdToBody = (req, res, next) => {
  if (!req.body.category) req.body.category = req.params.categoryId;
  next();
};
exports.createFilterObj = (req, res, next) => {
  var filter = {};
  if (req.params.categoryId) filter = { category: req.params.categoryId };
  req.filterObj = filter;
  next();
};
// @desc Create SubCategory
// @route Post api/v1/SubCategory
// @access Private
exports.createSubCategory = createOne(SubCategory);
// @desc Get list of subCategories
// @route Get api/v1/subCategory
// @access Public
exports.getAllSubCategories = getAll(SubCategory);
// @desc Get specific SubCategory by id
// @route Get api/v1/subCategory/:id
// @access Public
exports.getSpecificSubCategory = getOne(SubCategory, {
  path: "category",
  select: "name",
});
// @desc Update specific SubCategory by id
// @route Put api/v1/subCategory/:id
// @access Private
exports.updateSpecificSubCategory = updateOne(SubCategory);
// @desc delete specific SubCategory by id
// @route delete api/v1/subCategory/:id
// @access Private
exports.deleteSpecificSubCategory = deleteOne(SubCategory);
