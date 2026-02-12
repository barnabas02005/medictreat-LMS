<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET");

// Database Connection
$host = "localhost"; 
$user = "root";      
$pass = "";          
$dbname = "medictreat_comp"; 

$conn = new mysqli($host, $user, $pass, $dbname);

// Check connection
if ($conn->connect_error) {
    die(json_encode(["error" => "Database connection failed: " . $conn->connect_error]));
}

// Get optional filter
$params = ['status'];
$statusColumn = null;
$statusValue = null;

foreach ($params as $param) {
    if (isset($_GET[$param])) {
        $statusColumn = urldecode($param); 
        $statusValue = intval($_GET[$param]);
        break;
    }
}

// Build query with proper aliasing
if ($statusColumn) {
    $query = "SELECT COUNT(id) AS count FROM booked_test WHERE $statusColumn = ?";
} else {
    $query = "SELECT COUNT(id) AS count FROM booked_test";
}

$stmt = $conn->prepare($query);

// Bind parameter if a filter is used
if ($statusColumn) {
    $stmt->bind_param("i", $statusValue);
}

$stmt->execute();
$result = $stmt->get_result();
$row = $result->fetch_assoc();

// Return JSON Response as an indexed array with an associative object inside
echo json_encode([$row], JSON_PRETTY_PRINT);

// Close connection
$stmt->close();
$conn->close();
?>
