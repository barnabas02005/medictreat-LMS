<?php

include("../config/config.php");
session_regenerate_id(true); // Prevent session hijacking
include("./function_room.php");

// Get form data
$fullname = $_POST['fullname'];
$email = $_POST['email'];
$mobilenumber = $_POST['mobilenumber'];
$organizationName = $_POST['organization_name'];
$password = hashString($_POST['password']);
$location = $_POST['location'];

// Handle profile picture upload
$profilePicPath = null;
$uploadDir = "../../global_asset/profilepic/";

// Check if the directory exists, if not, create it
if (!is_dir($uploadDir)) {
  if (!mkdir($uploadDir, 0777, true)) {
    echo json_encode(["message" => "Error: Failed to create profile picture directory."]);
    exit;
  }
}

if (isset($_FILES['profile_picture']) && $_FILES['profile_picture']['error'] === 0) {
  $fileName = time() . "_" . basename($_FILES['profile_picture']['name']);
  $targetFile = $uploadDir . $fileName;
  $imageFileType = strtolower(pathinfo($targetFile, PATHINFO_EXTENSION));
  $allowedTypes = ["jpg", "jpeg", "png", "gif"];

  // Check if the file is of a valid type
  if (in_array($imageFileType, $allowedTypes)) {
    if (move_uploaded_file($_FILES['profile_picture']['tmp_name'], $targetFile)) {
      $profilePicPath = $fileName; // Store only the file name (relative path)
    } else {
      echo json_encode(["message" => "Error uploading the file."]);
      exit;
    }
  } else {
    echo json_encode(["message" => "Invalid file type. Only JPG, JPEG, PNG, and GIF are allowed."]);
    exit;
  }
}

// Insert into database
$sql = "INSERT INTO member (fullname, email, mobilenumber, organization_name, `password`, profilepicture, `location`, `status`, date_created) VALUES (?, ?, ?, ?, ?, ?, ?, 1, NOW())";
$stmt = mysqli_prepare($conn, $sql);
mysqli_stmt_bind_param($stmt, "sssssss", $fullname, $email, $mobilenumber, $organizationName, $password, $profilePicPath, $location);

if (mysqli_stmt_execute($stmt)) {
  // Get the last inserted user ID
  $userId = mysqli_insert_id($conn);

  // // Fetch roles assigned to this staff
  // $rolesQuery = "SELECT role_id FROM staff_role WHERE staff_id = ?";
  // $stmt = mysqli_prepare($conn, $rolesQuery);
  // mysqli_stmt_bind_param($stmt, "i", $user['id']);
  // mysqli_stmt_execute($stmt);
  // $rolesResult = mysqli_stmt_get_result($stmt);

  // $_SESSION['roles'] = [];
  // while ($role = mysqli_fetch_assoc($rolesResult)) {
  //   $_SESSION['roles'][] = $role['role_id'];  // Store roles as an array
  // }

  // Store session data
  $role = 1;
  $_SESSION['partner_user_id'] = $userId;
  $_SESSION['partner_role'][] = $role;
    // At least one role is assigned
    echo json_encode([
      "success" => true,
      "message" => "Successfully created account.",
      "redirect" => "../views/dashboard.shtml"
    ]);
} else {
  echo json_encode(["success" => false, "message" => "Error: " . mysqli_error($conn)]);
}

mysqli_stmt_close($stmt);
mysqli_close($conn);
