<?php
// save_sensor_data.php
header('Content-Type: application/json');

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
    echo json_encode(["error" => "Database connection failed"]);
    exit();
}

// Get POST data
$data = json_decode(file_get_contents('php://input'), true);

if (!$data) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid JSON data"]);
    exit();
}

// Prepare and bind
$stmt = $conn->prepare("INSERT INTO sensor_data (aqi, pm25, pm10, no2, so2, o3, co, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
$stmt->bind_param("idddddds", $aqi, $pm25, $pm10, $no2, $so2, $o3, $co, $timestamp);

$aqi = $data['aqi'];
$pm25 = $data['pollutants']['pm25'];
$pm10 = $data['pollutants']['pm10'];
$no2 = $data['pollutants']['no2'];
$so2 = $data['pollutants']['so2'];
$o3 = $data['pollutants']['o3'];
$co = $data['pollutants']['co'];
$timestamp = date('Y-m-d H:i:s', strtotime($data['timestamp']));

if ($stmt->execute()) {
    echo json_encode(["success" => true]);
} else {
    http_response_code(500);
    echo json_encode(["error" => "Failed to insert data"]);
}

$stmt->close();
$conn->close();
?>
