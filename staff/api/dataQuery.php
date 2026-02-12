<?php
require_once '../../dbConfig/dbconfig.php';

header('Content-Type: application/json');
error_reporting(E_ALL);
ini_set('display_errors', 1);

// Handle POST request
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);

    if (!$data || !isset($data['queryBuilder'])) {
        echo json_encode(["message" => "Invalid query structure."]);
        exit;
    }

    $queryType = strtoupper($data['queryType'] ?? 'SELECT');
    $params = [];
    
    switch ($queryType) {
        case 'SELECT':
            $sql = buildSelectQuery($data['queryBuilder'], $params);
            break;
        case 'INSERT':
            $sql = buildInsertQuery($data['queryBuilder'], $params);
            break;
        case 'UPDATE':
            $sql = buildUpdateQuery($data['queryBuilder'], $params);
            break;
        case 'DELETE':
            $sql = buildDeleteQuery($data['queryBuilder'], $params);
            break;
        default:
            echo json_encode(["message" => "Invalid query type."]);
            exit;
    }

    executeQuery($sql, $params, $data['queryBuilder']['table']['dbKey'], $queryType);
}

/**
 * Builds a SELECT query while handling joins, where conditions, order and limit.
 */
function buildSelectQuery($builder, &$params) {
    global $databases;

    $mainTableName = sanitizeTable($builder['table']['name']);
    $mainDbKey = $builder['table']['dbKey'];
    $mainDbName = $databases[$mainDbKey]['name'];
    $mainTable = "`$mainDbName`.`$mainTableName`";

    // Handle count request
    if (isset($builder['count']) && $builder['count'] === true) {
        $sql = "SELECT COUNT(*) AS total_count FROM $mainTable";
        
        // Process WHERE clause for count
        if (!empty($builder['where'])) {
            $sql .= " WHERE " . buildWhereClause($builder['where'], $params);
        }
        
        return $sql;
    }

    // Build the list of columns
    $columns = [];
    if (!empty($builder['select']) && $builder['select'][0] === "*") {
        $columns = getTableColumns($mainDbKey, $mainTableName, $mainTable);
    } else {
        foreach ($builder['select'] as $col) {
            // Check if the column contains SQL functions like COUNT
            if (preg_match('/^(COUNT|SUM|AVG|MIN|MAX)\s*\(/i', $col)) {
                // Don't add table prefix or extra backticks for SQL functions
                $columns[] = $col;
            } else {
                $columns[] = "$mainTable.`" . sanitizeColumn($col) . "` AS `" . $mainTableName . "_" . $col . "`";
            }
        }
    }

    // Process JOINs
    $joins = [];
    if (!empty($builder['joins'])) {
        foreach ($builder['joins'] as $join) {
            validateJoin($join);
            $joinTableName = sanitizeTable($join['table']['name']);
            $joinDbKey = $join['table']['dbKey'];
            $joinDbName = $databases[$joinDbKey]['name'];
            $joinTable = "`$joinDbName`.`$joinTableName`";

            // Append joined table's columns
            $columns = array_merge($columns, getTableColumns($joinDbKey, $joinTableName, $joinTable));

            // Update ON condition to use proper prefixes
            $onCondition = str_replace(
                [$mainTableName . ".", $joinTableName . "."],
                [$mainTable . ".", $joinTable . "."],
                $join['on']
            );
            $joins[] = strtoupper($join['type']) . " JOIN $joinTable ON $onCondition";
        }
    }

    // Build base SQL
    $sql = "SELECT " . implode(", ", $columns) . " FROM $mainTable";
    if (!empty($joins)) {
        $sql .= " " . implode(" ", $joins);
    }

    // Process WHERE clause; support array of condition objects or key/value pairs
    if (!empty($builder['where'])) {
        $sql .= " WHERE " . buildWhereClause($builder['where'], $params);
    }

    // Process GROUP BY clause
    if (!empty($builder['groupBy'])) {
        $sql .= " GROUP BY " . sanitizeColumn($builder['groupBy']);
    }

    // Process ORDER BY and ORDER DIR
    if (!empty($builder['orderBy'])) {
        $sql .= " ORDER BY " . sanitizeColumn($builder['orderBy']);
        if (!empty($builder['orderDir']) && in_array(strtoupper($builder['orderDir']), ['ASC', 'DESC'])) {
            $sql .= " " . strtoupper($builder['orderDir']);
        }
    }

    // Process LIMIT and OFFSET
    if (!empty($builder['limit'])) {
        $limit = intval($builder['limit']);
        $sql .= " LIMIT $limit";
        if (!empty($builder['offset'])) {
            $offset = intval($builder['offset']);
            $sql .= " OFFSET $offset";
        }
    }

    return $sql;
}

/**
 * Retrieves all column names from a table and prefixes them with the table name.
 */
function getTableColumns($dbKey, $tableName, $fullTable) {
    $conn = getDatabaseConnection($dbKey);
    $columns = [];
    $query = "SHOW COLUMNS FROM $fullTable";
  
    $result = $conn->query($query);
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $column = $row['Field'];
            $columns[] = "$fullTable.`$column` AS `" . $tableName . "_$column`";
        }
    }
    $conn->close();
    return $columns;
}

/**
 * Builds an INSERT query.
 */
function buildInsertQuery($builder, &$params) {
    $table = sanitizeTable($builder['table']['name']);
    $dbKey = $builder['table']['dbKey'];

    $columns = array_keys($builder['values']);
    $placeholders = array_fill(0, count($columns), '?');

    $sql = "INSERT INTO `$table` (" . implode(", ", array_map('sanitizeColumn', $columns)) . ") VALUES (" . implode(", ", $placeholders) . ")";
    $params = array_values($builder['values']);

    return $sql;
}

/**
 * Builds an UPDATE query.
 */
function buildUpdateQuery($builder, &$params) {
    $table = sanitizeTable($builder['table']['name']);
    $dbKey = $builder['table']['dbKey'];

    $updates = [];
    foreach ($builder['values'] as $column => $value) {
        $updates[] = sanitizeColumn($column) . " = ?";
        $params[] = $value;
    }

    $sql = "UPDATE `$table` SET " . implode(", ", $updates);
    
    if (!empty($builder['where'])) {
        $sql .= " WHERE " . buildWhereClause($builder['where'], $params);
    }

    return $sql;
}

/**
 * Builds a DELETE query.
 */
function buildDeleteQuery($builder, &$params) {
    $table = sanitizeTable($builder['table']['name']);
    $dbKey = $builder['table']['dbKey'];

    $sql = "DELETE FROM `$table`";
    
    if (!empty($builder['where'])) {
        $sql .= " WHERE " . buildWhereClause($builder['where'], $params);
    }

    return $sql;
}

/**
 * Builds a WHERE clause.
 * Supports both key/value objects (using "=") and an array of condition objects with field/operator/value.
 */
function buildWhereClause($conditions, &$params) {
    // If conditions is an array (of condition objects)
    if (is_array($conditions) && isset($conditions[0]) && is_array($conditions[0])) {
        $clauses = [];
        foreach ($conditions as $condition) {
            if (!isset($condition['field'], $condition['operator'], $condition['value'])) {
                die(json_encode(["message" => "Invalid where condition structure."]));
            }
            $clauses[] = sanitizeColumn($condition['field']) . " " . $condition['operator'] . " ?";
            $params[] = $condition['value'];
        }
        return implode(" AND ", $clauses);
    } else { // Otherwise, assume an object of key/value pairs
        $clauses = [];
        foreach ($conditions as $column => $value) {
            $clauses[] = sanitizeColumn($column) . " = ?";
            $params[] = $value;
        }
        return implode(" AND ", $clauses);
    }
}

/**
 * Executes a query using prepared statements.
 */
function executeQuery($sql, $params, $dbKey, $queryType) {
    $conn = getDatabaseConnection($dbKey);
    $stmt = $conn->prepare($sql);

    if (!$stmt) {
        die(json_encode(["message" => "SQL error: " . $conn->error]));
    }

    if (!empty($params)) {
        $types = str_repeat('s', count($params));
        $stmt->bind_param($types, ...$params);
    }

    $stmt->execute();

    if ($queryType === 'SELECT') {
        $result = $stmt->get_result();
        echo json_encode($result->fetch_all(MYSQLI_ASSOC));
    } else {
        echo json_encode(["message" => ucfirst(strtolower($queryType)) . " successful."]);
    }

    $stmt->close();
    $conn->close();
}

/**
 * Sanitization functions.
 */
function sanitizeTable($table) {
    return preg_replace('/[^a-zA-Z0-9_]/', '', $table);
}

function sanitizeColumn($column) {
    return preg_replace('/[^a-zA-Z0-9_\.]/', '', $column);
}

/**
 * Validates a JOIN clause.
 */
function validateJoin($join) {
    if (!isset($join['table']['name'], $join['table']['dbKey'], $join['on'], $join['type'])) {
        die(json_encode(["message" => "Invalid JOIN structure."]));
    }
}
?>