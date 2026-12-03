<?php
/**
 * Auth Module — Single source of truth for authentication
 * Interface: after require, $isLoggedIn, $username, $isAdmin are set.
 * Include this ONCE at the top of every page that needs auth state.
 */
$sessionTtl = 60 * 60 * 24 * 30;

if (session_status() === PHP_SESSION_NONE) {
    // 2026-08 上线加固 (审计 §3.2): HttpOnly + SameSite=Lax + strict_mode, 必须在 session_start 之前
    ini_set('session.cookie_httponly', '1');
    ini_set('session.cookie_samesite', 'Lax');
    ini_set('session.use_strict_mode', '1');
    // 2026-09-14 上线准备: HTTPS 下 cookie 标记 Secure (本地 HTTP 不受影响)
    $https = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
    if ($https) {
        ini_set('session.cookie_secure', '1');
    }

    // 2026-09-28 用户需求: 登录后会话保持 30 天。
    // 2026-12-03 审计修复: 匿名首访不再发 30 天 cookie —— 没有会话 cookie 时只发会话级 cookie，
    // 登录成功后由 login.php 重新下发 30 天有效期。
    $hasSessionCookie = isset($_COOKIE[session_name()]);
    ini_set('session.gc_maxlifetime', (string)$sessionTtl);
    session_set_cookie_params([
        'lifetime' => $hasSessionCookie ? $sessionTtl : 0,
        'path'     => '/',
        'httponly' => true,
        'samesite' => 'Lax',
        'secure'   => $https,
    ]);
    session_start();
}

$isLoggedIn = isset($_SESSION['username']) && $_SESSION['username'] !== '';

// 2026-12-03 审计修复: 会话撤销。users.json 的 auth_epoch 变更（改密/降权）后，
// 既有会话立即失效；账号被删除时同样失效。旧会话没有 auth_epoch 时按当前值补齐。
if ($isLoggedIn) {
    $authUsersFile = __DIR__ . '/../users.json';
    $authUsers = json_decode(@file_get_contents($authUsersFile) ?: '[]', true);
    $authUserFound = false;
    if (is_array($authUsers)) {
        foreach ($authUsers as $authUser) {
            if (($authUser['username'] ?? '') !== $_SESSION['username']) continue;
            $authUserFound = true;
            $authEpoch = (int)($authUser['auth_epoch'] ?? 1);
            if (!isset($_SESSION['auth_epoch'])) {
                $_SESSION['auth_epoch'] = $authEpoch;          // 兼容升级前的旧会话
            } elseif ((int)$_SESSION['auth_epoch'] !== $authEpoch) {
                $_SESSION = [];                                // 版本已变更 → 立即失效
                session_regenerate_id(true);
            }
            break;
        }
    }
    if (!$authUserFound) {
        $_SESSION = [];
        session_regenerate_id(true);
    }
    $isLoggedIn = isset($_SESSION['username']) && $_SESSION['username'] !== '';
}

$username   = $isLoggedIn ? htmlspecialchars($_SESSION['username']) : '';
$isAdmin    = $isLoggedIn && !empty($_SESSION['is_admin']);

// CSRF token — one per session
if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}
$csrfToken = $_SESSION['csrf_token']; // available to all pages that require auth
