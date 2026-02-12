<?php
header('Content-Type: application/json');

$config = include('../pay_config.php');
$paystackSecretKey = $config['PAYSTACK_SECRET_KEY'];

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['amount'])) {
    echo json_encode(["success" => false, "message" => "Amount is required"]);
    exit;
}

$amountInKobo = $data['amount'] * 100; // Convert Naira to Kobo

// Generate a unique transaction reference
$reference = "TXN_" . time() . "_" . rand(1000, 9999);

// Paystack API request
$paystackUrl = $config['PAYSTACK_BASE_URL'] . "/transaction/initialize";
$fields = [
    'email' => 'medictreat@gmail.com', // Replace with dynamic customer email if needed
    'amount' => $amountInKobo,
    'currency' => "NGN",
    'reference' => $reference
];

$ch = curl_init();
curl_setopt($ch, CURLOPT_URL, $paystackUrl);
curl_setopt($ch, CURLOPT_POST, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    "Authorization: Bearer $paystackSecretKey",
    "Content-Type: application/json"
]);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($fields));
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$response = curl_exec($ch);
curl_close($ch);

$result = json_decode($response, true);

if (isset($result['data']['authorization_url'])) {
    echo json_encode([
        "success" => true,
        "message" => "Payment initialized",
        "reference" => $reference,
        "payment_url" => $result['data']['authorization_url']
    ]);
} else {
    echo json_encode(["success" => false, "message" => "Payment initialization failed"]);
}
?>
