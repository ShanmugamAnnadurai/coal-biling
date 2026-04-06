package com.coalbilling.service;

import com.coalbilling.model.SyncMetadata;
import com.coalbilling.model.SyncStatus;
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.io.FileNotFoundException;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.*;
import java.security.MessageDigest;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.atomic.AtomicBoolean;

@Service
public class DbSyncService {

    private static final Logger log = LoggerFactory.getLogger(DbSyncService.class);
    private static final String DB_FILE = "coal_billing.db";
    private static final String DB_BACKUP_FILE = "coal_billing_backup.db";
    private static final String REMOTE_DB_NAME = "coal_billing.db";

    private final GoogleDriveService driveService;

    @Value("${sync.enabled:false}")
    private boolean syncEnabled;

    @Value("${sync.device.id:default}")
    private String deviceId;

    private final AtomicBoolean isDirty = new AtomicBoolean(false);
    private volatile String lastSyncTime;
    private volatile String lastError;
    private volatile boolean synced = false;

    public DbSyncService(GoogleDriveService driveService) {
        this.driveService = driveService;
    }

    @PostConstruct
    public void syncOnStartup() {
        if (!syncEnabled) {
            log.info("Google Drive sync is disabled. Set SYNC_ENABLED=true to enable.");
            return;
        }

        driveService.init();

        if (!driveService.isAvailable()) {
            log.warn("Google Drive not available — sync disabled. Check credentials and GOOGLE_DRIVE_FOLDER_ID.");
            return;
        }

        try {
            Path localDb = Path.of(DB_FILE);
            boolean localExists = Files.exists(localDb);

            SyncMetadata remoteMeta = driveService.downloadMetadata();

            if (!localExists) {
                // No local DB — try to download from Drive
                if (driveService.remoteFileExists(REMOTE_DB_NAME)) {
                    log.info("Local DB not found. Downloading from Google Drive...");
                    driveService.downloadFile(REMOTE_DB_NAME, DB_FILE);
                    synced = true;
                    lastSyncTime = now();
                    log.info("DB downloaded from Drive successfully");
                } else {
                    log.info("No local or remote DB found — starting fresh");
                }
            } else if (remoteMeta != null) {
                long localLastModified = Files.getLastModifiedTime(localDb).toMillis();
                if (remoteMeta.getLastModified() > localLastModified) {
                    log.info("Remote DB is newer. Backing up local and downloading...");
                    Files.copy(localDb, Path.of(DB_BACKUP_FILE), StandardCopyOption.REPLACE_EXISTING);
                    driveService.downloadFile(REMOTE_DB_NAME, DB_FILE);
                    synced = true;
                    lastSyncTime = now();
                    log.info("DB synced from Drive (local backup saved as {})", DB_BACKUP_FILE);
                } else {
                    log.info("Local DB is current — no download needed");
                    synced = true;
                }
            } else {
                log.info("No remote metadata found — local DB is authoritative");
                // Upload current DB as initial sync
                isDirty.set(true);
            }
        } catch (IOException e) {
            lastError = e.getMessage();
            log.warn("Startup sync failed: {}. Continuing with local DB.", e.getMessage());
        }
    }

    @Scheduled(fixedDelayString = "${sync.interval.seconds:60}000")
    public void syncPeriodic() {
        if (!syncEnabled || !driveService.isAvailable()) return;
        if (!isDirty.get()) return;

        try {
            performUpload();
        } catch (IOException e) {
            lastError = e.getMessage();
            log.warn("Periodic sync failed: {}", e.getMessage());
        }
    }

    @PreDestroy
    public void syncOnShutdown() {
        if (!syncEnabled || !driveService.isAvailable()) return;
        if (!isDirty.get()) return;

        log.info("Shutdown sync — uploading dirty DB...");
        try {
            performUpload();
        } catch (IOException e) {
            log.error("Shutdown sync failed: {}. Data may not be backed up.", e.getMessage());
        }
    }

    private void performUpload() throws IOException {
        Path localDb = Path.of(DB_FILE);
        if (!Files.exists(localDb)) return;

        // Check lock — skip if another device is uploading
        SyncMetadata remoteMeta = driveService.downloadMetadata();
        if (remoteMeta != null && remoteMeta.isUploading()
                && !deviceId.equals(remoteMeta.getDeviceId())) {
            log.debug("Another device is uploading — skipping this cycle");
            return;
        }

        // Set uploading lock
        SyncMetadata lockMeta = SyncMetadata.builder()
                .lastModified(System.currentTimeMillis())
                .deviceId(deviceId)
                .uploading(true)
                .build();
        driveService.uploadMetadata(lockMeta);

        try {
            // Copy DB to temp file to avoid uploading mid-write
            Path tempDb = Files.createTempFile("coal_billing_sync_", ".db");
            Files.copy(localDb, tempDb, StandardCopyOption.REPLACE_EXISTING);

            // Upload
            driveService.uploadFile(tempDb.toString(), REMOTE_DB_NAME);
            Files.deleteIfExists(tempDb);

            // Update metadata with lock released
            String checksum = computeMd5(localDb);
            SyncMetadata doneMeta = SyncMetadata.builder()
                    .lastModified(System.currentTimeMillis())
                    .deviceId(deviceId)
                    .dbChecksum(checksum)
                    .uploading(false)
                    .build();
            driveService.uploadMetadata(doneMeta);

            isDirty.set(false);
            synced = true;
            lastSyncTime = now();
            lastError = null;
            log.info("DB uploaded to Google Drive successfully");
        } catch (IOException e) {
            // Release lock on failure
            try {
                SyncMetadata unlockMeta = SyncMetadata.builder()
                        .lastModified(remoteMeta != null ? remoteMeta.getLastModified() : 0)
                        .deviceId(deviceId)
                        .uploading(false)
                        .build();
                driveService.uploadMetadata(unlockMeta);
            } catch (IOException ex) {
                log.warn("Failed to release upload lock: {}", ex.getMessage());
            }
            throw e;
        }
    }

    public void markDirty() {
        if (syncEnabled) {
            isDirty.set(true);
        }
    }

    public SyncStatus forceSync() {
        if (!syncEnabled || !driveService.isAvailable()) {
            return getSyncStatus();
        }
        try {
            isDirty.set(true);
            performUpload();
        } catch (IOException e) {
            lastError = e.getMessage();
            log.warn("Force sync failed: {}", e.getMessage());
        }
        return getSyncStatus();
    }

    public SyncStatus forceDownload() {
        if (!syncEnabled || !driveService.isAvailable()) {
            return getSyncStatus();
        }
        try {
            Path localDb = Path.of(DB_FILE);
            if (Files.exists(localDb)) {
                Files.copy(localDb, Path.of(DB_BACKUP_FILE), StandardCopyOption.REPLACE_EXISTING);
            }
            driveService.downloadFile(REMOTE_DB_NAME, DB_FILE);
            synced = true;
            lastSyncTime = now();
            lastError = null;
            log.info("DB force-downloaded from Google Drive");
        } catch (IOException e) {
            lastError = e.getMessage();
            log.warn("Force download failed: {}", e.getMessage());
        }
        return getSyncStatus();
    }

    public SyncStatus getSyncStatus() {
        return SyncStatus.builder()
                .enabled(syncEnabled)
                .available(driveService.isAvailable())
                .synced(synced)
                .dirty(isDirty.get())
                .lastSyncTime(lastSyncTime)
                .lastError(lastError)
                .build();
    }

    private String computeMd5(Path file) {
        try (InputStream is = Files.newInputStream(file)) {
            MessageDigest md = MessageDigest.getInstance("MD5");
            byte[] buffer = new byte[8192];
            int bytesRead;
            while ((bytesRead = is.read(buffer)) != -1) {
                md.update(buffer, 0, bytesRead);
            }
            byte[] digest = md.digest();
            StringBuilder sb = new StringBuilder();
            for (byte b : digest) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception e) {
            log.warn("Failed to compute MD5: {}", e.getMessage());
            return "unknown";
        }
    }

    private String now() {
        return LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME);
    }
}
