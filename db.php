<?php
// db.php — PDO Database Connection
// Edit $username / $password if your XAMPP setup differs

$host     = "localhost";
$dbname   = "spotify_clone";
$username = "root";
$password = "";          // XAMPP default: empty password

try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8",
        $username,
        $password
    );
    $pdo->setAttribute(PDO::ATTR_ERRMODE,            PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

} catch (PDOException $e) {
    header('Content-Type: application/json');
    echo json_encode([
        'success' => false,
        'message' => 'DB connection failed: ' . $e->getMessage()
    ]);
    exit;
}
?>
