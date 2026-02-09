const express = require("express");
const { createSubCategoryValidator, getSubCategoryValidator, updateSubCategoryValidator, deleteSubCategoryValidator } = require("../utils/validators/subCategoryValidator ");
const { createSubCategory, getAllSubCategories, getSpecificSubCategory, updateSpecificSubCategory, deleteSpecificSubCategory, setCategoryIdToBody, createFilterObj } = require("../services/subCategoryService ");
const router=express.Router({mergeParams:true});
router.route("/").get(createFilterObj,getAllSubCategories).post(setCategoryIdToBody,createSubCategoryValidator,createSubCategory);
router
  .route("/:id")
  .get( getSubCategoryValidator,getSpecificSubCategory)
   .put(updateSubCategoryValidator, updateSpecificSubCategory)
   .delete(deleteSubCategoryValidator, deleteSpecificSubCategory);

module.exports=router;