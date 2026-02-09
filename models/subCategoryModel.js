const mongoose = require("mongoose");
const subCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      unique: [true, "SubCategory must be unique"],
      minlength: [3, "Too short subcategory name"],
      maxlength: [32, "Too long subcategory name"],
    },
    slug: {
      type: String,
      lowercase: true,
    },
    category: {
      type: mongoose.Schema.ObjectId,
      ref: "Category",
      required: [true, "SubCategory must be belong to parent category"],
    },
  },
  { timestamps: true },
);
subCategorySchema.pre(/^find/, function () {
  this.populate([{ path: "category", select: "name -_id" }]);
});
const SubCategory = mongoose.model("SubCategory", subCategorySchema);
module.exports = SubCategory;
