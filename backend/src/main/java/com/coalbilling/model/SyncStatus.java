package com.coalbilling.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SyncStatus {
    private boolean enabled;
    private boolean available;
    private boolean synced;
    private boolean dirty;
    private String lastSyncTime;
    private String lastError;
}
