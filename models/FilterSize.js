import mongoose, { model, models, Schema } from"mongoose";

const FilterSizeSchema = new Schema({
    name: {type: String, required: true},
    sizes: [{ type: String }]
});

export const FilterSize = models.FilterSize || model('FilterSize', FilterSizeSchema);
