const Service = require("../models/serviceModel");

/**
 * @desc    Create a new service (Provider only)
 * @route   POST /api/services
 * @access  Private (Provider)
 */
const createService = async (req, res) => {
  try {
    const { title, category, description, pricePerHour } = req.body;

    const service = await Service.create({
      provider: req.user._id,
      title,
      category,
      description,
      pricePerHour
    });

    res.status(201).json({
      message: "Service created successfully",
      service
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get all active services (Public)
 * @route   GET /api/services
 * @access  Public
 */
const getAllServices = async (req, res) => {
  try {
    const services = await Service.find({ isActive: true })
      .populate("provider", "name email role place phone");

    res.status(200).json(services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get provider's own services
 * @route   GET /api/services/my
 * @access  Private (Provider)
 */
const getMyServices = async (req, res) => {
  try {
    const services = await Service.find({ provider: req.user._id });
    res.status(200).json(services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Update a service
 * @route   PUT /api/services/:id
 * @access  Private (Provider)
 */
const updateService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }

    // Ensure provider owns the service
    if (service.provider.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const updatedService = await Service.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.status(200).json(updatedService);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Deactivate service (Soft delete)
 * @route   DELETE /api/services/:id
 * @access  Private (Provider / Admin)
 */
const deleteService = async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ message: "Service not found" });
    }

    // Provider can delete only own service, Admin can delete any
    if (
      service.provider.toString() !== req.user._id.toString() &&
      req.user.role !== "ADMIN"
    ) {
      return res.status(403).json({ message: "Not authorized" });
    }

    service.isActive = false;
    await service.save();

    res.status(200).json({ message: "Service deactivated" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get ALL services including inactive (Admin)
 * @route   GET /api/services/admin/all
 * @access  Private (Admin)
 */
const getAllServicesAdmin = async (req, res) => {
  try {
    const services = await Service.find()
      .populate("provider", "name email role place phone")
      .sort({ createdAt: -1 });
    res.status(200).json(services);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createService,
  getAllServices,
    getAllServicesAdmin,
  getMyServices,
  updateService,
  deleteService
};