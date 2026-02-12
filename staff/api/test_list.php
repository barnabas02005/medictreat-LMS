<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET");

// Database Connection
$host = "localhost"; // Change if necessary
$user = "root";      // Change to your DB user
$pass = "";          // Change to your DB password
$dbname = "medictreat_comp"; // Your database name

$conn = new mysqli($host, $user, $pass, $dbname);

// Check connection
if ($conn->connect_error) {
    die(json_encode(["error" => "Database connection failed: " . $conn->connect_error]));
}

// Get optional filter
$type_id = isset($_GET['type_id']) ? intval($_GET['type_id']) : null;

$query  =   "SELECT * FROM test_list WHERE test_type = $type_id";
$response   =   mysqli_query($conn, $query);

$result = [];
while($row=mysqli_fetch_assoc($response)) {
    $result[] = $row;
}

// Return JSON Response
echo json_encode($result, JSON_PRETTY_PRINT);

$conn->close();
?>
