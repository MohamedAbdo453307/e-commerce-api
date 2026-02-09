const BrandModel = require("../models/brandModel");
const asyncHandler = require("express-async-handler");
const ApiFeatures = require("../utils/apiFeatures");
const slugify = require("slugify");
const { StatusCodes } = require("http-status-codes");
const { isValidObjectId, default: mongoose } = require("mongoose");
const ApiError = require("../utils/apiError");
const {
  deleteOne,
  updateOne,
  createOne,
  getOne,
  getAll,
} = require("./handlersFactory");
// @desc Create Brand
// @route Post api/v1/brand
// @access Private
exports.createBrand = createOne(BrandModel);
// @desc Get list of brands
// @route Get api/v1/brand
// @access Public
exports.getAllBrands = getAll(BrandModel);
// @desc Get specific brand by id
// @route Get api/v1/brand/:id
// @access Public
exports.getSpecificBrand = getOne(BrandModel);
// @desc Update specific brand by id
// @route Put api/v1/brand/:id
// @access Private
exports.updateSpecificBrand = updateOne(BrandModel);
// @desc delete specific brand by id
// @route delete api/v1/brand/:id
// @access Private
exports.deleteSpecificBrand = deleteOne(BrandModel);
