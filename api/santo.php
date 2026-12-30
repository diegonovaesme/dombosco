<?php
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Origin: *");

$dataParam = isset($_GET["data"]) ? trim($_GET["data"]) : date("Y-m-d");
if (!preg_match('/^\d{4}-(\d{2})-(\d{2})$/', $dataParam, $m)) {
  $mes = date("m");
  $dia = date("d");
} else {
  $mes = $m[1];
  $dia = $m[2];
}

$mmdd = "{$mes}-{$dia}";
$cacheDir = __DIR__ . "/cache_santos";
if (!is_dir($cacheDir)) {
  @mkdir($cacheDir, 0755, true);
}
$cacheFile = "{$cacheDir}/vn-{$mmdd}.json";

if (file_exists($cacheFile) && (time() - filemtime($cacheFile) < 86400)) {
  $cached = @file_get_contents($cacheFile);
  if ($cached) {
    echo $cached;
    exit;
  }
}

$urlData = "https://www.vaticannews.va/pt/santo-do-dia/{$mes}/{$dia}.html";
$urlPrincipal = "https://www.vaticannews.va/pt/santo-do-dia.html";

function baixarHtml($url) {
  $ch = curl_init($url);
  curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_FOLLOWLOCATION => true,
    CURLOPT_TIMEOUT => 12,
    CURLOPT_SSL_VERIFYPEER => false,
    CURLOPT_USERAGENT => "Mozilla/5.0 (compatible; ParoquiaDomBoscoBot/1.0; +https://paroquiadombosco.com)"
  ]);
  $html = curl_exec($ch);
  $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
  curl_close($ch);
  return ($code >= 200 && $code < 400 && $html) ? $html : null;
}

$fonteUsada = $urlData;
$html = baixarHtml($urlData);
if (!$html) {
  $fonteUsada = $urlPrincipal;
  $html = baixarHtml($urlPrincipal);
}

if (!$html) {
  echo json_encode(["erro" => "Não foi possível conectar ao Vatican News."], JSON_UNESCAPED_UNICODE);
  exit;
}

libxml_use_internal_errors(true);
$dom = new DOMDocument();
@$dom->loadHTML('<?xml encoding="utf-8" ?>' . $html);
$xpath = new DOMXPath($dom);

// 1. Título do Santo (og:title ou h1 principal)
$nome = "";
$ogTitle = $xpath->query('//meta[@property="og:title"]/@content');
if ($ogTitle->length > 0) {
  $nome = trim($ogTitle->item(0)->nodeValue);
  $nome = preg_replace('/\s*[-–|]\s*Vatican News.*$/i', '', $nome);
}
if (!$nome) {
  $h1 = $xpath->query('//h1');
  if ($h1->length > 0) {
    $nome = trim($h1->item(0)->textContent);
  }
}

// 2. Imagem oficial (og:image ou imagem do artigo)
$foto = "";
$ogImg = $xpath->query('//meta[@property="og:image"]/@content');
if ($ogImg->length > 0) {
  $foto = trim($ogImg->item(0)->nodeValue);
}
if ($foto && strpos($foto, "/") === 0) {
  $foto = "https://www.vaticannews.va" . $foto;
}

// 3. Parágrafos da biografia
$historia = [];
$paragrafos = $xpath->query('//div[contains(@class,"section__content")]//p | //article//p');
foreach ($paragrafos as $p) {
  $txt = trim(preg_replace('/\s+/', ' ', $p->textContent));
  if (mb_strlen($txt) > 45 && !preg_match('/^(Leia também|Ouça|Compartilhe|Vatican News)/i', $txt)) {
    $historia[] = $txt;
  }
}
$historia = array_values(array_unique($historia));

$resultado = json_encode([
  "nome" => $nome,
  "foto" => $foto,
  "historia" => array_slice($historia, 0, 12),
  "fonte" => $fonteUsada
], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

if ($nome && count($historia) > 0) {
  @file_put_contents($cacheFile, $resultado);
}

echo $resultado;