<?php
// check_session.php — called by JS to verify the user is logged in
session_start();
header('Content-Type: application/json');

if (!empty($_SESSION['user_id'])) {
    echo json_encode([
        'logged_in' => true,
        'user_id'   => $_SESSION['user_id'],
        'username'  => $_SESSION['username']
    ]);
} else {
    echo json_encode(['logged_in' => false]);
}
?>
