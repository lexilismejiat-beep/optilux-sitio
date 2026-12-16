<?php
// Puente de la agenda: reenvía las citas al CRM de Optilux en Hostinger.
// Así las agendas de este sitio funcionan aunque el sitio viva en otro hosting.
$CRM = 'https://optiluxboutiqueconsulting.com/crm/agenda-publica.php';
$a = isset($_GET['a']) ? preg_replace('/[^a-z_.]/i', '', $_GET['a']) : '';
$q = $_GET; unset($q['a']);
$url = $CRM . '?a=' . urlencode($a) . ($q ? '&' . http_build_query($q) : '');
$ch = curl_init($url);
$h = ['Accept: application/json', 'X-Forwarded-For: ' . ($_SERVER['REMOTE_ADDR'] ?? '')];
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  curl_setopt($ch, CURLOPT_POST, true);
  curl_setopt($ch, CURLOPT_POSTFIELDS, file_get_contents('php://input'));
  $h[] = 'Content-Type: ' . ($_SERVER['CONTENT_TYPE'] ?? 'application/json');
}
curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 20, CURLOPT_HTTPHEADER => $h,
  CURLOPT_USERAGENT => $_SERVER['HTTP_USER_AGENT'] ?? 'Optilux']);
$body = curl_exec($ch);
$code = curl_getinfo($ch, CURLINFO_HTTP_CODE) ?: 502;
curl_close($ch);
http_response_code($body === false ? 502 : $code);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
echo $body === false ? '{"ok":false,"error":"La agenda no responde"}' : $body;
