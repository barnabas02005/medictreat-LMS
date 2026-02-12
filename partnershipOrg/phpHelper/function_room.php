<?php
function hashString($string)
{
  return password_hash($string, PASSWORD_ARGON2ID);
}

function verifyHashedString($plainText, $hashedString)
{
  return password_verify($plainText, $hashedString);
}
