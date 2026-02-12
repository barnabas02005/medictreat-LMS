<?php
include("../../dbConfig/dbconfig.php");

// Retrieve database names dynamically
global $databases;
$dbNames = [
    'booked_test'    => $databases['comp']['name'],     // medictreat_comp
    'patient_list'    => $databases['patient']['name'],    // medictreat_comp
    'test_list'    => $databases['comp']['name']    // medictreat_comp
];

// Separate database connections
$connComp    = getDatabaseConnection('comp');
$connPatient = getDatabaseConnection('patient');

// Tables involved in the query
$tables = ['booked_test', 'patient_list', 'test_list'];

/**
 * Get database connection for a specific table dynamically
 */
function getTableConnection($table) {
    global $connPatient, $connComp, $dbNames, $databases;
    return ($dbNames[$table] === $databases['comp']['name']) ? $connComp : $connPatient;
}

/**
 * Get allowed fields and their bind types for a table.
 */
function getAllowedFields($conn, $dbName, $table) {
    $fields = [];
    $qualifiedTable = "`{$dbName}`.`{$table}`";
    $result = $conn->query("DESCRIBE $qualifiedTable");

    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $field = $row['Field'];
            $type  = strtolower($row['Type']);
            $fields["{$table}.{$field}"] = (strpos($type, 'int') !== false) ? 'i' :
                              ((strpos($type, 'double') !== false || strpos($type, 'float') !== false || strpos($type, 'decimal') !== false) ? 'd' : 's');
        }
    }
    return $fields;
}

// Retrieve field mappings dynamically for each table
$allowedFields = [];
foreach ($tables as $table) {
    $conn = getTableConnection($table);
    $allowedFields += getAllowedFields($conn, $dbNames[$table], $table);
}

// Transformation rules for specific tables and fields
$transformRules = [
    'patient_list' => [
        'gender' => [
            '0' => 'Male',
            '1' => 'Female'
        ]
    ],
    'booked_test' => [
        'status' => [
            '0' => 'not active',
            '1' => 'active',
            '8' => 'Completed',
            '10' => 'In progress',
            '22' => 'Pending'
        ]
    ]
];

// Base SQL query with fully qualified table names
$baseQuery = "SELECT ";
$selectFields = [];

foreach ($allowedFields as $fullField => $type) {
    list($table, $field) = explode(".", $fullField);
    $selectFields[] = "`$table`.`$field` AS `{$table}_{$field}`"; // Rename to avoid conflicts
}

$baseQuery .= implode(", ", $selectFields);
$baseQuery .= " FROM `{$dbNames['booked_test']}`.`booked_test`
              JOIN `{$dbNames['patient_list']}`.`patient_list` 
                ON patient_list.patient_id = booked_test.patient_id
                JOIN `{$dbNames['test_list']}`.`test_list` 
                ON booked_test.test_id = test_list.id
                GROUP BY booked_test.test_book_id";

// Build the WHERE clause dynamically
$conditions = [];
$params = [];
$paramTypes = "";

if (isset($_GET['where'])) {
    $whereJson = urldecode($_GET['where']);
    $whereConditions = json_decode($whereJson, true);

    if (json_last_error() !== JSON_ERROR_NONE) {
        die(json_encode(["error" => "Invalid JSON input"]));
    }

    foreach ($whereConditions as $key => $condition) {
        $formattedKey = $key;

        if (!isset($allowedFields[$key]) || !isset($condition['operator']) || !isset($condition['value'])) {
            continue;
        }

        $operator = in_array($condition['operator'], ['=', '!=', '<', '>', '<=', '>=']) ? $condition['operator'] : '=';
        $conditions[] = "$formattedKey $operator ?";
        $params[] = $condition['value'];
        $paramTypes .= $allowedFields[$key];
    }
}

if (!empty($conditions)) {
    $baseQuery .= " WHERE " . implode(" AND ", $conditions) . " ORDER BY booked_test.date_booked DESC";
}

// Prepare & execute statement
$connToUse = $connComp; // Default to patient DB, adjust if needed
$stmt = $connToUse->prepare($baseQuery);
if (!$stmt) {
    die(json_encode(["error" => "SQL prepare failed: " . $connToUse->error]));
}

if (!empty($params)) {
    $stmt->bind_param($paramTypes, ...$params);
}

$stmt->execute();
$result = $stmt->get_result();

// Fetch results with transformations
$output = [];
while ($row = $result->fetch_assoc()) {
    foreach ($row as $key => $value) {
        $table = null;
        $field = null;

        // Find which table the field belongs to
        foreach ($tables as $tableName) {
            if (strpos($key, $tableName . "_") === 0) {
                $table = $tableName;
                $field = substr($key, strlen($tableName) + 1);
                break;
            }
        }

        // If the table and field are correctly identified
        if ($table !== null && $field !== null) {
            $stringValue = (string) $value; // Convert to string for array matching

            if (isset($transformRules[$table][$field][$stringValue])) {
                error_log("Transforming $table.$field: $value → {$transformRules[$table][$field][$stringValue]}");
                $row[$key] = $transformRules[$table][$field][$stringValue];
            } else {
                error_log("No transformation for $table.$field: $value");
            }
        }
    }
    $output[] = $row;
}


echo json_encode($output);

// Clean up
$stmt->close();
$connComp->close();
$connPatient->close();
?>
