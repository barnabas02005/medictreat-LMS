<?php
function hashString($string)
{
  return password_hash($string, PASSWORD_ARGON2ID);
}

function verifyHashedString($plainText, $hashedString)
{
  return password_verify($plainText, $hashedString);
}

// function generateGradient() {
//   $angle = rand(0, 360);

//   $randomColor  = function() {
//     return  sprintf("#%06X", mt_rand(0, 0xFFFFFF));
//   };

//   // Get tow random colors
//   $color1 = $randomColor();
//   $color2 = $randomColor();

//   // Generate the linear-gradient string
//   $gradient = "linear-gradient({$angle}deg, {$color1}, {$color2})";

//   return  $gradient;
// }

function generateGradient() {
  return generateDynamicLinearGradient();
}

function generateDynamicLinearGradient() {
  // Create a timestamp-based seed for even more randomness
  srand(microtime(true) * 1000000);
  
  // Dynamic number of color stops (2-4)
  $numColors = rand(2, 4);
  $colors = [];
  
  // Generate first color with full randomization
  $baseHue = rand(0, 360);
  $colors[] = generateHexColor($baseHue, rand(70, 100), rand(40, 90));
  
  // Create harmonious colors derived from first color
  for ($i = 1; $i < $numColors; $i++) {
    // Use color theory to create visually pleasing combinations
    $method = rand(0, 3);
    switch ($method) {
      case 0: // Complementary (opposite on color wheel)
        $hue = ($baseHue + 180) % 360;
        break;
      case 1: // Analogous (nearby on color wheel)
        $hue = ($baseHue + rand(20, 40) * (rand(0, 1) ? 1 : -1)) % 360;
        if ($hue < 0) $hue += 360;
        break;
      case 2: // Triadic (evenly spaced on color wheel)
        $hue = ($baseHue + 120 * $i) % 360;
        break;
      case 3: // Split complementary
        $complement = ($baseHue + 180) % 360;
        $hue = ($complement + rand(20, 40) * (rand(0, 1) ? 1 : -1)) % 360;
        if ($hue < 0) $hue += 360;
        break;
    }
    
    // Vary saturation and brightness for depth
    $saturation = rand(70, 100);
    $brightness = rand(40, 90);
    
    $colors[] = generateHexColor($hue, $saturation, $brightness);
  }
  
  // Create a smooth-looking angle
  $angle = rand(0, 360);
  
  // Sometimes add color stops with percentages for more variations
  if (rand(0, 1)) {
    for ($i = 0; $i < count($colors); $i++) {
      // Add position percentage to some colors
      if ($i > 0 && $i < count($colors) - 1) {
        $position = rand(20, 80);
        $colors[$i] = $colors[$i] . " " . $position . "%";
      }
    }
  }
  
  return "linear-gradient({$angle}deg, " . implode(', ', $colors) . ")";
}

function generateHexColor($hue, $saturation, $brightness) {
  // Convert HSV to RGB
  $saturation = $saturation / 100;
  $brightness = $brightness / 100;
  
  $c = $brightness * $saturation;
  $x = $c * (1 - abs(fmod($hue / 60, 2) - 1));
  $m = $brightness - $c;
  
  if ($hue >= 0 && $hue < 60) {
    $r = $c; $g = $x; $b = 0;
  } else if ($hue >= 60 && $hue < 120) {
    $r = $x; $g = $c; $b = 0;
  } else if ($hue >= 120 && $hue < 180) {
    $r = 0; $g = $c; $b = $x;
  } else if ($hue >= 180 && $hue < 240) {
    $r = 0; $g = $x; $b = $c;
  } else if ($hue >= 240 && $hue < 300) {
    $r = $x; $g = 0; $b = $c;
  } else {
    $r = $c; $g = 0; $b = $x;
  }
  
  // Convert to 0-255 range
  $r = min(255, max(0, intval(round(($r + $m) * 255))));
  $g = min(255, max(0, intval(round(($g + $m) * 255))));
  $b = min(255, max(0, intval(round(($b + $m) * 255))));
  
  // Convert to hex
  return sprintf("#%02x%02x%02x", $r, $g, $b);
}