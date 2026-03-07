const Vendor = require("../models/Vendor");

// @desc    Create a new vendor
// @route   POST /api/vendors
// @access  Public
exports.createVendor = async (req, res) => {
    try {
        const { name, contactPerson, phone, email, address, status } = req.body;

        const vendor = new Vendor({
            name,
            contactPerson,
            phone,
            email,
            address,
            status,
        });

        const savedVendor = await vendor.save();
        res.status(201).json(savedVendor);
    } catch (error) {
        console.error("Error creating vendor:", error);
        res.status(500).json({ message: "Server error creating vendor", error: error.message });
    }
};

// @desc    Get all vendors
// @route   GET /api/vendors
// @access  Public
exports.getAllVendors = async (req, res) => {
    try {
        const vendors = await Vendor.find().sort({ createdAt: -1 });
        res.status(200).json(vendors);
    } catch (error) {
        console.error("Error fetching vendors:", error);
        res.status(500).json({ message: "Server error fetching vendors", error: error.message });
    }
};

// @desc    Get a specific vendor by ID
// @route   GET /api/vendors/:id
// @access  Public
exports.getVendorById = async (req, res) => {
    try {
        const vendor = await Vendor.findById(req.params.id);

        if (!vendor) {
            return res.status(404).json({ message: "Vendor not found" });
        }

        res.status(200).json(vendor);
    } catch (error) {
        console.error("Error fetching vendor:", error);
        res.status(500).json({ message: "Server error fetching vendor", error: error.message });
    }
};

// @desc    Update a vendor
// @route   PUT /api/vendors/:id
// @access  Public
exports.updateVendor = async (req, res) => {
    try {
        const { name, contactPerson, phone, email, address, status } = req.body;

        const updatedVendor = await Vendor.findByIdAndUpdate(
            req.params.id,
            { name, contactPerson, phone, email, address, status },
            { new: true, runValidators: true }
        );

        if (!updatedVendor) {
            return res.status(404).json({ message: "Vendor not found" });
        }

        res.status(200).json(updatedVendor);
    } catch (error) {
        console.error("Error updating vendor:", error);
        res.status(500).json({ message: "Server error updating vendor", error: error.message });
    }
};

// @desc    Delete a vendor
// @route   DELETE /api/vendors/:id
// @access  Public
exports.deleteVendor = async (req, res) => {
    try {
        const deletedVendor = await Vendor.findByIdAndDelete(req.params.id);

        if (!deletedVendor) {
            return res.status(404).json({ message: "Vendor not found" });
        }

        res.status(200).json({ message: "Vendor deleted successfully" });
    } catch (error) {
        console.error("Error deleting vendor:", error);
        res.status(500).json({ message: "Server error deleting vendor", error: error.message });
    }
};
