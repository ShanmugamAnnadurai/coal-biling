package com.coalbilling.service;

import com.coalbilling.model.SyncMetadata;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.api.client.googleapis.javanet.GoogleNetHttpTransport;
import com.google.api.client.http.FileContent;
import com.google.api.client.json.gson.GsonFactory;
import com.google.api.services.drive.Drive;
import com.google.api.services.drive.DriveScopes;
import com.google.api.services.drive.model.File;
import com.google.api.services.drive.model.FileList;
import com.google.auth.http.HttpCredentialsAdapter;
import com.google.auth.oauth2.GoogleCredentials;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.security.GeneralSecurityException;
import java.util.Collections;
import java.util.List;

@Service
public class GoogleDriveService {

    private static final Logger log = LoggerFactory.getLogger(GoogleDriveService.class);
    private static final String METADATA_FILE_NAME = "sync_metadata.json";
    private static final ObjectMapper objectMapper = new ObjectMapper();

    private Drive driveService;

    @Value("${google.drive.folder.id:}")
    private String folderId;

    @Value("${google.credentials.file:credentials.json}")
    private String credentialsFile;

    @Value("${sync.enabled:false}")
    private boolean syncEnabled;

    public void init() {
        if (!syncEnabled) {
            log.info("Sync disabled — skipping Google Drive initialization");
            return;
        }
        try {
            InputStream credStream = getClass().getClassLoader().getResourceAsStream(credentialsFile);
            if (credStream == null) {
                log.warn("Google credentials file not found: {}. Drive sync disabled.", credentialsFile);
                return;
            }

            GoogleCredentials credentials = GoogleCredentials.fromStream(credStream)
                    .createScoped(Collections.singletonList(DriveScopes.DRIVE_FILE));

            driveService = new Drive.Builder(
                    GoogleNetHttpTransport.newTrustedTransport(),
                    GsonFactory.getDefaultInstance(),
                    new HttpCredentialsAdapter(credentials))
                    .setApplicationName("Coal Billing Sync")
                    .build();

            log.info("Google Drive service initialized successfully");
        } catch (IOException | GeneralSecurityException e) {
            log.warn("Failed to initialize Google Drive: {}. Sync disabled.", e.getMessage());
        }
    }

    public boolean isAvailable() {
        return driveService != null && folderId != null && !folderId.isEmpty();
    }

    public String findFile(String fileName) throws IOException {
        FileList result = driveService.files().list()
                .setQ("name = '" + fileName + "' and '" + folderId + "' in parents and trashed = false")
                .setSpaces("drive")
                .setFields("files(id, name, modifiedTime)")
                .setPageSize(1)
                .execute();

        List<File> files = result.getFiles();
        if (files == null || files.isEmpty()) {
            return null;
        }
        return files.get(0).getId();
    }

    public void uploadFile(String localPath, String remoteFileName) throws IOException {
        java.io.File localFile = new java.io.File(localPath);
        if (!localFile.exists()) {
            throw new FileNotFoundException("Local file not found: " + localPath);
        }

        String existingFileId = findFile(remoteFileName);
        FileContent mediaContent = new FileContent("application/octet-stream", localFile);

        if (existingFileId != null) {
            File fileMetadata = new File();
            fileMetadata.setName(remoteFileName);
            driveService.files().update(existingFileId, fileMetadata, mediaContent).execute();
            log.debug("Updated file on Drive: {}", remoteFileName);
        } else {
            File fileMetadata = new File();
            fileMetadata.setName(remoteFileName);
            fileMetadata.setParents(Collections.singletonList(folderId));
            driveService.files().create(fileMetadata, mediaContent)
                    .setFields("id")
                    .execute();
            log.debug("Created file on Drive: {}", remoteFileName);
        }
    }

    public void downloadFile(String remoteFileName, String localPath) throws IOException {
        String fileId = findFile(remoteFileName);
        if (fileId == null) {
            throw new FileNotFoundException("Remote file not found: " + remoteFileName);
        }

        Path targetPath = Path.of(localPath);
        try (InputStream is = driveService.files().get(fileId).executeMediaAsInputStream()) {
            Files.copy(is, targetPath, StandardCopyOption.REPLACE_EXISTING);
        }
        log.debug("Downloaded file from Drive: {} → {}", remoteFileName, localPath);
    }

    public boolean remoteFileExists(String remoteFileName) throws IOException {
        return findFile(remoteFileName) != null;
    }

    public void uploadMetadata(SyncMetadata metadata) throws IOException {
        String json = objectMapper.writeValueAsString(metadata);
        Path tempFile = Files.createTempFile("sync_meta_", ".json");
        Files.writeString(tempFile, json);
        try {
            uploadFile(tempFile.toString(), METADATA_FILE_NAME);
        } finally {
            Files.deleteIfExists(tempFile);
        }
    }

    public SyncMetadata downloadMetadata() throws IOException {
        String fileId = findFile(METADATA_FILE_NAME);
        if (fileId == null) {
            return null;
        }

        try (InputStream is = driveService.files().get(fileId).executeMediaAsInputStream()) {
            return objectMapper.readValue(is, SyncMetadata.class);
        }
    }
}
