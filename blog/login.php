<?php
/**
 * Cola_CaO 博客登录/注册页面
 * 功能：用户登录、注册、数学CAPTCHA人机验证
 * 认证：PHP $_SESSION (server-side, unforgeable)
 */

// 2026-09-28: 会话引导统一走 auth.php (宪法 3.4「认证状态以 auth.php 为准」)。
// 此前本页自己又写了一份 ini_set/session_start, 与 auth.php 两套参数容易漂移 —— 现已收口。
// auth.php 同时提供 $isLoggedIn / $isAdmin / $csrfToken / $username(显示名, 已转义)。
require __DIR__ . '/includes/auth.php';
require_once __DIR__ . '/includes/config.php';       // 2026-10-14: $BASE 单一来源 (terms 链接用)
require_once __DIR__ . '/includes/json-store.php';   // 2026-09-28: 原子读改写
require_once __DIR__ . '/includes/content-guard.php'; // 2026-10-14: 用户名违禁词过滤 (检查表 9.3.3)
// ⚠️ 注意: 下文登录表单里的局部 $username 会覆盖 auth.php 的显示名变量。
//    无害 —— 本页不 include navbar.php, 那个 $username 只用于导航栏渲染。
//    若日后本页要用导航栏, 请把表单变量改名为 $inputUser。

// ========== 登出处理 (2026-12-03 审计: 只认 POST + CSRF) ==========
if (($_GET['action'] ?? '') === 'logout' || ($_POST['action'] ?? '') === 'logout') {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        exit('405 Method Not Allowed');
    }
    if (!hash_equals($_SESSION['csrf_token'] ?? '', (string)($_POST['csrf_token'] ?? ''))) {
        http_response_code(403);
        exit('403 Forbidden');
    }
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $p = session_get_cookie_params();
        setcookie(session_name(), '', time() - 86400, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
    }
    session_destroy();
    setcookie('username', '', time() - 3600, '/');   // 清理历史遗留 cookie
    header('Location: ' . $BASE . '/');
    exit;
}

date_default_timezone_set('Asia/Shanghai');

$usersFile = __DIR__ . '/users.json';

// ============================================================
// 登录失败限速 (2026-09-28)
// ------------------------------------------------------------
// Why: 本站的人机验证是**数学题**, 脚本解析 "12 + 7 = ?" 即可自动作答 ——
//      它挡的是人肉刷, 挡不住机器人。所以爆破唯一的门槛就是密码强度。
// Why 落盘而不是只放 $_SESSION: 会话级计数丢掉 cookie 就归零, 等于没有。
// 规则: 同一 (用户名 + 来源IP) 在 15 分钟内失败满 5 次 → 锁 15 分钟。
// 存储: data/login-attempts.json (data/ 下的 .json 被 .htaccess 禁止 Web 直读)
// ============================================================
$attemptsFile  = __DIR__ . '/data/login-attempts.json';
$lockThreshold = 5;
$lockWindow    = 900;   // 15 分钟: 既是统计窗口, 也是锁定时长

function attemptKey(string $user): string {
    return sha1($user . '|' . ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0'));
}

/**
 * 原子「预占」一次尝试：检查锁定 + 计数 +1 在同一把排他锁内完成。
 * 2026-12-03 审计: 旧的「读计数 → 判断 → (bcrypt) → 写计数」两段式在并发下
 * 所有请求都会读到旧计数，5 次阈值被并发绕过。改为先原子计数再校验密码，成功后清零。
 * @return array{locked:bool,left:int}
 */
function attemptsBegin(string $file, string $k, int $threshold, int $window): array {
    $locked = false;
    $left   = $threshold;
    $ok = jsonUpdate($file, function (array &$d) use ($k, $threshold, $window, &$locked, &$left) {
        $now = time();
        foreach ($d as $key => $r) {                 // 顺手清理过期条目, 防文件无限增长
            if (($r['last'] ?? 0) + 86400 < $now) unset($d[$key]);
        }
        $r = $d[$k] ?? ['fails' => 0, 'last' => 0];
        if (($r['last'] ?? 0) + $window < $now) $r['fails'] = 0;   // 窗口已过 → 重新计数
        if (($r['fails'] ?? 0) >= $threshold) {
            $locked = true;
            $left   = max(1, (int)(($r['last'] ?? 0) + $window - $now));
            return false;                                          // 锁定期内不再写盘
        }
        $r['fails'] = ($r['fails'] ?? 0) + 1;
        $r['last']  = $now;
        $d[$k] = $r;
        $left = max(0, $threshold - $r['fails']);
    });
    if ($ok === false && !$locked) {
        error_log('login-attempts.json not writable: ' . $file);   // 可用性优先，不阻断登录
    }
    return ['locked' => $locked, 'left' => $left];
}
function attemptsClear(string $file, string $k): void {
    jsonUpdate($file, function (array &$d) use ($k) {
        if (isset($d[$k])) unset($d[$k]);
    });
}

function loadUsers() {
    global $usersFile;
    if (file_exists($usersFile)) {
        $data = json_decode(file_get_contents($usersFile), true);
        if (is_array($data)) return $data;
    }
    return [];
}

function saveUsers($users) {
    global $usersFile;
    file_put_contents($usersFile, json_encode($users, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
}

// 生成数学验证码
function generateCaptcha() {
    $a = rand(1, 50);
    $b = rand(1, 50);
    $op = rand(0, 1) ? '+' : '-';
    if ($op === '-') {
        if ($a < $b) { $tmp = $a; $a = $b; $b = $tmp; }
        $answer = $a - $b;
    } else {
        $answer = $a + $b;
    }
    $question = "$a $op $b = ?";
    $hash = password_hash((string)$answer, PASSWORD_BCRYPT);
    $_SESSION['captcha_hash'] = $hash; // bind to session
    return ['question' => $question, 'hash' => $hash];
}

// 2026-08-16 修复: POST 时不得在校验前重新生成算式 — 那会把 session 里的 hash 覆盖成新题,
// 用户回答的是页面上显示的旧题, 正确答案永远对不上 (人机验证 100% 误拒)。
$captcha = ($_SERVER['REQUEST_METHOD'] === 'POST') ? ['question' => '', 'hash' => ''] : generateCaptcha();
$error = '';
$success = '';
$activeTab = isset($_GET['tab']) && $_GET['tab'] === 'register' ? 'register' : 'login';

// ========== 登录处理 ==========
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'login') {
    $username = trim($_POST['username'] ?? '');
    // 2026-12-03 审计: 不再 trim 密码 —— 设置端（account.php）不 trim，
    // 若登录端 trim，带首尾空格的密码将永远无法登录。
    $password = (string) ($_POST['password'] ?? '');
    $captchaInput = trim($_POST['captcha'] ?? '');
    $captchaHash = $_SESSION['captcha_hash'] ?? '';
    unset($_SESSION['captcha_hash']); // one-time use

    if (!hash_equals($_SESSION['csrf_token'] ?? '', $_POST['csrf_token'] ?? '')) {
        $error = '会话校验失败，请刷新页面重试！';
        $activeTab = 'login';
        $captcha = generateCaptcha();
    } elseif (!password_verify($captchaInput, $captchaHash)) {
        $error = '人机验证答案错误，请重试！';
        $activeTab = 'login';
        $captcha = generateCaptcha();
    } elseif ($username === '' || $password === '') {
        $error = '请填写用户名和密码！';
        $activeTab = 'login';
        $captcha = generateCaptcha();
    } else {
        // ---- 限速闸门 (原子预占): 检查锁定 + 计数在同一把锁内完成 ----
        $aKey = attemptKey($username);
        $gate = attemptsBegin($attemptsFile, $aKey, $lockThreshold, $lockWindow);

        if ($gate['locked']) {
            $error = '尝试过于频繁，请 ' . ceil($gate['left'] / 60) . ' 分钟后再试。';
            $activeTab = 'login';
            $captcha = generateCaptcha();
        } else {
            $users = loadUsers();
            $user = null;
            foreach ($users as $u) {
                if (($u['username'] ?? '') === $username) { $user = $u; break; }
            }
            // 2026-12-03 审计: 用户不存在时也跑一次 bcrypt，抹平「存在/不存在」的时序差。
            $dummyHash = '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';
            $passwordOk = password_verify($password, $user['password'] ?? $dummyHash);

            if ($user !== null && $passwordOk) {
                attemptsClear($attemptsFile, $aKey);   // 成功即清零
                session_regenerate_id(true); // 审计 §3.4: 登录成功更换 session id, 防会话固定
                $_SESSION['username'] = $username;
                $_SESSION['is_admin'] = (($user['role'] ?? 'user') === 'admin');
                $_SESSION['auth_epoch'] = (int)($user['auth_epoch'] ?? 1);
                $_SESSION['csrf_token'] = bin2hex(random_bytes(32)); // 登录后轮换 CSRF
                // 2026-12-03: 登录成功才把会话 cookie 升级为 30 天
                $cp = session_get_cookie_params();
                setcookie(session_name(), session_id(), [
                    'expires'  => time() + (60 * 60 * 24 * 30),
                    'path'     => $cp['path'],
                    'domain'   => $cp['domain'],
                    'secure'   => $cp['secure'],
                    'httponly' => true,
                    'samesite' => 'Lax',
                ]);
                header('Location: ' . $BASE . '/');
                exit;
            } else {
                $left = (int)$gate['left'];
                $error = $left > 0
                    ? '用户名或密码错误！还可以尝试 ' . $left . ' 次。'
                    : '尝试过于频繁，请 ' . ceil($lockWindow / 60) . ' 分钟后再试。';
                $activeTab = 'login';
                $captcha = generateCaptcha();
            }
        }
    }
}

// ========== 注册处理 (2026-10-15 备案整改: 功能关闭) ==========
// 个人备案站点取消交互功能, 不再开放访客注册; 仅保留站长登录。
// 原注册实现(含查重/违禁词校验/自动登录)见 git 历史, 恢复交互时一并恢复。
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'register') {
    http_response_code(403);
    $error = '注册功能暂未开放。';
    $captcha = generateCaptcha();
}

// 兜底: 畸形 POST (无 action) 走到渲染时补一个算式, 避免空题
if ($captcha['question'] === '') $captcha = generateCaptcha();

// 已登录直接跳转 (2026-12-03: 绝对路径，避免 PATH_INFO 下相对跳转循环)
if (isset($_SESSION['username']) && $_SESSION['username'] !== '') {
    header('Location: ' . $BASE . '/');
    exit;
}
?>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <?php
    $pageTitle = 'Cola_CaO · Sign In';
    require __DIR__ . '/includes/head.php';
    ?>
    <style>

        body {
            font-family: var(--font-body);
            background: var(--bg-deep);
            color: var(--text-primary);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 30px 20px;
            position: relative;
            overflow: hidden;
        }

        /* Background layers */
        .bg-grid {
            position: fixed; inset: 0;
            background-image:
                linear-gradient(rgba(91,160,224,0.04) 1px, transparent 1px),
                linear-gradient(90deg, rgba(91,160,224,0.04) 1px, transparent 1px);
            background-size: 56px 56px;
            pointer-events: none; z-index: 0;
        }

        .bg-orbs { position: fixed; inset: 0; pointer-events: none; z-index: 0; overflow: hidden; }
        .orb {
            position: absolute; border-radius: 50%; filter: blur(120px); opacity: 0.08;
            animation: orb-drift 20s ease-in-out infinite;
        }
        .orb-a {
            width: 500px; height: 500px;
            background: radial-gradient(circle, var(--primary), transparent 70%);
            top: -180px; left: -120px;
        }
        .orb-b {
            width: 450px; height: 450px;
            background: radial-gradient(circle, var(--accent), transparent 70%);
            bottom: -150px; right: -150px; animation-delay: -10s; animation-duration: 24s;
        }
        .orb-c {
            width: 350px; height: 350px;
            background: radial-gradient(circle, var(--secondary), transparent 70%);
            top: 50%; left: 50%; transform: translate(-50%, -50%);
            animation-delay: -5s; opacity: 0.04; animation-duration: 18s;
        }

        @keyframes orb-drift {
            0%, 100% { transform: translate(0, 0) scale(1); }
            25% { transform: translate(35px, -25px) scale(1.06); }
            50% { transform: translate(-18px, 18px) scale(0.94); }
            75% { transform: translate(-30px, -10px) scale(1.03); }
        }

        /* Scanline overlay — matches blog index */
        .scanlines {
            position: fixed; inset: 0; pointer-events: none; z-index: 1;
            background: repeating-linear-gradient(
                0deg, transparent, transparent 2px,
                rgba(0,0,0,0.025) 2px, rgba(0,0,0,0.025) 4px
            );
        }

        /* Login container — soft-container tier (20px) */
        .login-container {
            width: 440px;
            max-width: 95%;
            background: rgba(8, 28, 48, 0.72);
            backdrop-filter: blur(18px);
            -webkit-backdrop-filter: blur(18px);
            border-radius: 20px;
            padding: 40px 35px;
            box-shadow:
                0 0 60px rgba(91, 160, 224, 0.12),
                0 0 120px rgba(142, 208, 232, 0.05),
                inset 0 0 80px rgba(91, 160, 224, 0.02);
            border: 1px solid rgba(91, 160, 224, 0.2);
            position: relative;
            z-index: 2;
        }

        .login-header { text-align: center; margin-bottom: 28px; }
        .login-header .shark-icon {
            width: 48px; height: 48px;
            background: linear-gradient(135deg, var(--primary), var(--accent));
            clip-path: polygon(50% 0%, 0% 100%, 100% 100%);
            margin: 0 auto 16px;
            box-shadow: 0 0 20px rgba(91, 160, 224, 0.4);
        }
        .login-header h1 {
            font-family: 'Rajdhani', 'Exo 2', sans-serif;
            font-size: 1.8rem;
            font-weight: 700;
            letter-spacing: 3px;
            background: linear-gradient(135deg, var(--accent), var(--primary));
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            display: inline-block;
        }
        /* Tab */
        .tab-nav {
            display: flex; gap: 0; margin-bottom: 24px;
            background: rgba(255,255,255,0.03); border-radius: 50px; padding: 4px;
            border: 1px solid rgba(255,255,255,0.05);
        }
        .tab-nav .tab-btn {
            flex: 1; padding: 12px; text-align: center; border: none; border-radius: 50px;
            font-weight: 600; font-size: 0.9rem; cursor: pointer;
            transition: all 0.3s ease; color: var(--text-muted); background: transparent;
            font-family: inherit;
        }
        .tab-nav .tab-btn.active {
            background: linear-gradient(135deg, var(--primary), var(--accent));
            color: var(--text-primary);
            box-shadow: 0 0 22px rgba(91, 160, 224, 0.3);
        }
        .tab-nav .tab-btn:hover:not(.active) {
            color: var(--text-secondary); background: rgba(255,255,255,0.04);
        }

        .tab-panel { display: none; }
        .tab-panel.active { display: block; }

        .form-group { display: flex; flex-direction: column; gap: 16px; }
        .field label {
            display: block; font-size: 0.82rem; margin-bottom: 5px; color: var(--text-secondary); letter-spacing: 0.3px;
        }
        .field input {
            width: 100%; padding: 12px 16px;
            background: rgba(255,255,255,0.03);
            border: 1px solid rgba(255,255,255,0.07);
            border-radius: 14px; color: var(--text-primary); font-size: 0.95rem;
            transition: all 0.3s ease; outline: none; font-family: inherit;
        }
        .field input:focus {
            border-color: var(--primary);
            box-shadow: 0 0 24px rgba(91, 160, 224, 0.1);
            background: rgba(255,255,255,0.05);
        }
        /* 2026-10-14: 注册「同意条款」行 —— 抵抗上方 .field input{width:100%} 对 checkbox 的污染
           (曾把 checkbox 撑满整行, 文字被挤压成每行一字) */
        .terms-label { display:flex; align-items:flex-start; gap:8px; font-size:0.75rem; color:var(--text-muted); cursor:pointer; font-weight:400; line-height:1.5; }
        .terms-label input[type="checkbox"] { -webkit-appearance:none; appearance:none; width:14px; height:14px; flex-shrink:0; margin:3px 0 0; padding:0; background:rgba(91,160,224,0.06); border:1px solid rgba(91,160,224,0.35); border-radius:4px; cursor:pointer; position:relative; transition:all 0.2s ease; }
        .terms-label input[type="checkbox"]:checked { background:var(--accent); border-color:var(--accent); }
        .terms-label input[type="checkbox"]:checked::after { content:''; position:absolute; left:4px; top:1px; width:4px; height:8px; border:solid var(--bg-deep); border-width:0 2px 2px 0; transform:rotate(45deg); }
        .terms-label span { flex:1; min-width:0; }
        .terms-label a { color:var(--accent); }

        .captcha-row { display: flex; gap: 12px; align-items: flex-end; }
        .captcha-row .captcha-field { flex: 1; }
        .captcha-display {
            background: rgba(91, 160, 224, 0.07);
            border: 1px solid rgba(91, 160, 224, 0.18);
            border-radius: 14px; padding: 12px 18px;
            color: var(--accent); font-weight: 700; font-size: 1.05rem;
            white-space: nowrap; letter-spacing: 2px; user-select: none;
            cursor: pointer; transition: all 0.2s ease; text-align: center; min-width: 110px;
        }
        .captcha-display:hover {
            background: rgba(91, 160, 224, 0.14);
            box-shadow: 0 0 14px rgba(91, 160, 224, 0.15);
        }
        .captcha-hint { font-size: 0.68rem; color: var(--text-muted); margin-top: 2px; }

        .btn-submit {
            width: 100%; padding: 14px 32px;
            background: linear-gradient(135deg, var(--primary), var(--accent));
            border: none; border-radius: 50px; color: var(--text-primary);
            font-weight: 600; font-size: 0.95rem; cursor: pointer;
            transition: all 0.3s ease; letter-spacing: 1px;
            box-shadow: 0 0 28px rgba(91, 160, 224, 0.28);
            font-family: inherit;
        }
        .btn-submit:hover {
            transform: translateY(-3px);
            box-shadow: 0 0 40px rgba(91, 160, 224, 0.45);
        }
        .btn-submit:active { transform: scale(0.96); }

        .btn-register-submit {
            background: linear-gradient(135deg, var(--primary), var(--accent));
            box-shadow: 0 0 24px rgba(91, 160, 224, 0.28);
        }
        .btn-register-submit:hover {
            box-shadow: 0 0 36px rgba(91, 160, 224, 0.4);
        }

        .alert {
            padding: 12px 16px; border-radius: 14px; margin-bottom: 16px;
            font-size: 0.85rem; text-align: center;
        }
        .alert-error {
            background: rgba(240, 128, 96, 0.1);
            border: 1px solid rgba(240, 128, 96, 0.22);
            color: var(--secondary);
        }
        .alert-success {
            background: rgba(91, 160, 224, 0.1);
            border: 1px solid rgba(91, 160, 224, 0.22);
            color: var(--primary);
        }

        .login-footer {
            text-align: center; margin-top: 20px; font-size: 0.78rem;
            color: var(--text-muted); border-top: 1px solid rgba(255,255,255,0.03); padding-top: 16px;
        }
        .back-link {
            display: inline-block; margin-top: 14px;
            color: var(--text-muted); text-decoration: none; font-size: 0.82rem; transition: color 0.2s;
        }
        .back-link:hover { color: var(--accent); }

        @media (max-width: 500px) {
            .login-container { padding: 24px 18px; }
            .login-header h1 { font-size: 1.4rem; }
            .captcha-row { flex-direction: column; gap: 8px; }
            .captcha-display { min-width: auto; text-align: center; }
        }

    </style>
</head>
<body>

<!-- Background layers -->
<div class="bg-grid"></div>
<div class="bg-orbs">
    <div class="orb orb-a"></div>
    <div class="orb orb-b"></div>
    <div class="orb orb-c"></div>
</div>
<div class="scanlines"></div>
<!-- PHOSPHOR 代码雨 (仅 lain 场景绘制) -->
<canvas class="lain-rain" id="lainRain" aria-hidden="true"></canvas>
<div class="lain-hud" aria-hidden="true">LAYER 07 · 0x7F3A · <b id="lainHudClock">--:--:--</b> · <i>LINK STABLE</i></div>
<script src="<?= $BASE ?>/js/lain-rain.js?v=<?= @filemtime(__DIR__ . '/js/lain-rain.js') ?>" defer></script>

<div class="login-container">
    <div class="login-header">
        <div class="shark-icon"></div>
        <h1>Cola_CaO <span style="font-weight:300;color:var(--text-muted);font-size:0.7em;">&middot; Sign In</span></h1>
    </div>

    <!-- 2026-10-15 备案整改: 注册 tab 下线, 仅保留站长登录 -->

    <?php if ($error !== ''): ?>
        <div class="alert alert-error"><?= htmlspecialchars($error) ?></div>
    <?php endif; ?>
    <?php if ($success !== ''): ?>
        <div class="alert alert-success"><?= htmlspecialchars($success) ?></div>
    <?php endif; ?>

    <!-- 登录面板 -->
    <div class="tab-panel active" id="panelLogin">
        <form method="post" action="<?= htmlspecialchars($BASE . '/login.php') ?>">
            <input type="hidden" name="action" value="login">
            <input type="hidden" name="csrf_token" value="<?= htmlspecialchars($csrfToken) ?>">
            <div class="form-group">
                <div class="field">
                    <label for="username">用户名</label>
                    <input type="text" id="username" name="username" placeholder="输入用户名" maxlength="20" required autocomplete="username">
                </div>
                <div class="field">
                    <label for="password">密码</label>
                    <input type="password" id="password" name="password" placeholder="输入密码" required autocomplete="current-password">
                </div>
                <div class="field">
                    <label>人机验证</label>
                    <div class="captcha-row">
                        <div class="captcha-display" id="captchaDisplay1" onclick="refreshCaptcha()" title="点击刷新验证码">
                            <?= htmlspecialchars($captcha['question']) ?>
                        </div>
                        <div class="captcha-field">
                            <input type="text" name="captcha" placeholder="请输入答案" required autocomplete="off">
                            <div class="captcha-hint">点击左侧算式可刷新</div>
                        </div>
                    </div>
                </div>
                <button type="submit" class="btn-submit">登录</button>
            </div>
        </form>
    </div>

    <!-- 2026-10-15 备案整改: 注册面板下线 -->

    <div class="login-footer">
        「在深海的静谧中，等待你的归来。」
        <br>
        <a href="index.php" class="back-link">← 返回博客主页</a>
    </div>
</div>

<script>
    // 2026-10-15 备案整改: 注册 tab 下线, tab 切换逻辑移除
    // 刷新验证码 (带 URL 跳转以避开 POST 重复提交; 清掉历史遗留的 tab 参数)
    function refreshCaptcha() {
        window.location.href = window.location.pathname;
    }

    // Background matches blog index.php (grid + orbs + scanlines)
</script>

</body>
</html>
