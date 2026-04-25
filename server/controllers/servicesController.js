const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "../data/services.json");

// In-memory stores for saved/hired services
let savedServices = [];
let hiredServices = [];

// Helper: read services from JSON
function readServices() {
  const raw = fs.readFileSync(dataPath, "utf-8");
  return JSON.parse(raw);
}

// Helper: write services to JSON
function writeServices(data) {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
}

// GET /api/services
exports.getAllServices = (req, res) => {
  try {
    const services = readServices();
    res.status(200).json({ success: true, count: services.length, data: services });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching services", error: err.message });
  }
};

// GET /api/services/:id
exports.getServiceById = (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, message: "Invalid ID format" });

    const services = readServices();
    const service = services.find((s) => s.id === id);

    if (!service) return res.status(404).json({ success: false, message: `Service with id ${id} not found` });

    res.status(200).json({ success: true, data: service });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching service", error: err.message });
  }
};

// POST /api/services  (Bonus)
exports.addService = (req, res) => {
  try {
    const { title, category, description, price, deliveryDays, seller } = req.body;

    if (!title || !category || !description || !price || !deliveryDays || !seller) {
      return res.status(400).json({ success: false, message: "Missing required fields: title, category, description, price, deliveryDays, seller" });
    }

    if (typeof price !== "number" || price <= 0) {
      return res.status(400).json({ success: false, message: "Price must be a positive number" });
    }

    const services = readServices();
    const newService = {
      id: services.length > 0 ? Math.max(...services.map((s) => s.id)) + 1 : 1,
      title,
      category,
      description,
      price,
      rating: 0,
      reviews: 0,
      seller,
      sellerAvatar: seller.substring(0, 2).toUpperCase(),
      deliveryDays: parseInt(deliveryDays),
      image: req.body.image || "🔧",
      tags: req.body.tags || [],
      featured: false,
    };

    services.push(newService);
    writeServices(services);

    res.status(201).json({ success: true, message: "Service added successfully", data: newService });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error adding service", error: err.message });
  }
};

// POST /api/save
exports.saveService = (req, res) => {
  try {
    const { serviceId } = req.body;
    if (!serviceId) return res.status(400).json({ success: false, message: "serviceId is required" });

    const services = readServices();
    const service = services.find((s) => s.id === parseInt(serviceId));
    if (!service) return res.status(404).json({ success: false, message: `Service ${serviceId} not found` });

    const alreadySaved = savedServices.find((s) => s.id === service.id);
    if (alreadySaved) return res.status(409).json({ success: false, message: "Service already saved" });

    savedServices.push({ ...service, savedAt: new Date().toISOString() });
    res.status(200).json({ success: true, message: "Service saved successfully", data: service });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error saving service", error: err.message });
  }
};

// POST /api/hire
exports.hireService = (req, res) => {
  try {
    const { serviceId } = req.body;
    if (!serviceId) return res.status(400).json({ success: false, message: "serviceId is required" });

    const services = readServices();
    const service = services.find((s) => s.id === parseInt(serviceId));
    if (!service) return res.status(404).json({ success: false, message: `Service ${serviceId} not found` });

    const alreadyHired = hiredServices.find((s) => s.id === service.id);
    if (alreadyHired) return res.status(409).json({ success: false, message: "Service already hired" });

    hiredServices.push({ ...service, hiredAt: new Date().toISOString() });
    // Remove from saved if it was saved
    savedServices = savedServices.filter((s) => s.id !== service.id);

    res.status(200).json({ success: true, message: "Service hired successfully", data: service });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error hiring service", error: err.message });
  }
};

// GET /api/saved
exports.getSavedServices = (req, res) => {
  try {
    res.status(200).json({ success: true, count: savedServices.length, data: savedServices });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching saved services", error: err.message });
  }
};

// GET /api/hired
exports.getHiredServices = (req, res) => {
  try {
    res.status(200).json({ success: true, count: hiredServices.length, data: hiredServices });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching hired services", error: err.message });
  }
};
