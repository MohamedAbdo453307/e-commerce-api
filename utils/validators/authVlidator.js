const Joi = require("joi");
const ApiError = require("../apiError");
const { StatusCodes } = require("http-status-codes");
const User = require("../../models/userModel");
const asyncHandler = require("express-async-handler");
const passwordComplexity = require("joi-password-complexity");
exports.signupValidator = asyncHandler(async (req, res, next) => {
  const userSchema = Joi.object({
    name: Joi.string().required().min(3),
    email: Joi.string().required().email(),
    password: passwordComplexity().required(),
    passwordConfirm: Joi.string()
      .valid(Joi.ref("password"))
      .required()
      .messages({
        "any.only": "كلمة السر غير متطابقة",
      }),
    phone: Joi.string()
      .trim()
      .pattern(/^(\+[1-9])?\d{7,14}$/)
      .messages({
        "string.pattern.base": "رقم الموبايل غير صالح",
      })
      .optional(),
  });
  const { error } = userSchema.validate(req.body || {}, {
    abortEarly: false,
  });
  if (error) {
    const errors = error.details
      .map((e) => e.message.replace(/"/g, ""))
      .join(",");

    return next(new ApiError(errors, StatusCodes.BAD_REQUEST));
  }
  const existing = await User.findOne({ email: req.body.email });
  if (existing) {
    throw new ApiError("Email already exists", StatusCodes.BAD_REQUEST);
  }
  next();
});
exports.loginValidator = asyncHandler(async (req, res, next) => {
  const userSchema = Joi.object({
    email: Joi.string().required().email(),
    password:Joi.string().required(),
  });
  const { error } = userSchema.validate(req.body || {}, {
    abortEarly: false,
  });
  if (error) {
    const errors = error.details
      .map((e) => e.message.replace(/"/g, ""));
    return next(new ApiError(errors, StatusCodes.BAD_REQUEST));
  }
  next();
});
