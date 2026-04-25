const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/servicesController");

// Services CRUD
router.get("/services", ctrl.getAllServices);
router.get("/services/:id", ctrl.getServiceById);
router.post("/services", ctrl.addService);        // Bonus

// Save / Hire
router.post("/save", ctrl.saveService);
router.post("/hire", ctrl.hireService);
router.get("/saved", ctrl.getSavedServices);
router.get("/hired", ctrl.getHiredServices);

module.exports = router;
