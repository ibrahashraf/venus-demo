import mongoose from "mongoose";
import { mongooseConnect } from "@/lib/mongoose";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";

const MAX_PAGE_SIZE = 100;
const VALID_SORT_OPTIONS = ["newest", "price-highest", "price-lowest"];

function getQueryValues(value) {
    const values = Array.isArray(value) ? value : [value];
    return values
        .filter((item) => typeof item === "string")
        .map((item) => item.trim())
        .filter(Boolean);
}

function buildSortPipeline(filter, sort, skip, limit) {
    const pipeline = [{ $match: filter }];

    if (sort === "price-highest" || sort === "price-lowest") {
        pipeline.push(
            {
                $addFields: {
                    _sortPrice: {
                        $ifNull: [{ $arrayElemAt: ["$variants.price", 0] }, 0],
                    },
                },
            },
            {
                $sort: {
                    _sortPrice: sort === "price-lowest" ? 1 : -1,
                    createdAt: -1,
                },
            }
        );
    } else {
        pipeline.push({ $sort: { createdAt: -1 } });
    }

    if (skip !== null) {
        pipeline.push({ $skip: skip }, { $limit: limit });
    }

    if (sort === "price-highest" || sort === "price-lowest") {
        pipeline.push({ $project: { _sortPrice: 0 } });
    }

    return pipeline;
}

export default async function handler(req, res) {
    if (req.method !== "GET") {
        res.setHeader("Allow", ["GET"]);
        return res.status(405).json({ error: "Method Not Allowed" });
    }

    const { page, limit, category, sort } = req.query;
    const hasPage = page !== undefined;
    const hasLimit = limit !== undefined;

    if (hasPage !== hasLimit) {
        return res.status(400).json({ error: "Page and limit must be provided together" });
    }

    let parsedPage = null;
    let parsedLimit = null;
    if (hasPage) {
        if (
            typeof page !== "string" ||
            typeof limit !== "string" ||
            !/^\d+$/.test(page) ||
            !/^\d+$/.test(limit)
        ) {
            return res.status(400).json({
                error: `Page must be a positive integer and limit must be between 1 and ${MAX_PAGE_SIZE}`,
            });
        }
        parsedPage = Number(page);
        parsedLimit = Number(limit);
        if (
            !Number.isSafeInteger(parsedPage) ||
            parsedPage < 1 ||
            !Number.isSafeInteger(parsedLimit) ||
            parsedLimit < 1 ||
            parsedLimit > MAX_PAGE_SIZE
        ) {
            return res.status(400).json({
                error: `Page must be a positive integer and limit must be between 1 and ${MAX_PAGE_SIZE}`,
            });
        }
    }

    const sortOption = sort === undefined ? "newest" : sort;
    if (typeof sortOption !== "string" || !VALID_SORT_OPTIONS.includes(sortOption)) {
        return res.status(400).json({ error: "Invalid sort option" });
    }

    const sizeFilters = getQueryValues(req.query.size);
    const colorFilters = getQueryValues(req.query.color);
    if (category !== undefined && (typeof category !== "string" || !/^[a-f\d]{24}$/i.test(category))) {
        return res.status(400).json({ error: "Invalid category" });
    }

    const filter = {};
    if (sizeFilters.length > 0) {
        filter.filterSize = { $in: sizeFilters };
    }

    if (hasPage || colorFilters.length > 0) {
        filter.variants = colorFilters.length > 0
            ? { $elemMatch: { stock: { $gt: 0 }, color: { $in: colorFilters } } }
            : { $elemMatch: { stock: { $gt: 0 } } };
    }

    const skip = hasPage ? (parsedPage - 1) * parsedLimit : null;
    if (skip !== null && !Number.isSafeInteger(skip)) {
        return res.status(400).json({ error: "Page and limit exceed the supported range" });
    }

    try {
        await mongooseConnect();

        if (category !== undefined) {
            const categoryId = new mongoose.Types.ObjectId(category);
            const childCategories = await Category.find({ parentCategory: categoryId }).select("_id");
            filter.category = {
                $in: [categoryId, ...childCategories.map((child) => child._id)],
            };
        }

        const [products, total] = await Promise.all([
            Product.aggregate(buildSortPipeline(filter, sortOption, skip, parsedLimit)),
            Product.countDocuments(filter),
        ]);

        if (!hasPage) {
            return res.status(200).json(products);
        }

        return res.status(200).json({
            products,
            total,
            page: parsedPage,
            pages: Math.ceil(total / parsedLimit),
        });
    } catch (error) {
        console.error("Error fetching products:", error);
        return res.status(500).json({ error: "Failed to fetch products" });
    }
}
