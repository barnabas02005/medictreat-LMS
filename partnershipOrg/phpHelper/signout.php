<?php
// session_name("partner_user_id");
session_start(); 

// Unset only the session variable related to this microservice
unset($_SESSION['partner_user_id']); 
unset($_SESSION['partner_role']); 

header("Content-Type: application/json");
echo json_encode(["success" => true]);
exit();