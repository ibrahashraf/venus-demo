import mongoose, { model, models, Schema } from "mongoose";

const CounterSchema = new Schema({
    _id: String,
    sequence: {
        type: Number,
        default: 3742,
    },
});


export const Counter = models?.Counter || model("Counter", CounterSchema);