<?php

header("Content-Type: application/json");
include("../config/config.php");

// Start session if not already started
if (session_status() === PHP_SESSION_NONE) {
  session_start();
}


// Check if user is logged in
if (!isset($_SESSION['user_id'])) {
  echo json_encode([
    "error" => "User not logged in"
  ]);
  exit();
}

// Fetch all user data from the database
$user_id = $_SESSION['user_id'];
$sql = "SELECT * FROM member WHERE id = ?";
$stmt = mysqli_prepare($conn, $sql);
mysqli_stmt_bind_param($stmt, "i", $user_id);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);
$user = mysqli_fetch_assoc($result);

// If user is not found, return error
if (!$user) {
  echo json_encode([
    "error" => "User not found"
  ]);
  exit();
}

// Format profile picture path
if (!empty($user['profilepicture'])) {
  $user['profilepicture'] = $user['profilepicture'];
}

// Fetch roles assigned to this staff
$rolesQuery = "SELECT role_id FROM staff_role WHERE staff_id = ? AND `status` = '1'";
$roleStmt = mysqli_prepare($conn, $rolesQuery);
mysqli_stmt_bind_param($roleStmt, "i", $user['id']);
mysqli_stmt_execute($roleStmt);
$rolesResult = mysqli_stmt_get_result($roleStmt);

$roles = [];
while ($role = mysqli_fetch_assoc($rolesResult)) {
  $roles[] = $role['role_id'];
}

// Always return user data, even if no roles exist
$response = [
  "user" => $user,
  "roles" => $roles,
  "isRoleExisting" => !empty($roles),
  "message" => empty($roles) ? "Role is not assigned to staff yet!" : null
];

echo json_encode($response, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);


// Close connections
mysqli_stmt_close($stmt);
mysqli_stmt_close($roleStmt);
mysqli_close($conn);
