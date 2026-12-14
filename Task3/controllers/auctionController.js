import Auction from '../models/Auction.js';
import { uploadBuffer, destroyImage } from '../utils/cloudinaryUpload.js';
import logger from '../config/logger.js';

//hard ceiling so ?limit=999999 cannot ask mongo for the whole collection
const MAX_PAGE_SIZE = 100;

//status is a virtual so ?status=UPCOMING/ACTIVE/ENDED is translated into a time range query
//gt=greater than gte=greater than or equal to and same with me lt and lte
const statusFilter = (status) => {
    const now = new Date();
    if (status === 'UPCOMING') return { startTime: { $gt: now } };
    if (status === 'ACTIVE') return { startTime: { $lte: now }, endTime: { $gt: now } };
    if (status === 'ENDED') return { endTime: { $lte: now } };
    return null;
};

const createAuction = async (req, res, next) => {
    try {
        const { title, description, category, startingPrice, startTime, endTime } = req.body;

        if (new Date(endTime) <= new Date(startTime)) {
            return res.status(400).json({ message: "End time must be after the start time" });
        }

        const images = [];
        for (const file of req.files || []) {
            const uploaded = await uploadBuffer(file.buffer);
            images.push(uploaded.url);
        }

        const newAuction = await Auction.create({
            title: title,
            description: description,
            category: category,
            startingPrice: startingPrice,
            images: images,
            startTime: startTime,
            endTime: endTime,
            seller: req.user.userId
        });

        logger.info({ auctionId: newAuction._id, seller: req.user.userId, images: images.length }, "Auction created");
        res.status(201).json({
            message: "Auction successfully created!",
            auction: newAuction
        });
    } catch (error) {
        next(error);
    }
};

const getAuctions = async (req, res, next) => {
    try {
        const { status, category, page, limit } = req.query;

        //query strings are untrusted input: ?page=abc, ?page=-5 and ?limit=999999
        //are all valid strings and all produce a broken query
        const parsedPage = Number.parseInt(page, 10);
        const parsedLimit = Number.parseInt(limit, 10);
        const currentPage = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
        const pageSize = Number.isInteger(parsedLimit) && parsedLimit > 0
            ? Math.min(parsedLimit, MAX_PAGE_SIZE)
            : 10;

        const query = {};
        const statusQuery = statusFilter(status);
        if (statusQuery) {
            Object.assign(query, statusQuery);
        }
        if (category) {
            query.category = category;
        }
        //.find(query): Filters the collection to return only auctions matching your search conditions.
        //.populate('seller', 'name email'): Replaces the seller's ID with their actual user document containing only their name and email.
        //.sort({ createdAt: -1 }): Orders the resulting auctions from newest to oldest based on creation time.
        //.skip((currentPage - 1) * pageSize): Bypasses the records from earlier pages to reach the current page's starting item.
        //.limit(pageSize): Restricts the maximum number of auction records returned in a single response.
        const auctions = await Auction.find(query)
            .populate('seller', 'name email')
            .sort({ createdAt: -1 })
            .skip((currentPage - 1) * pageSize)
            .limit(pageSize);

        const total = await Auction.countDocuments(query);

        res.status(200).json({
            message: "Auctions fetched successfully",
            total: total,
            page: currentPage,
            pages: Math.ceil(total / pageSize),
            auctions: auctions
        });
    } catch (error) {
        next(error);
    }
};

const getAuctionById = async (req, res, next) => {
    try {
        const checkAuction = await Auction.findById(req.params.id).populate('seller', 'name email');
        if (!checkAuction) {
            return res.status(404).json({ message: "Auction not found" });
        }

        res.status(200).json({
            message: "Auction fetched successfully",
            auction: checkAuction
        });
    } catch (error) {
        next(error);
    }
};

const getMyAuctions = async (req, res, next) => {
    try {
        const auctions = await Auction.find({ seller: req.user.userId }).sort({ createdAt: -1 });//-1=newest to oldest 1=oldest to newest
        res.status(200).json({
            message: "Your auctions fetched successfully",
            total: auctions.length,
            auctions: auctions
        });
    } catch (error) {
        next(error);
    }
};

const updateAuction = async (req, res, next) => {
    try {
        const checkAuction = await Auction.findById(req.params.id);
        if (!checkAuction) {
            return res.status(404).json({ message: "Auction not found" });
        }

        const isOwner = checkAuction.seller.toString() === req.user.userId;
        if (!isOwner && req.user.role !== 'admin') {
            return res.status(403).json({ message: "You can only update your own auctions" });
        }

        const updates = {};
        const allowed = ['title', 'description', 'category', 'startingPrice', 'startTime', 'endTime'];
        for (const field of allowed) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        const effectiveStart = updates.startTime || checkAuction.startTime;
        const effectiveEnd = updates.endTime || checkAuction.endTime;
        if (new Date(effectiveEnd) <= new Date(effectiveStart)) {
            return res.status(400).json({ message: "End time must be after the start time" });
        }

        //upload replacements first, but keep the old urls: the row is not updated yet,
        //so deleting now would destroy live images if the update below throws
        const previousImages = [...checkAuction.images];

        if (req.files && req.files.length > 0) {
            const images = [];
            for (const file of req.files) {
                const uploaded = await uploadBuffer(file.buffer);
                images.push(uploaded.url);
            }
            updates.images = images;
        }

        const updatedAuction = await Auction.findByIdAndUpdate(req.params.id, updates, { returnDocument: 'after', runValidators: true });

        //only once the row is committed are the superseded files safe to remove, and a
        //cloudinary failure here must not turn a successful update into a 500
        if (updates.images) {
            for (const oldUrl of previousImages) {
                try {
                    await destroyImage(oldUrl);
                } catch (err) {
                    logger.error({ err: err.message, oldUrl }, "Failed to delete superseded image");
                }
            }
        }

        logger.info({ auctionId: updatedAuction._id, by: req.user.userId }, "Auction updated");
        res.status(200).json({
            message: "Auction successfully updated!",
            auction: updatedAuction
        });
    } catch (error) {
        next(error);
    }
};

const deleteAuction = async (req, res, next) => {
    try {
        const checkAuction = await Auction.findById(req.params.id);
        if (!checkAuction) {
            return res.status(404).json({ message: "Auction not found" });
        }

        const isOwner = checkAuction.seller.toString() === req.user.userId;
        if (!isOwner && req.user.role !== 'admin') {
            return res.status(403).json({ message: "You can only delete your own auctions" });
        }

        for (const imageUrl of checkAuction.images) {
            await destroyImage(imageUrl);
        }

        await checkAuction.deleteOne();

        logger.info({ auctionId: req.params.id, by: req.user.userId }, "Auction deleted");
        res.status(200).json({
            message: "Auction successfully deleted!"
        });
    } catch (error) {
        next(error);
    }
};

export { createAuction, getAuctions, getAuctionById, getMyAuctions, updateAuction, deleteAuction };
