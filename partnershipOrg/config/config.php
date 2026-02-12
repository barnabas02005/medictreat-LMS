<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Ensure session is started only once
if (session_status() === PHP_SESSION_NONE) {
  session_start([
    'cookie_lifetime' => 86400 * 30, // 30 days
    'gc_maxlifetime' => 86400 * 30  // Garbage collection max lifetime
  ]);
}

// Database connection
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "medictreat_partner";

$conn = mysqli_connect($servername, $username, $password, $dbname);

if (!$conn) {
  die(json_encode(["message" => "Connection failed: " . mysqli_connect_error()]));
}
