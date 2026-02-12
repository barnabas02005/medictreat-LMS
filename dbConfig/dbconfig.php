<?php
global $databases;
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Ensure session is started only once
if (session_status() === PHP_SESSION_NONE) {
  session_start([
    'cookie_lifetime' => 86400 * 30, // 30 days
    'gc_maxlifetime' => 86400 * 30  // Garbage collection max lifetime
  ]);
}

//  Database configuration in an associative array
$databases  = [
  'staff' => [
    'host' => 'localhost',
    'name' => 'medictreat_staff',
    'user' => 'root',
    'pass' => ''
],
'partner' => [
  'host' => 'localhost',
  'name' => 'medictreat_partner',
  'user' => 'root',
  'pass' => ''
],
'patient' => [
    'host' => 'localhost',
    'name' => 'medictreat_patient',
    'user' => 'root',
    'pass' => ''
],
'comp' => [
    'host' => 'localhost',
    'name' => 'medictreat_comp',
    'user' => 'root',
    'pass' => ''
]
];

/**
 * Returns a MySQLi connection for specified database
 * 
 * @param string $dbkey The database key (e.g, 'staff', 'partner', 'patient', 'comp').
 * @return mysqli
 */

 function getDatabaseConnection($dbkey  = 'staff') {
  global $databases;

  if(!isset($databases[$dbkey])) {
    die(json_encode(["message" => "Invalid database selection."]));
  }

  $dbConfig = $databases[$dbkey];
  $conn = new mysqli($dbConfig['host'], $dbConfig['user'], $dbConfig['pass'], $dbConfig['name']);
  // echo "JESUS IS LORD FOREVER!";

  if ($conn->connect_error) {
    die(json_encode(["message" => "Connection failed: " . $conn->connect_error]));
  }

  return $conn;
 }
?>