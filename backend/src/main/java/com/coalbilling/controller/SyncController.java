package com.coalbilling.controller;

import com.coalbilling.model.SyncStatus;
import com.coalbilling.service.DbSyncService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/sync")
public class SyncController {

    private final DbSyncService dbSyncService;

    public SyncController(DbSyncService dbSyncService) {
        this.dbSyncService = dbSyncService;
    }

    @GetMapping("/status")
    public ResponseEntity<SyncStatus> getStatus() {
        return ResponseEntity.ok(dbSyncService.getSyncStatus());
    }

    @PostMapping("/trigger")
    public ResponseEntity<SyncStatus> triggerSync() {
        return ResponseEntity.ok(dbSyncService.forceSync());
    }

    @PostMapping("/download")
    public ResponseEntity<SyncStatus> forceDownload() {
        return ResponseEntity.ok(dbSyncService.forceDownload());
    }
}
