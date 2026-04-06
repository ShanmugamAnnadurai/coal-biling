package com.coalbilling.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SyncMetadata {
    private long lastModified;      // epoch millis
    private String deviceId;        // which device last uploaded
    private String dbChecksum;      // MD5 of .db file
    private boolean uploading;      // lock flag
}
