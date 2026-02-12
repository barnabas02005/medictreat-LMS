<?php

include("../config/config.php");
session_regenerate_id(true); // Prevent session hijacking
include("./function_room.php");

// Get form data
$login = $_POST['login'];
$password = $_POST['password'];

// Fetch user from the database
$sql = "SELECT * FROM member WHERE email = ? OR mobilenumber = ?";
$stmt = mysqli_prepare($conn, $sql);
mysqli_stmt_bind_param($stmt, "ss", $login, $login);
mysqli_stmt_execute($stmt);
$result = mysqli_stmt_get_result($stmt);
$user = mysqli_fetch_assoc($result);

if (!$user) {
  // User does not exist
  echo json_encode(["success" => false, "message" => "This account $login doesn't exist."]);
} elseif (!verifyHashedString($password, $user['password'])) {
  // Password is incorrect
  echo json_encode(["success" => false, "message" => "You've entered an incorrect password. Please try again."]);
} else {
  // Successful login
  $_SESSION['partner_user_id'] = $user['id'];

  // Fetch user roles
  $role = 1;
  $_SESSION['partner_role'][] = $role;  // Store roles as an array


  // Determine redirect path
  $redirectUrl = (count($_SESSION['partner_role']) > 0) ? "../views/dashboard.shtml" : "../views/assignRole.html";

  echo json_encode([
    "success" => true,
    "message" => "Login successful.",
    "redirect" => $redirectUrl
  ]);
}

mysqli_stmt_close($stmt);
mysqli_close($conn);
