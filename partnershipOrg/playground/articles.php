<?php
header("Content-Type: application/json");

// Replace with your actual DB credentials
$conn = new mysqli("localhost", "root", "", "medictreat_comp");

if ($conn->connect_error) {
    die(json_encode(["error" => "Database connection failed"]));
}

$sql = "SELECT id, test_type, test_name FROM test_list";
$result = $conn->query($sql);

$articles = [];
while ($row = $result->fetch_assoc()) {
    $articles[] = $row;
}

echo json_encode($articles);
$conn->close();
?>
