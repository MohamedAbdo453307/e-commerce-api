const Joi = require("joi");
const ApiError = require("../apiError");
const { StatusCodes } = require("http-status-codes");
const User = require("../../models/userModel");
const asyncHandler = require("express-async-handler");
const passwordComplexity = require("joi-password-complexity");
exports.createUserValidator = asyncHandler(async (req, res, next) => {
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
  const { error } = userSchema.validate(req.body, {
    abortEarly: false,
  });
  if (error) {
    console.log(error);
    const errors = {};
    error.details.forEach((e) => {
      const field = e.path.join(".");
      errors[field] = e.message.replace(/"/g, " ");
    });
    return next(
      new ApiError(
        JSON.stringify(errors).replace(/"/g, " "),
        StatusCodes.BAD_REQUEST,
      ),
    );
  }
  const existing = await User.findOne({ email: req.body.email });
  if (existing) {
    throw new ApiError("الإيميل موجود مسبقًا", StatusCodes.BAD_REQUEST);
  }
  next();
});
exports.updateUserValidator = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return next(
      new ApiError(
        `No user for this id : ${req.params.id}`,
        StatusCodes.BAD_REQUEST,
      ),
    );
  }
  const userSchema = Joi.object({
    name: Joi.string().optional().min(3),
    email: Joi.string().optional().email(),
    passwordConfirm: Joi.string(),
    phone: Joi.string()
      .trim()
      .pattern(/^(\+[1-9])?\d{7,14}$/)
      .messages({
        "string.pattern.base": "رقم الموبايل غير صالح",
      })
      .optional(),
  });
  const { error } = userSchema.validate(req.body, {
    abortEarly: false,
  });
  if (error) {
    console.log(error);
    const errors = {};
    error.details.forEach((e) => {
      const field = e.path.join(".");
      errors[field] = e.message.replace(/"/g, " ");
    });
    return next(
      new ApiError(
        JSON.stringify(errors).replace(/"/g, " "),
        StatusCodes.BAD_REQUEST,
      ),
    );
  }
  next();
});
exports.changePasswordValidator = asyncHandler(async (req, res, next) => {
  const schema = Joi.object({
    password: Joi.string().required().messages({
      "any.required": "current password is required",
      "string.empty": "current password is required",
    }),
    newPassword: passwordComplexity().required().messages({
      "any.required": "new password is required ",
      "string.empty": "new password is required ",
    }),
    newPasswordConfirm: Joi.valid(Joi.ref("newPassword")).required().messages({
      "any.only": "كلمة السر غير متطابقة 😊",
      "any.required": "confirm password is required ",
      "string.empty": "confirm password is required"

    }),
  });
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    const errors = error.details.map((e) => e.message.replace(/"/g, " ")).join(",");
    return next(new ApiError(errors, StatusCodes.BAD_REQUEST));
  }
  next();
});
