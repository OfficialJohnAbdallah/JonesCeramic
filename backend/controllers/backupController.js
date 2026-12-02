const {
    createBackup,
    getBackups,
    restoreBackup,
    deleteBackup
} = require("../services/backupService");
// --------------------------------------
// Create Backup
// --------------------------------------
const createBackupController = async (req, res) => {
    try {
        const { name } = req.body;

        if (!name || typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Backup name is required"
            });
        }

        const backup = await createBackup(name);

        return res.status(201).json({
            success: true,
            message: "Backup created successfully",
            backup
        });

    } catch (error) {
        console.error("Create backup error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to create backup"
        });
    }
};

// --------------------------------------
// Get All Backups
// --------------------------------------
const getBackupsController = async (req, res) => {
    try {
        const backups = await getBackups();

        return res.status(200).json({
            success: true,
            count: backups.length,
            backups
        });

    } catch (error) {
        console.error("Get backups error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve backups"
        });
    }
};

// --------------------------------------
// Restore Backup
// --------------------------------------
const restoreBackupController = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Backup ID is required"
            });
        }

        const result = await restoreBackup(id);

        return res.status(200).json({
            success: true,
            message: "Backup restored successfully",
            result
        });

    } catch (error) {
        console.error("Restore backup error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to restore backup"
        });
    }
};

// --------------------------------------
// Delete Backup
// --------------------------------------

const deleteBackupController = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: "Backup ID is required"
            });
        }

        const result = await deleteBackup(id);

        return res.status(200).json({
            success: true,
            message: "Backup deleted successfully",
            result
        });

    } catch (error) {
        console.error("Delete backup error:", error);

        if (error.code === "BACKUP_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Backup not found"
            });
        }

        if (error.message === "Invalid backup ID") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to delete backup"
        });
    }
};

module.exports = {
    createBackupController,
    getBackupsController,
    restoreBackupController,
    deleteBackupController
};