import { Counter } from "@/models/Counter";

export async function generateOrderNumber() {
    const counter = await Counter.findByIdAndUpdate(
        "orders",
        { $inc: { sequence: 1 } },
        { new: true, upsert: true }
    );
    return `VO-${counter.sequence}`;
}
