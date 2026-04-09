<?php
// playlist.php — Playlist API
// Actions: get_playlists, create_playlist, get_songs, add_song, remove_song, get_all_songs
session_start();
require 'db.php';
header('Content-Type: application/json');

if (empty($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not logged in.']);
    exit;
}

$userId = $_SESSION['user_id'];
$action = $_REQUEST['action'] ?? '';

switch ($action) {

    // ── All playlists for this user ───────────────────────────────────────────
    case 'get_playlists':
        $stmt = $pdo->prepare("SELECT * FROM playlists WHERE user_id = ? ORDER BY created_at DESC");
        $stmt->execute([$userId]);
        echo json_encode(['success' => true, 'playlists' => $stmt->fetchAll()]);
        break;

    // ── Create new playlist ───────────────────────────────────────────────────
    case 'create_playlist':
        $name = trim($_POST['name'] ?? '');
        if (!$name) { echo json_encode(['success' => false, 'message' => 'Name is required.']); break; }
        $stmt = $pdo->prepare("INSERT INTO playlists (user_id, name) VALUES (?, ?)");
        $stmt->execute([$userId, $name]);
        echo json_encode(['success' => true, 'playlist_id' => $pdo->lastInsertId(), 'name' => $name]);
        break;

    // ── Songs in a specific playlist ──────────────────────────────────────────
    case 'get_songs':
        $pid = (int)($_REQUEST['playlist_id'] ?? 0);
        $chk = $pdo->prepare("SELECT id FROM playlists WHERE id = ? AND user_id = ?");
        $chk->execute([$pid, $userId]);
        if (!$chk->fetch()) { echo json_encode(['success' => false, 'message' => 'Playlist not found.']); break; }
        $stmt = $pdo->prepare("
            SELECT s.*, ps.id AS ps_id, ps.added_at
            FROM playlist_songs ps
            JOIN songs s ON s.id = ps.song_id
            WHERE ps.playlist_id = ?
            ORDER BY ps.added_at ASC
        ");
        $stmt->execute([$pid]);
        echo json_encode(['success' => true, 'songs' => $stmt->fetchAll()]);
        break;

    // ── Add song to playlist ──────────────────────────────────────────────────
    case 'add_song':
        $pid = (int)($_POST['playlist_id'] ?? 0);
        $sid = (int)($_POST['song_id']     ?? 0);
        $chk = $pdo->prepare("SELECT id FROM playlists WHERE id = ? AND user_id = ?");
        $chk->execute([$pid, $userId]);
        if (!$chk->fetch()) { echo json_encode(['success' => false, 'message' => 'Playlist not found.']); break; }
        $dup = $pdo->prepare("SELECT id FROM playlist_songs WHERE playlist_id = ? AND song_id = ?");
        $dup->execute([$pid, $sid]);
        if ($dup->fetch()) { echo json_encode(['success' => false, 'message' => 'Already in playlist.']); break; }
        $stmt = $pdo->prepare("INSERT INTO playlist_songs (playlist_id, song_id) VALUES (?, ?)");
        $stmt->execute([$pid, $sid]);
        echo json_encode(['success' => true, 'message' => 'Song added!']);
        break;

    // ── Remove song from playlist ─────────────────────────────────────────────
    case 'remove_song':
        $pid = (int)($_POST['playlist_id'] ?? 0);
        $sid = (int)($_POST['song_id']     ?? 0);
        $chk = $pdo->prepare("SELECT id FROM playlists WHERE id = ? AND user_id = ?");
        $chk->execute([$pid, $userId]);
        if (!$chk->fetch()) { echo json_encode(['success' => false, 'message' => 'Playlist not found.']); break; }
        $stmt = $pdo->prepare("DELETE FROM playlist_songs WHERE playlist_id = ? AND song_id = ?");
        $stmt->execute([$pid, $sid]);
        echo json_encode(['success' => true, 'message' => 'Song removed.']);
        break;

    // ── All songs (master list) ────────────────────────────────────────────────
    case 'get_all_songs':
        $stmt = $pdo->query("SELECT * FROM songs ORDER BY id ASC");
        echo json_encode(['success' => true, 'songs' => $stmt->fetchAll()]);
        break;

    default:
        echo json_encode(['success' => false, 'message' => 'Unknown action.']);
}
?>
