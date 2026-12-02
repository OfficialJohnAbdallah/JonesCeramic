const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");
const { randomUUID } = require("crypto");
require("dotenv").config({
    path: path.resolve(__dirname, "../.env")
});

// --------------------------------------------------
// Configuration
// --------------------------------------------------
const PROJECT_ROOT = "/DATA/Documents";
const SERVER_DIR = path.join(PROJECT_ROOT, "server");
const BACKUP_DIR = "/srv/nas/JonesBackups";
const DB_NAME = process.env.DB_NAME;

function runCommand(command, args, options = {}) {
    return new Promise((resolve, reject) => {
        const child = spawn(command, args, {
            ...options,
            shell: false
        });

        let stderr = "";

        child.stderr.on("data", (data) => {
            if (stderr.length < 16000) {
                stderr += data.toString();
            }
        });

        child.on("error", reject);

        child.on("close", (code) => {
            if (code === 0) {
                resolve();
            } else {
                reject(new Error(
                    `${path.basename(command)} failed: ${stderr.trim()}`
                ));
            }
        });
    });
}

function quoteConfigValue(value) {
    return `"${String(value)
        .replace(/\\/g, "\\\\")
        .replace(/"/g, '\\"')}"`;
}

function validateName(name) {
    if (typeof name !== "string") {
        throw new Error("Backup name must be a string");
    }

    const cleanName = name.trim();

    if (!cleanName || cleanName.length > 100) {
        throw new Error("Backup name must be between 1 and 100 characters");
    }

    if (/[\x00-\x1F\x7F]/.test(cleanName)) {
        throw new Error("Backup name contains invalid characters");
    }

    return cleanName;
}

// --------------------------------------------------
// Create Backup
// --------------------------------------------------

async function createBackup(name) {
    const backupName = validateName(name);

    if (!DB_NAME || !process.env.DB_HOST ||
        !process.env.DB_USR || process.env.DB_PASS === undefined) {
        throw new Error("Database environment variables are incomplete");
    }

    if (!fs.existsSync(SERVER_DIR)) {
        throw new Error("Server image directory does not exist");
    }

    await fs.promises.mkdir(BACKUP_DIR, {
        recursive: true,
        mode: 0o700
    });

    const id = `${Date.now()}_${randomUUID()}`;

    const tempDir = path.join(BACKUP_DIR, `.tmp-${id}`);
    const finalDir = path.join(BACKUP_DIR, id);

    const databasePath = path.join(tempDir, "database.sql");
    const imagesPath = path.join(tempDir, "server-files.tar.gz");
    const credentialsPath = path.join(tempDir, ".mysql-client.cnf");

    await fs.promises.mkdir(tempDir, { mode: 0o700 });

    try {
        // 1. Create temporary MySQL credentials file

        const port = Number(process.env.DB_PORT || 3306);

        if (!Number.isInteger(port) || port < 1 || port > 65535) {
            throw new Error("Invalid database port");
        }

        const mysqlConfig = [
            "[client]",
            `host=${quoteConfigValue(process.env.DB_HOST)}`,
            `user=${quoteConfigValue(process.env.DB_USR)}`,
            `password=${quoteConfigValue(process.env.DB_PASS)}`,
            `port=${port}`,
            "protocol=tcp",
            ""
        ].join("\n");

        await fs.promises.writeFile(
            credentialsPath,
            mysqlConfig,
            { mode: 0o600, flag: "wx" }
        );

        // 2. Export database

        const sqlFile = await fs.promises.open(
            databasePath,
            "wx",
            0o600
        );

        try {
            await runCommand("/usr/bin/mysqldump", [
                `--defaults-extra-file=${credentialsPath}`,
                "--single-transaction",
                "--routines",
                "--triggers",
                "--events",
                "--hex-blob",
                "--databases",
                DB_NAME
            ], {
                stdio: ["ignore", sqlFile.fd, "pipe"]
            });
        } finally {
            await sqlFile.close();
        }

        await fs.promises.unlink(credentialsPath);

        // 3. Compress all website images

        await runCommand("/usr/bin/tar", [
            "-czf",
            imagesPath,
            "-C",
            PROJECT_ROOT,
            "server"
        ]);

        // 4. Verify backup files

        const dbStats = await fs.promises.stat(databasePath);
        const imageStats = await fs.promises.stat(imagesPath);

        if (dbStats.size === 0 || imageStats.size === 0) {
            throw new Error("Backup files are empty");
        }

        // 5. Create metadata

        const metadata = {
            id,
            name: backupName,
            createdAt: new Date().toISOString(),
            database: "database.sql",
            images: "server-files.tar.gz",
            databaseSize: dbStats.size,
            imagesSize: imageStats.size,
            totalSize: dbStats.size + imageStats.size,
            status: "complete"
        };

        await fs.promises.writeFile(
            path.join(tempDir, "metadata.json"),
            JSON.stringify(metadata, null, 4),
            { mode: 0o600, flag: "wx" }
        );

        // 6. Publish completed backup atomically

        await fs.promises.rename(tempDir, finalDir);

        return metadata;

    } catch (error) {
        // Never leave an incomplete backup

        await fs.promises.rm(tempDir, {
            recursive: true,
            force: true
        });

        throw error;
    }
}


// --------------------------------------------------
// Get All Backups
// --------------------------------------------------

async function getBackups() {
    await fs.promises.mkdir(BACKUP_DIR, {
        recursive: true,
        mode: 0o700
    });

    const entries = await fs.promises.readdir(BACKUP_DIR, {
        withFileTypes: true
    });

    const backups = [];

    for (const entry of entries) {
        // Ignore temporary directories
        if (!entry.isDirectory() || entry.name.startsWith(".tmp-")) {
            continue;
        }

        const backupPath = path.join(BACKUP_DIR, entry.name);
        const metadataPath = path.join(backupPath, "metadata.json");

        try {
            const metadata = JSON.parse(
                await fs.promises.readFile(metadataPath, "utf8")
            );

            // Only list backups with valid metadata
            if (
                metadata.id !== entry.name ||
                metadata.status !== "complete" ||
                typeof metadata.name !== "string" ||
                typeof metadata.createdAt !== "string"
            ) {
                continue;
            }

            backups.push(metadata);

        } catch (error) {
            // Ignore incomplete or corrupted backup directories
            continue;
        }
    }

    // Newest backups first
    backups.sort((a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    );

    return backups;
}

const { randomUUID } = require("crypto");

// --------------------------------------------------
// Validate Backup ID
// --------------------------------------------------

function validateBackupId(id) {
    if (
        typeof id !== "string" ||
        !/^\d+_[0-9a-f-]{36}$/i.test(id)
    ) {
        throw new Error("Invalid backup ID");
    }

    return id;
}

// --------------------------------------------------
// Validate Image Archive
// --------------------------------------------------

async function validateImageArchive(archivePath) {
    const { stdout } = await new Promise((resolve, reject) => {
        const child = spawn("/usr/bin/tar", [
            "-tzf",
            archivePath
        ]);

        let stdout = "";
        let stderr = "";

        child.stdout.on("data", data => {
            stdout += data.toString();

            if (stdout.length > 50 * 1024 * 1024) {
                child.kill();
                reject(new Error("Archive listing is too large"));
            }
        });

        child.stderr.on("data", data => {
            stderr += data.toString();
        });

        child.on("error", reject);

        child.on("close", code => {
            if (code === 0) {
                resolve({ stdout });
            } else {
                reject(new Error(stderr || "Invalid image archive"));
            }
        });
    });

    const entries = stdout.split("\n").filter(Boolean);

    if (entries.length === 0) {
        throw new Error("Image archive is empty");
    }

    for (const entry of entries) {
        const normalized = path.posix.normalize(entry);

        if (
            path.posix.isAbsolute(entry) ||
            normalized === ".." ||
            normalized.startsWith("../") ||
            !normalized.startsWith("server/")
        ) {
            throw new Error("Unsafe path found in image archive");
        }
    }
}

// --------------------------------------------------
// Restore Database
// --------------------------------------------------

async function restoreDatabase(sqlPath, credentialsPath) {
    const dbName = process.env.DB_NAME;

    if (!/^[a-zA-Z0-9_$]+$/.test(dbName || "")) {
        throw new Error("Invalid database name");
    }

    const quotedDB = `\`${dbName}\``;

    // Replace the entire database
    await runCommand("/usr/bin/mysql", [
        `--defaults-extra-file=${credentialsPath}`,
        "--execute",
        `DROP DATABASE IF EXISTS ${quotedDB}; CREATE DATABASE ${quotedDB} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
    ]);

    // Import the selected SQL backup
    const sqlFile = await fs.promises.open(sqlPath, "r");

    try {
        await runCommand("/usr/bin/mysql", [
            `--defaults-extra-file=${credentialsPath}`
        ], {
            stdio: [sqlFile.fd, "ignore", "pipe"]
        });
    } finally {
        await sqlFile.close();
    }
}

// --------------------------------------------------
// Restore Backup
// --------------------------------------------------

async function restoreBackup(id) {
    validateBackupId(id);

    const backupPath = path.join(BACKUP_DIR, id);

    // 1. Validate backup files

    const metadataPath = path.join(backupPath, "metadata.json");
    const databasePath = path.join(backupPath, "database.sql");
    const imagesPath = path.join(backupPath, "server-files.tar.gz");

    const metadata = JSON.parse(
        await fs.promises.readFile(metadataPath, "utf8")
    );

    if (
        metadata.id !== id ||
        metadata.status !== "complete" ||
        metadata.database !== "database.sql" ||
        metadata.images !== "server-files.tar.gz"
    ) {
        throw new Error("Invalid backup metadata");
    }

    for (const file of [databasePath, imagesPath]) {
        const stats = await fs.promises.lstat(file);

        if (!stats.isFile() || stats.isSymbolicLink() || stats.size === 0) {
            throw new Error("Backup contains missing or invalid files");
        }
    }

    // 2. Validate the archive before extraction

    await validateImageArchive(imagesPath);

    // 3. Create an automatic safety backup

    const safetyBackup = await createBackup(
        `Safety before restoring ${metadata.name}`
    );

    const token = randomUUID();

    const stagingRoot = path.join(
        PROJECT_ROOT,
        `.restore-${token}`
    );

    const oldServerDir = path.join(
        PROJECT_ROOT,
        `.server-old-${token}`
    );

    const credentialsPath = path.join(
        stagingRoot,
        ".mysql-client.cnf"
    );

    let oldServerMoved = false;
    let newServerInstalled = false;
    let databaseRestoreStarted = false;

    try {
        await fs.promises.mkdir(stagingRoot, {
            mode: 0o700
        });

        // 4. Prepare database credentials

        const port = Number(process.env.DB_PORT || 3306);

        if (!Number.isInteger(port) || port < 1 || port > 65535) {
            throw new Error("Invalid database port");
        }

        const mysqlConfig = [
            "[client]",
            `host=${quoteConfigValue(process.env.DB_HOST)}`,
            `user=${quoteConfigValue(process.env.DB_USR)}`,
            `password=${quoteConfigValue(process.env.DB_PASS)}`,
            `port=${port}`,
            "protocol=tcp",
            ""
        ].join("\n");

        await fs.promises.writeFile(
            credentialsPath,
            mysqlConfig,
            { mode: 0o600, flag: "wx" }
        );

        // 5. Extract images into temporary directory

        await runCommand("/usr/bin/tar", [
            "--no-same-owner",
            "--no-same-permissions",
            "-xzf",
            imagesPath,
            "-C",
            stagingRoot
        ]);

        const stagedServerDir = path.join(stagingRoot, "server");

        const stagedStats = await fs.promises.lstat(stagedServerDir);

        if (!stagedStats.isDirectory() || stagedStats.isSymbolicLink()) {
            throw new Error("Invalid extracted server directory");
        }

        // 6. Replace current image directory

        await fs.promises.rename(SERVER_DIR, oldServerDir);
        oldServerMoved = true;

        await fs.promises.rename(stagedServerDir, SERVER_DIR);
        newServerInstalled = true;

        // 7. Restore database

        databaseRestoreStarted = true;

        await restoreDatabase(databasePath, credentialsPath);

        // 8. Restoration succeeded

        await fs.promises.rm(oldServerDir, {
            recursive: true,
            force: true
        });

        return {
            success: true,
            restoredBackup: {
                id: metadata.id,
                name: metadata.name
            },
            safetyBackupId: safetyBackup.id
        };

    } catch (error) {
        // 9. Roll back database if necessary

        let rollbackError = null;

        if (databaseRestoreStarted) {
            try {
                await restoreDatabase(
                    path.join(BACKUP_DIR, safetyBackup.id, "database.sql"),
                    credentialsPath
                );
            } catch (err) {
                rollbackError = err;
            }
        }

        // 10. Roll back images

        try {
            if (oldServerMoved) {
                await fs.promises.rm(SERVER_DIR, {
                    recursive: true,
                    force: true
                });

                await fs.promises.rename(oldServerDir, SERVER_DIR);
            }
        } catch (err) {
            rollbackError = rollbackError || err;
        }

        if (rollbackError) {
            throw new Error(
                `RESTORATION FAILED: ${error.message}. ` +
                `ROLLBACK ALSO FAILED: ${rollbackError.message}. ` +
                `Manual recovery is required.`
            );
        }

        throw error;

    } finally {
        // Remove temporary credentials and extracted files

        await fs.promises.rm(stagingRoot, {
            recursive: true,
            force: true
        });
    }
}
// --------------------------------------------------
// Delete Backup
// --------------------------------------------------

async function deleteBackup(id) {
    validateBackupId(id);

    const backupPath = path.join(BACKUP_DIR, id);
    const metadataPath = path.join(backupPath, "metadata.json");

    // Check that the backup exists
    let stats;

    try {
        stats = await fs.promises.lstat(backupPath);
    } catch (error) {
        if (error.code === "ENOENT") {
            const notFound = new Error("Backup not found");
            notFound.code = "BACKUP_NOT_FOUND";
            throw notFound;
        }

        throw error;
    }

    if (!stats.isDirectory() || stats.isSymbolicLink()) {
        throw new Error("Invalid backup directory");
    }

    // Verify backup metadata before deletion
    const metadata = JSON.parse(
        await fs.promises.readFile(metadataPath, "utf8")
    );

    if (
        metadata.id !== id ||
        metadata.status !== "complete"
    ) {
        throw new Error("Invalid backup metadata");
    }

    // Delete the backup directory and its contents
    await fs.promises.rm(backupPath, {
        recursive: true,
        force: false
    });

    return {
        success: true,
        deletedBackup: {
            id: metadata.id,
            name: metadata.name,
            createdAt: metadata.createdAt
        }
    };
}


module.exports = {
    createBackup,
    getBackups,
    restoreBackup,
    deleteBackup
};
