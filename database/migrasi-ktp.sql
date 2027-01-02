USE lostfound;

-- security = petugas yang boleh memeriksa KTP & foto wajah
ALTER TABLE users ADD role ENUM('user','security') NOT NULL DEFAULT 'user';

-- Foto TIDAK disimpan di database, hanya nama file di folder privat server
CREATE TABLE claim_documents (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  claim_id    BIGINT UNSIGNED NOT NULL,
  type        ENUM('ktp','wajah') NOT NULL,
  file_name   VARCHAR(255) NULL,      -- dikosongkan setelah file dihapus
  consent_at  DATETIME NOT NULL,
  reviewed_by BIGINT UNSIGNED NULL,
  reviewed_at DATETIME NULL,
  deleted_at  DATETIME NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_dokumen (claim_id, type),
  FOREIGN KEY (claim_id) REFERENCES claims(id) ON DELETE CASCADE,
  FOREIGN KEY (reviewed_by) REFERENCES users(id)
);
