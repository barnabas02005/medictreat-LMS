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

// Fetch Test Types
$testTypesQuery = "SELECT id, type FROM test_type WHERE status = '1'";
if ($type_id) {
    $testTypesQuery .= " AND id = ?";
}
$testTypesQuery .= " ORDER BY type";

$stmt = $conn->prepare($testTypesQuery);
if ($type_id) {
    $stmt->bind_param("i", $type_id);
}
$stmt->execute();
$testTypesResult = $stmt->get_result();

$labTests = [];

while ($row = $testTypesResult->fetch_assoc()) {
    $testTypeId = $row["id"];

    // Fetch Associated Tests
    $testsQuery = "SELECT * FROM test_list WHERE test_type = ? AND status = '1' ORDER BY test_name";
    $testStmt = $conn->prepare($testsQuery);
    $testStmt->bind_param("i", $testTypeId);
    $testStmt->execute();
    $testsResult = $testStmt->get_result();

    $tests = [];
    while ($testRow = $testsResult->fetch_assoc()) {
        $tests[] = $testRow;
    }

    // Fetch Booked Tests for this Test Type
    $bookedQuery = "SELECT * FROM booked_test WHERE test_id IN (SELECT id FROM test_list WHERE test_type = ?)";
    $bookedStmt = $conn->prepare($bookedQuery);
    $bookedStmt->bind_param("i", $testTypeId);
    $bookedStmt->execute();
    $bookedResult = $bookedStmt->get_result();

    $bookedTests = [];
    while ($bookedRow = $bookedResult->fetch_assoc()) {
        $bookedTests[] = $bookedRow;
    }

    // Add test type with its tests and booked tests to the response array
    $labTests[] = [
        "type_id" => $row["id"],
        "type_name" => $row["type"],
        "tests" => $tests,
        "booked_tests" => $bookedTests
    ];
}

// Return JSON Response
echo json_encode($labTests, JSON_PRETTY_PRINT);

$conn->close();
?>
