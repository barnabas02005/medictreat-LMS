<?php

include("../config/config.php");
session_regenerate_id(true); // Prevent session hijacking
include("./function_room.php");

// Get form data
$login = $_POST['login'];
$password = $_POST['password'];

// Fetch user from the database
$sql = "SELECT * FROM member WHERE email = ? OR mobilenumber = ? OR displayname = ?";
$stmt = mysqli_prepare($conn, $sql);
mysqli_stmt_bind_param($stmt, "sss", $login, $login, $login);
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
  $_SESSION['user_id'] = $user['id'];
  $_SESSION['displayname'] = $user['displayname'];
  $_SESSION['email'] = $user['email'];
  $_SESSION['profilepicture'] = $user['profilepicture']; // Store profile picture filename

  // Fetch user roles
  $rolesQuery = "SELECT role_id FROM staff_role WHERE staff_id = ? AND `status` = '1'";
  $stmt = mysqli_prepare($conn, $rolesQuery);
  mysqli_stmt_bind_param($stmt, "i", $user['id']);
  mysqli_stmt_execute($stmt);
  $rolesResult = mysqli_stmt_get_result($stmt);

  $_SESSION['roles'] = [];
  while ($role = mysqli_fetch_assoc($rolesResult)) {
    $_SESSION['roles'][] = $role['role_id'];  // Store roles as an array
  }

  // Determine redirect path
  $redirectUrl = (count($_SESSION['roles']) > 0) ? "../views/dashboard.shtml" : "../views/assignRole.html";

  echo json_encode([
    "success" => true,
    "message" => "Login successful.",
    "redirect" => $redirectUrl
  ]);
}

mysqli_stmt_close($stmt);
mysqli_close($conn);
