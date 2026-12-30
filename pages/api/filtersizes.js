import { mongooseConnect } from "@/lib/mongoose";
import { FilterSize } from "@/models/FilterSize";

export default async function Handle( req, res ) {
    const { method } = req;
    await mongooseConnect();
    if ( method === 'GET') {
        const filterSizes = await FilterSize.find();
        res.json(filterSizes);
    }
}