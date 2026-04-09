-- ============================================================
--  SPOTIFY CLONE — DATABASE SETUP
--  Run this entire file in phpMyAdmin > SQL tab > Go
-- ============================================================

CREATE DATABASE IF NOT EXISTS spotify_clone;
USE spotify_clone;

-- Users
CREATE TABLE IF NOT EXISTS users (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    username   VARCHAR(50)  NOT NULL UNIQUE,
    email      VARCHAR(100) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Master song list
CREATE TABLE IF NOT EXISTS songs (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    title       VARCHAR(100) NOT NULL,
    artist      VARCHAR(100) NOT NULL,
    filename    VARCHAR(255) NOT NULL,
    cover_image VARCHAR(255) DEFAULT 'aa.webp',
    duration    VARCHAR(10)  DEFAULT '00:00'
);

-- Playlists (each user can have many)
CREATE TABLE IF NOT EXISTS playlists (
    id         INT AUTO_INCREMENT PRIMARY KEY,
    user_id    INT NOT NULL,
    name       VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Songs inside playlists
CREATE TABLE IF NOT EXISTS playlist_songs (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    playlist_id INT NOT NULL,
    song_id     INT NOT NULL,
    added_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (playlist_id) REFERENCES playlists(id) ON DELETE CASCADE,
    FOREIGN KEY (song_id)     REFERENCES songs(id)     ON DELETE CASCADE
);

-- Seed songs (Frank Ocean)
INSERT INTO songs (title, artist, filename, cover_image, duration) VALUES
('American Wedding', 'Frank Ocean', '1.mp3', 'aa.webp', '04:10'),
('Trouble',          'Frank Ocean', '2.mp3', 'aa.webp', '03:22'),
('Moon River',       'Frank Ocean', '3.mp3', 'aa.webp', '02:55'),
('Pink + White',     'Frank Ocean', '4.mp3', 'aa.webp', '03:07'),
('Chanel',           'Frank Ocean', '5.mp3', 'aa.webp', '04:13'),
('Nights',           'Frank Ocean', '6.mp3', 'aa.webp', '05:07');
