const asyncHandler = require("express-async-handler");
const { StatusCodes } = require("http-status-codes");
const ApiError = require("../utils/apiError");
const { isValidObjectId, default: mongoose } = require("mongoose");
const slugify = require("slugify");
const ApiFeatures = require("../utils/apiFeatures");
exports.deleteOne = (model) => {
  return asyncHandler(async (req, res, next) => {
    const id = req.params.id;
    if (!isValidObjectId(id)) {
      return next(new ApiError("Invalid id format", StatusCodes.BAD_REQUEST));
    }
    const doc = await model.findByIdAndDelete(id);
    if (!doc) {
      return next(
        new ApiError(`No document for this id : ${id}`, StatusCodes.NOT_FOUND),
      );
    }
    res.status(StatusCodes.NO_CONTENT).send();
  });
};
exports.updateOne = (model) => {
  return asyncHandler(async (req, res, next) => {
    const id = req.params.id;
    if (!isValidObjectId(id)) {
      return next(new ApiError("Invalid id format", StatusCodes.BAD_REQUEST));
    }
    const updateddoc = await model.findByIdAndUpdate(
      id,
      {
        $set: {
          ...req.body,
        //  ...(req.body.name && { slug: slugify(req.body.name) }),
          ...(req.body.title && { slug: slugify(req.body.title) }),
        },
      },
      {
        new: true,
        runValidators: true,
      },
    );
    if (!updateddoc) {
      return next(
        new ApiError(`No document for this id : ${id}`, StatusCodes.NOT_FOUND),
      );
    }
    res.status(StatusCodes.OK).json({ updatedDocument: updateddoc });
  });
};
exports.createOne = (model) => {
  return asyncHandler(async (req, res) => {
    const document = await model.create({
      ...req.body,
     // ...(req.body.name && { slug: slugify(req.body.name) }),
      ...(req.body.title && { slug: slugify(req.body.title) }),
    });
    res.status(StatusCodes.CREATED).json({ data: document });
  });
};
exports.getOne = (model, populateOptions) => {
  return asyncHandler(async (req, res, next) => {
    const id = req.params.id;
    if (!isValidObjectId(id)) {
      return next(new ApiError("Invalid id format", StatusCodes.BAD_REQUEST));
    }
    let query = model.findById(id);
    if (populateOptions) query = query.populate(populateOptions);
    const document = await query;
    if (!document) {
      return next(
        new ApiError(`No document for this id : ${id}`, StatusCodes.NOT_FOUND),
      );
    }
    res.status(StatusCodes.OK).json({ data: document });
  });
};
exports.getAll = (model, populateOptions) => {
  return asyncHandler(async (req, res) => {
    const features = await new ApiFeatures(model.find(), req.query)
      .filter()
      .search()
      .sort()
      .limitFields()
      .paginate();

    if (populateOptions)
      features.query = features.query.populate(populateOptions);
    const documents = await features.query;
    res.status(StatusCodes.OK).json({
      results: documents.length,
      pagination: features.paginationResult,
      data: documents,
    });
  });
};
