class ApiFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
  }
  filter() {
    const queryObj = { ...this.queryString };
    const excludeFields = ["limit", "page", "sort", "fields", "keyword"];
    excludeFields.forEach((field) => delete queryObj[field]);
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lt|lte)\b/g, (match) => `$${match}`);
    this.query = this.query.find(JSON.parse(queryStr));
    return this;
  }
  sort() {
    if (this.queryString.sort) {
      const sortBy = this.queryString.sort.split(",").join(" ");
      this.query = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort("-createdAt");
    }
    return this;
  }
  search() {
    if (this.queryString.keyword) {
      if (this.query.model.modelName == "Product") {
        this.query = this.query.find({
          $or: [
            { title: { $regex: this.queryString.keyword, $options: "i" } },
            {
              description: { $regex: this.queryString.keyword, $options: "i" },
            },
          ],
        });
      } else {
        this.query = this.query.find({
          name: { $regex: this.queryString.keyword, $options: "i" },
        });
      }
    }
    return this;
  }
  limitFields() {
    if (this.queryString.fields) {
      const fields = this.queryString.fields.split(",").join(" ");
      this.query = this.query.select(fields);
    }
    return this;
  }
  async paginate() {
    const limit = Number(this.queryString.limit) || 5;
    const page = Number(this.queryString.page) || 1;
    const skip = (page - 1) * limit;

    const documentsCount = await this.query.model.countDocuments();
    const numberOfPages = Math.ceil(documentsCount / limit);
    this.query = this.query.limit(limit).skip(skip);
    this.paginationResult = {
      currentPage: page,
      limit: limit,
      numberOfPages: numberOfPages,
    };
    if (page > 1) {
      this.paginationResult.prev = page - 1;
    }
    if (page < numberOfPages) {
      this.paginationResult.next = page + 1;
    }
    return this;
  }
}
module.exports = ApiFeatures;
