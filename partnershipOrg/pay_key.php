<?php
header('Content-Type: application/json'); // Set response header as JSON
$config = include('pay_config.php');

echo json_encode([
    'public_key' => $config['PAYSTACK_PUBLIC_KEY']
]);
?>
