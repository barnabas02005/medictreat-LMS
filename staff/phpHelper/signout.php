<?php
// session_name("user_id");
session_start(); 

// Unset only the session variable related to this microservice
unset($_SESSION['user_id']); 
unset($_SESSION['roles']); 

header("Content-Type: application/json");
echo json_encode(["success" => true]);
exit();
