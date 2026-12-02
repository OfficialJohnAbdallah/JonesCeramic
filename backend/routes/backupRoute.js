const express = require("express");
const router = express.Router();

const RestrictedApi = require("../middleware/RestrictedApi");

const {
    createBackupController,
    getBackupsController,
    restoreBackupController,
    deleteBackupController
} = require("../controllers/backupController");

// Create backup
router.post("/", RestrictedApi, createBackupController);

// Get all backups
router.get("/", RestrictedApi, getBackupsController);

// Restore backup
router.post("/restore/:id", RestrictedApi, restoreBackupController);

// Delete backup
router.delete("/:id", RestrictedApi, deleteBackupController);

module.exports = router;