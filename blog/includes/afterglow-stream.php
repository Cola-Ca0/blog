<?php
// 仅由本机 PHP 预览的磁带和木屋电台调用。Apache 仍直接提供静态音频。
function afStreamPreview(string $file): void
{
    if (session_status() === PHP_SESSION_ACTIVE) session_write_close();
    $method = $_SERVER['REQUEST_METHOD'];
    if ($method !== 'GET' && $method !== 'HEAD') {
        header('Allow: GET, HEAD');
        http_response_code(405);
        return;
    }
    $size = filesize($file);
    $start = 0;
    $end = $size - 1;
    header('Content-Type: audio/mpeg');
    header('Accept-Ranges: bytes');
    header('Cache-Control: private, no-cache');
    $range = $_SERVER['HTTP_RANGE'] ?? '';
    if (preg_match('/^bytes=(\d+)-(\d*)$/iD', $range, $m)) {
        $start = (int)$m[1];
        // 限制开放区间的单次读取量，避免暂停时占住单线程预览服务。
        $end = min($end, $m[2] === '' ? $start + 1048575 : (int)$m[2]);
    } elseif (preg_match('/^bytes=-(\d+)$/iD', $range, $m)) {
        $start = max(0, $size - (int)$m[1]);
    } else {
        $range = '';
    }
    if ($start > $end) {
        http_response_code(416);
        header("Content-Range: bytes */$size");
        return;
    }
    if ($range !== '') {
        http_response_code(206);
        header("Content-Range: bytes $start-$end/$size");
    }
    $left = $end - $start + 1;
    header('Content-Length: ' . $left);
    if ($method === 'HEAD') return;
    $audio = fopen($file, 'rb');
    fseek($audio, $start);
    while ($left > 0 && !connection_aborted()) {
        $chunk = fread($audio, min($left, 65536));
        if ($chunk === false || $chunk === '') break;
        echo $chunk;
        $left -= strlen($chunk);
    }
    fclose($audio);
}
