<?php
include("../../dbConfig/dbconfig.php");

// Connect to medictreat_comp database for test bookings
$compConn = getDatabaseConnection('comp');

// Connect to medictreat_patient database for patient records
$patientConn = getDatabaseConnection('patient');

session_regenerate_id(true); // Prevent session hijacking
include("./function_room.php");

if (!empty($_SESSION["user_id"]) && is_scalar($_SESSION["user_id"])) {
  $refer_id = $_SESSION["user_id"] . "_stf";
} else {
  // Handle cases where user_id is not set or invalid
  exit();
  // $refer_id = "guest_stf"; // Default value
}

// Use $refer_id safely
// echo $refer_id;

// Check if partner_user_id is set in the session
if (!isset($refer_id) || empty($refer_id)) {
    echo json_encode(["success" => false, "message" => "Error: Partner user ID is missing."]);
    exit;
}

// Get form data
$laboratoryTests = $_POST['labtest']; // Expecting an array of tests (checkboxes)
$fullname = $_POST['fullname'];
$gender = $_POST['gender'];
$age = $_POST['age'];
$mobilenumber = $_POST['mobilenumber'];
$who_entered = "staff";
$gradient_color = generateGradient();
$balanceDue;
if (isset($_POST['balance_due'])) {
    $balanceDue = ($_POST['balance_due'] === "null") ? null : $_POST['balance_due'];
    
} else {
    echo "balance_due not set!";
    exit();
}
$paid = isset($_POST['test_paid']) && $_POST['test_paid'] !== '' ? (int)$_POST['test_paid'] : 0; 
$paid_full = isset($_POST['paid_full']) && $_POST['paid_full'] !== '' ? (int)$_POST['paid_full'] : 0; 
$payment_reference_id = isset($_POST['payment_reference_id']) && $_POST['payment_reference_id'] !== '' ? $_POST['payment_reference_id'] : NULL; // Default to NULL if empty


// Function to generate a random user ID: 6 digits and 3 letters (shuffled)
function generateUserId() {
    $digits = strval(rand(100000, 999999)); // 6 random digits
    $letters = '';
    for ($i = 0; $i < 3; $i++) {
        $letters .= chr(rand(65, 90)); // 3 random uppercase letters
    }
    return str_shuffle($digits . $letters);
}

// Function to generate a random test ID: 4 digits and 2 letters (shuffled)
function generateTestId() {
    $digits = strval(rand(1000, 9999)); // 4 random digits
    $letters = '';
    for ($i = 0; $i < 2; $i++) {
        $letters .= chr(rand(65, 90)); // 2 random uppercase letters
    }
    return str_shuffle($digits . $letters);
}

// Check if patient already exists using mobilenumber in medictreat_patient
$sqlCheck = "SELECT patient_id FROM patient_list WHERE mobilenumber = ? AND mobilenumber != '' OR mobilenumber != null";
$stmtCheck = mysqli_prepare($patientConn, $sqlCheck);
mysqli_stmt_bind_param($stmtCheck, "s", $mobilenumber);
mysqli_stmt_execute($stmtCheck);
mysqli_stmt_bind_result($stmtCheck, $patientId);
mysqli_stmt_fetch($stmtCheck);
mysqli_stmt_close($stmtCheck);

if (!$patientId) {
    // Patient doesn't exist, create new patient
    $patientId = generateUserId();
    $sqlInsertPatient = "INSERT INTO patient_list (patient_id, fullname, gender, age, mobilenumber, gradient_color, `status`, date_added) VALUES (?, ?, ?, ?, ?, ?, 1, NOW())";
    $stmtPatient = mysqli_prepare($patientConn, $sqlInsertPatient);
    if (!$stmtPatient) {
        echo json_encode(["success" => false, "message" => "Error preparing patient insert: " . mysqli_error($patientConn)]);
        exit;
    }
    mysqli_stmt_bind_param($stmtPatient, "ssssss", $patientId, $fullname, $gender, $age, $mobilenumber, $gradient_color);
    if (!mysqli_stmt_execute($stmtPatient)) {
        echo json_encode(["success" => false, "message" => "Error inserting patient: " . mysqli_stmt_error($stmtPatient)]);
        exit;
    }
    mysqli_stmt_close($stmtPatient);
}

// // Send response immediately so client doesn't wait
// echo json_encode(["success" => true, "message" => "User processed. Test booking is in progress."]);

// // Flush output to send response to the client before processing continues
// if (function_exists('fastcgi_finish_request')) {
//     fastcgi_finish_request();  // Works in FastCGI environments
// } else {
//     ignore_user_abort(true);
//     ob_flush();
//     flush();
// }

// Process the laboratory test booking in the background
$sqlInsertTest = "INSERT INTO booked_test (test_book_id, patient_id, test_id, refer_id, test_paid, payment_reference_id, who_entered,`status`, date_booked) VALUES (?, ?, ?, ?, ?, ?, ?, 22, NOW())";
$stmtTest = mysqli_prepare($compConn, $sqlInsertTest);

if (!$stmtTest) {
    error_log("Error preparing test insert: " . mysqli_error($compConn));
} else {
    if (!is_array($laboratoryTests)) {
        $laboratoryTests = [$laboratoryTests]; // Convert to array if it's a single value
    }

    $testId = generateTestId(); // Generate one test ID for all tests in this request
    $responseMessages = [];

    foreach ($laboratoryTests as $test) {
        mysqli_stmt_bind_param($stmtTest, "ssisiss", $testId, $patientId, $test, $refer_id, $paid, $payment_reference_id, $who_entered);
        if (!mysqli_stmt_execute($stmtTest)) {
            error_log("Error booking test ($test): " . mysqli_stmt_error($stmtTest));
            $responseMessages[] = "Error booking test: $test";
        } else {
            $responseMessages[] = "Test $test booked successfully.";
        }
    }
    mysqli_stmt_close($stmtTest);

    if ($balanceDue !== null && $balanceDue !== 0 && !empty($balanceDue)) {
           // Insert into balance_due table (comp database)
            $sqlInsertBalanceDue = "INSERT INTO balance_due (test_id, patient_id, paid_full, balance_due, `status`, date_added) VALUES (?, ?, ?, ?, 1, NOW())";
            $stmtBalanceDue = mysqli_prepare($compConn, $sqlInsertBalanceDue);

            if (!$stmtBalanceDue) {
                error_log("Error preparing balance_due insert: " . mysqli_error($compConn));
            } else {
                mysqli_stmt_bind_param($stmtBalanceDue, "ssid", $testId, $patientId, $paid_full, $balanceDue);
                if (!mysqli_stmt_execute($stmtBalanceDue)) {
                    error_log("Error inserting balance due: " . mysqli_stmt_error($stmtBalanceDue));
                    $responseMessages[] = "Error inserting balance due.";
                } else {
                    $responseMessages[] = "Balance due record created successfully.";
                }
                mysqli_stmt_close($stmtBalanceDue);
            }
    }

}

// Send only one final JSON response with all messages
echo json_encode(["success" => true, "message" => $responseMessages]);

// Close database connections
mysqli_close($compConn);
mysqli_close($patientConn);
?>