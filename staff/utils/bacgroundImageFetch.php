<?php
header('Content-Type: application/json');
$folderPath = 'C:/xampp/htdocs/medicTlms/staff/assets/img/background/';

// Function to get all image files from the folder
function getImageFiles($folderPath)
{
  $allowedExtensions = ['jpg', 'jpeg', 'png', 'gif'];
  $files = array_diff(scandir($folderPath), array('..', '.')); // Remove . and ..

  // Filter the files to only include images based on extension
  $imageFiles = [];
  foreach ($files as $file) {
    $fileExtension = strtolower(pathinfo($file, PATHINFO_EXTENSION));
    if (in_array($fileExtension, $allowedExtensions)) {
      $imageFiles[] = $file;
    }
  }

  return $imageFiles;
}

// Fetch image files from the 'img' folder
$imageFiles = getImageFiles($folderPath);

// Check if the folder has valid images and return the JSON
if (!empty($imageFiles)) {
  echo json_encode($imageFiles);
} else {
  echo json_encode(['error' => 'No images found in the folder.']);
}




// <?php
// header('Content-Type: application/json');

// // Get the folder path relative to this PHP file
// $folderPath = __DIR__ . '/../assets/img/background/';

// // Function to get all image files from the folder
// function getImageFiles($folderPath)
// {
//   $allowedExtensions = ['jpg', 'jpeg', 'png', 'gif'];
//   $files = array_diff(scandir($folderPath), array('..', '.')); // Remove . and ..

//   // Filter the files to only include images based on extension
//   $imageFiles = [];
//   foreach ($files as $file) {
//     $fileExtension = strtolower(pathinfo($file, PATHINFO_EXTENSION));
//     if (in_array($fileExtension, $allowedExtensions)) {
//       $imageFiles[] = $file;
//     }
//   }

//   return $imageFiles;
// }

// // Fetch image files
// $imageFiles = getImageFiles($folderPath);

// // Output JSON
// if (!empty($imageFiles)) {
//   echo json_encode($imageFiles);
// } else {
//   echo json_encode(['error' => 'No images found in the folder.']);
// } -->