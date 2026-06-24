<?php
// save_feedback.php

// Enable error reporting for debugging
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Allow CORS for local development (adjust origin as needed)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Database connection parameters
$servername = "localhost";
$username = "root";
$password = ""; // set your MySQL root password
$dbname = "air_quality_db";

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["error" => "Database connection failed: " . $conn->connect_error]);
    exit();
}

// Get POST data
$data = json_decode(file_get_contents('php://input'), true);

if (!$data || !isset($data['name']) || !isset($data['email']) || !isset($data['feedback'])) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid input data"]);
    exit();
}

// Prepare and bind
$stmt = $conn->prepare("INSERT INTO user_feedback (name, email, feedback, submitted_at) VALUES (?, ?, ?, NOW())");
if (!$stmt) {
    http_response_code(500);
    echo json_encode(["error" => "Prepare statement failed: " . $conn->error]);
    exit();
}

$stmt->bind_param("sss", $name, $email, $feedback);

$name = $data['name'];
$email = $data['email'];
$feedback = $data['feedback'];

if ($stmt->execute()) {
    echo json_encode(["success" => true]);
} else {
    http_response_code(500);
    echo json_encode(["error" => "Failed to insert feedback: " . $stmt->error]);
}

$stmt->close();
$conn->close();
?>
