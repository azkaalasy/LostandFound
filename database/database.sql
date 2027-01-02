
-- Lost & Found Kampus (MySQL 8)
CREATE DATABASE IF NOT EXISTS lostfound CHARACTER SET utf8mb4;
USE lostfound;

CREATE TABLE users (
  id                BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name              VARCHAR(100) NOT NULL,
  email             VARCHAR(150) NOT NULL UNIQUE,
  password_hash     VARCHAR(255) NULL,          -- NULL jika daftar via Google
  google_id         VARCHAR(100) NULL UNIQUE,
  phone             VARCHAR(20) NULL,
  email_verified_at DATETIME NULL,
  phone_verified_at DATETIME NULL,
  terms_accepted_at DATETIME NOT NULL,
  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Lupa password
CREATE TABLE password_resets (
  token_hash CHAR(64) PRIMARY KEY,
  user_id    BIGINT UNSIGNED NOT NULL,
  expires_at DATETIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE categories (
  id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);
INSERT INTO categories (name) VALUES ('Elektronik'), ('Kartu'), ('Dompet'), ('Kunci'), ('Lainnya');

CREATE TABLE reports (
  id          BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     BIGINT UNSIGNED NOT NULL,
  category_id INT UNSIGNED NOT NULL,
  type        ENUM('ditemukan','hilang') NOT NULL,
  title       VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,                    -- tampil publik
  secret_clue TEXT NULL,                        -- ciri unik, hanya untuk pelapor
  photo_url   VARCHAR(255) NULL,
  location    VARCHAR(150) NOT NULL,
  occurred_at DATETIME NOT NULL,
  held_by     ENUM('penemu','security') NULL,
  status      ENUM('aktif','dikembalikan') NOT NULL DEFAULT 'aktif',
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (category_id) REFERENCES categories(id),
  INDEX idx_cari (status, category_id, occurred_at)
);

CREATE TABLE claims (
  id                   BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  report_id            BIGINT UNSIGNED NOT NULL,
  claimant_id          BIGINT UNSIGNED NOT NULL,
  proof                TEXT NOT NULL,           -- "ciri yang hanya Anda tahu"
  status               ENUM('menunggu','cocok','ditolak','dikembalikan') NOT NULL DEFAULT 'menunggu',
  share_contact_agreed BOOLEAN NOT NULL,
  owner_confirmed_at   DATETIME NULL,
  finder_confirmed_at  DATETIME NULL,
  created_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  -- cegah dua klaim disetujui untuk satu barang
  approved_report_id   BIGINT UNSIGNED GENERATED ALWAYS AS
    (IF(status IN ('cocok','dikembalikan'), report_id, NULL)) VIRTUAL,
  UNIQUE KEY uq_klaim (report_id, claimant_id),
  UNIQUE KEY uq_disetujui (approved_report_id),
  FOREIGN KEY (report_id) REFERENCES reports(id),
  FOREIGN KEY (claimant_id) REFERENCES users(id)
);

CREATE TABLE messages (
  id        BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  claim_id  BIGINT UNSIGNED NOT NULL,
  sender_id BIGINT UNSIGNED NOT NULL,
  body      TEXT NOT NULL,
  read_at   DATETIME NULL,
  sent_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (claim_id) REFERENCES claims(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id)
);

CREATE TABLE notifications (
  id         BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id    BIGINT UNSIGNED NOT NULL,
  type       ENUM('klaim_baru','klaim_cocok','klaim_ditolak','barang_mirip','laporan_selesai') NOT NULL,
  report_id  BIGINT UNSIGNED NULL,
  claim_id   BIGINT UNSIGNED NULL,
  read_at    DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (report_id) REFERENCES reports(id) ON DELETE CASCADE,
  FOREIGN KEY (claim_id) REFERENCES claims(id) ON DELETE CASCADE
);
