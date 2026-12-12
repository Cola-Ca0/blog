<?php
/**
 * Cola_CaO 博客主页
 * 功能：全屏壁纸Hero、登录状态检测、博客内容展示、图廊轮播
 */
require __DIR__ . '/includes/auth.php';
require __DIR__ . '/includes/config.php'; // 站点地址唯一来源 (2026-09-14 上线准备)
require __DIR__ . '/includes/markdown.php'; // 深海密件区列表 (2026-09-10)
// Load skills from about-content.json for radar chart
$aboutJson = json_decode(file_get_contents(__DIR__ . '/about-content.json'), true) ?: [];
$radarSkills = $aboutJson['skills'] ?? [];

/* 两套首页共用友链数据；只接收有效的 http/https 外链。 */
$friendsRaw = json_decode((string) @file_get_contents(__DIR__ . '/friends.json'), true);
$friendsData = is_array($friendsRaw) && array_is_list($friendsRaw)
    ? array_values(array_filter($friendsRaw, static fn($friend) =>
        is_array($friend)
        && is_string($friend['name'] ?? null) && trim($friend['name']) !== ''
        && is_string($friend['url'] ?? null) && filter_var($friend['url'], FILTER_VALIDATE_URL) !== false
        && in_array(strtolower((string) parse_url($friend['url'], PHP_URL_SCHEME)), ['http', 'https'], true)
        && (!isset($friend['desc']) || is_string($friend['desc']))
    )) : [];

/* 首页口径统计 (2026-11-03 上提到 <head> 之前: hero 里的 PHOSPHOR 系统自检屏要用) */
$publishedAll = getPublishedPosts(__DIR__ . '/posts/');
$postCount = count(array_filter($publishedAll, fn($p) => ($p['collection'] ?? '') === ''));
$lainLatest = '';
foreach ($publishedAll as $lp) { $ld = $lp['date'] ?? ''; if ($ld > $lainLatest) $lainLatest = $ld; }
$projectsData = json_decode(file_exists(__DIR__ . '/projects.json') ? file_get_contents(__DIR__ . '/projects.json') : '[]', true) ?: [];
$projectCount = count($projectsData);
$homeScene = 'graphite';
if (($_GET['theme'] ?? '') === 'cloudline') {
    $homeScene = 'cloudline';
    require __DIR__ . '/includes/cloudline.php';
    return;
}
// Afterglow 是可分享的独立电台主题，不改写访客原来的场景偏好。
if (($_GET['theme'] ?? '') === 'afterglow') {
    $homeScene = 'afterglow';
    require __DIR__ . '/includes/afterglow.php';
    return;
}
$commentCount = 0;
$commentDir = __DIR__ . '/data/comments/';
if (is_dir($commentDir)) {
  foreach (glob($commentDir . '*.json') as $cf) {
    $c = json_decode(file_get_contents($cf), true);
    if (is_array($c)) $commentCount += count($c);
  }
}
/* PHOSPHOR 侧栏「最近作品」: 按 date 倒序取三件 */
$lainWorks = $projectsData;
usort($lainWorks, fn($a, $b) => strcmp($b['date'] ?? '', $a['date'] ?? ''));
$lainWorks = array_slice($lainWorks, 0, 3);
$lainUpDays = max(0, (int)floor((time() - strtotime('2026-08-06')) / 86400));
/* 本地跑时 SITE_URL 是 localhost, 面板里换成叙事地址, 线上仍显示真实域名 */
$lainHost = parse_url($SITE_URL, PHP_URL_HOST) ?: '';
if ($lainHost === '' || $lainHost === '127.0.0.1' || stripos($lainHost, 'localhost') !== false) $lainHost = 'wired://0x7F3A';
?>
<!DOCTYPE html>
<html lang="zh-CN" data-scene="graphite" data-g="dark">
<head>
<?php
$pageTitle = "Cola's security blog";
$pageDesc = "Welcome To Cola's Cyber Security Blog~";
$extraHead = '<meta property="og:title" content="Cola\'s security blog">
<meta property="og:description" content="Cola\'s Security Blog">
<meta property="og:type" content="website">
<meta property="og:url" content="' . $SITE_URL . '/">';
require __DIR__ . '/includes/head.php';
require __DIR__ . '/includes/reading-assets.php';
?>
<link rel="stylesheet" href="<?= $cssV('folio.css') ?>">
<script defer src="<?= $BASE ?>/js/folio.js?v=<?= filemtime(__DIR__ . '/js/folio.js') ?>"></script>
<style>
body {
  font-family: var(--font-body);
  background-color: var(--bg-deep);
  color: var(--text-primary);
  line-height: 1.7;
  min-height: 100vh;
  overflow-x: hidden;
  position: relative;
}

/* ============================================================
   Wallpaper Hero — Full Screen
   ============================================================ */
/* Hero sonar pulse (2026-08-16 用户选定) — 低频声呐涟漪; reduced-motion 由 shared.css 全局规则自动降级 */
.hero-sonar {
  position: absolute;
  left: 50%; top: 74%;
  width: 10px; height: 10px; margin: -5px 0 0 -5px;
  border-radius: 50%;
  border: 1px solid rgba(91, 160, 224, 0.5);
  box-shadow: 0 0 14px rgba(91, 160, 224, 0.3), inset 0 0 8px rgba(91, 160, 224, 0.25);
  pointer-events: none;
  opacity: 0;
  animation: sonar-ping 7s ease-out infinite;
}
@keyframes sonar-ping {
  0%   { opacity: 0; transform: scale(0.15); }
  5%   { opacity: 0.65; }
  100% { opacity: 0; transform: scale(30); }
}

/* 生物荧光呼吸 (2026-08-16 用户选定) — 侧栏一言卡片缓慢明暗 */
#hitokotoWidget { position: relative; overflow: hidden; }
#hitokotoWidget::after {
  content: ''; position: absolute; inset: 0; pointer-events: none;
  background: radial-gradient(ellipse at 50% 100%, rgba(91,160,224,0.12), transparent 70%);
  animation: bio-breathe 5.5s ease-in-out infinite;
}
@keyframes bio-breathe { 0%,100%{opacity:0.15} 50%{opacity:0.6} }


.hero-wallpaper {
  position: relative;
  width: 100%;
  height: 100vh;
  min-height: 600px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.hero-wallpaper .wallpaper-bg {
  position: absolute;
  inset: 0;
  background-image: url('<?= $BASE ?>/assets/images/<?= is_file(__DIR__ . '/assets/images/wallpaper.jpg') ? 'wallpaper.jpg' : 'gallery/slide-01.jpg' ?>');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  z-index: 0;
}

<?php if (!is_file(__DIR__ . '/assets/images/wallpaper-lain.png')): ?>
html[data-scene="lain"] .hero-wallpaper .wallpaper-bg {
  background-image: url('<?= $BASE ?>/assets/images/gallery/slide-04.jpg');
}
<?php endif; ?>
<?php if (!is_file(__DIR__ . '/assets/images/my-avatar-lain.jpg')): ?>
html[data-scene="lain"] .panel-avatar::before {
  background-image: url('<?= $BASE ?>/assets/images/gallery/slide-06.jpg');
}
<?php endif; ?>

/* Fallback gradient when no wallpaper */
/* Only visible when wallpaper image fails to load or is missing */
.hero-wallpaper .wallpaper-fallback {
  position: absolute;
  inset: 0;
  background: linear-gradient(160deg, #051525 0%, #0a2848 30%, #0d1a30 60%, #051520 100%);
  z-index: -1;
}

/* Ocean shimmer overlay on wallpaper */
.hero-wallpaper .wallpaper-shimmer {
  position: absolute;
  inset: 0;
  z-index: 1;
  background:
    linear-gradient(180deg, rgba(8,24,40,0.15) 0%, transparent 40%, transparent 70%, rgba(8,24,40,0.6) 100%);
  pointer-events: none;
}

/* Subtle caustic light effect */
.hero-wallpaper .caustic-overlay {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  opacity: 0.08;
  background:
    radial-gradient(ellipse at 30% 40%, rgba(142,208,232,0.5) 0%, transparent 50%),
    radial-gradient(ellipse at 70% 30%, rgba(91,160,224,0.4) 0%, transparent 45%),
    radial-gradient(ellipse at 50% 80%, rgba(91,160,224,0.25) 0%, transparent 50%);
  animation: caustic-drift 12s ease-in-out infinite;
}

@keyframes caustic-drift {
  0%, 100% { opacity: 0.06; transform: scale(1); }
  33% { opacity: 0.1; transform: scale(1.02); }
  66% { opacity: 0.07; transform: scale(0.99); }
}

/* Hero text content */
.hero-text-center {
  position: relative;
  z-index: 2;
  text-align: center;
  padding: 60px 20px 20px;
}

.hero-text-center .hero-line1 {
  font-size: clamp(2.4rem, 5.5vw, 4rem);
  font-weight: 400;
  letter-spacing: 0.02em;
  color: #8ed0e8;
  text-shadow: 0 2px 30px rgba(0,0,0,0.5), 0 0 80px rgba(142,208,232,0.35), 0 0 120px rgba(142,208,232,0.15);
  margin-bottom: 22px;
  animation: hero-text-in 1.2s ease-out;
  line-height: 1.3;
}

.hero-text-center .hero-line1 .en {
  font-family: 'Great Vibes', cursive;
  font-size: 1.3em;
  display: block;
}

.hero-text-center .hero-line1 .en-sub {
  font-family: 'Rajdhani', 'Exo 2', sans-serif;
  font-size: 0.45em;
  font-weight: 300;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  display: block;
}

.hero-text-center .hero-line2 {
  font-family: 'Noto Serif SC', 'Georgia', serif;
  font-size: clamp(0.78rem, 1.2vw, 0.9rem);   /* 2026-08-16 用户选定: 小一号, 与 Hello 拉开节奏 */
  font-weight: 300;
  font-style: italic;
  letter-spacing: 0.03em;
  line-height: 1.5;            /* §4.1: italic descender clearance for y/p/g/j/q */
  padding-bottom: 4px;         /* reserve space so descenders don't clip */
  color: rgba(216,234,248,1);  /* 2026-11-01 用户选定「亮字+深影」: 壁纸偏亮, 0.68 透明度糊在图上 */
  text-shadow: 0 2px 6px rgba(8,24,40,0.85), 0 0 2px rgba(8,24,40,0.7);  /* 阴影用 Void Ink 而非纯黑 */
  animation: hero-text-in 1.4s ease-out;
}
[data-theme="light"] .hero-text-center .hero-line2 { color: rgba(26,48,64,0.72); }

/* 打字机光标 (2026-08-27 用户拍板) — 与 hero 同色系, reduced-motion 由 shared.css 全局降级 */
.hero-text-center .hero-line2 .tw-cursor {
  display: inline-block;
  margin-left: 1px;
  animation: tw-blink 0.9s steps(1) infinite;
}
@keyframes tw-blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }

@keyframes hero-text-in {
  from { opacity: 0; transform: translateY(50px); filter: blur(6px); }
  to { opacity: 1; transform: translateY(0); filter: blur(0); }
}

/* ============================================================
   Navbar — Glass + Blur
   2026-08-16 去重: 公共 navbar 规则统一走 shared.css;
   本页仅保留首页专属的「滚过 Hero 才现身」行为。
   ============================================================ */
.navbar {
  position: fixed; top: 0; left: 0; right: 0; z-index: 100; height: 66px;
  background: var(--bg-card); backdrop-filter: blur(22px);
  -webkit-backdrop-filter: blur(22px);
  border-bottom: 1px solid var(--border-glow);
  display: flex; align-items: center;
  transition: var(--transition-smooth);
  transform: translateY(-100%);
}
.navbar.visible { transform: translateY(0); }


/* User greeting when logged in */
.user-greeting {
  display: flex; align-items: center; gap: 10px;
  font-family: var(--font-display); font-size: 0.85rem; color: var(--accent); letter-spacing: 0.04em;
}
.user-greeting .user-avatar-small {
  width: 34px; height: 34px; border-radius: 50%;
  background: linear-gradient(135deg, var(--primary), var(--accent));
  display: flex; align-items: center; justify-content: center;
  overflow: hidden; border: 2px solid rgba(142,208,232,0.3);
}
.user-avatar-small img { width: 100%; height: 100%; object-fit: cover; }

/* ============================================================
   Wave Divider — Smooth transition from hero
   ============================================================ */
.wave-divider {
  position: relative;
  z-index: 3;
  margin-top: -80px;    /* 向上覆盖壁纸底部 80px */
  margin-bottom: -30px; /* 向下覆盖博客顶部 30px */
  line-height: 0;
  pointer-events: none; /* 不阻挡下方内容点击 */
}

.wave-divider .waves {
  width: 100%;
  height: 130px;
  display: block;
}

.wave-parallax use {
  animation: wave-move 12s cubic-bezier(0.55, 0.5, 0.45, 0.5) infinite;
}

.wave-parallax use:nth-child(1) { animation-delay: -2s; animation-duration: 8s; }
.wave-parallax use:nth-child(2) { animation-delay: -4s; animation-duration: 10s; }
.wave-parallax use:nth-child(3) { animation-delay: -6s; animation-duration: 13s; }
.wave-parallax use:nth-child(4) { animation-delay: -8s; animation-duration: 16s; }

@keyframes wave-move {
  0% { transform: translate(-90px, 0); }
  100% { transform: translate(85px, 0); }
}

/* ============================================================
   深海观测窗 — 2026-10-02 接替下线的音乐位 (公开图库慢速交叉淡化)
   ⚠️ 尺寸必须锁死: hero 行高 = 两栏内容的较大值, 不锁会撑高整行
   (实测: 空格子内容一撑, hero 825 → 1048, 右栏雷达下方留一大块空白)
   ============================================================ */
.hero-viewport {
  background: var(--bg-card); backdrop-filter: blur(14px);
  border: 1px solid var(--border-glow); border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm); padding: 14px 16px;
  display: flex; flex-direction: column; gap: 10px;
  margin: auto 0 0; flex: 0 1 auto; min-height: 0;
  transition: var(--transition-smooth);
}
.hero-viewport:hover { border-color: var(--border-glow-strong); box-shadow: var(--shadow-md), inset 0 1px 0 rgba(255,255,255,0.04); }
.viewport-head {
  font-family: var(--font-display); font-size: 0.7rem; font-weight: 600;
  letter-spacing: 0.08em; color: var(--accent); text-transform: uppercase;
  display: flex; align-items: center; gap: 6px; flex: none;
}
.viewport-head .diamond-sm { width: 5px; height: 5px; background: var(--accent); transform: rotate(45deg); box-shadow: 0 0 3px var(--accent); flex: none; }
.viewport-count { margin-left: auto; color: var(--text-muted); letter-spacing: 0.04em; }
.viewport-frame {
  position: relative; aspect-ratio: 16 / 9; max-height: 460px; flex: none;
  border-radius: var(--radius-sm); overflow: hidden;
  border: 1px solid var(--border-glow); background: rgba(0,0,0,0.35);
}
.viewport-slide { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; opacity: 0; transition: opacity 1.6s ease; }
.viewport-slide.active { opacity: 1; }
.viewport-vault { aspect-ratio: 16 / 9; max-height: 460px; overflow-y: auto; flex: none; padding-right: 6px; }
.viewport-vault ul { list-style: none; margin: 0; padding: 0; }
.viewport-vault li { margin-bottom: 8px; }
.viewport-vault a { font-size: 0.8rem; color: var(--text-secondary); text-decoration: none; letter-spacing: 0.02em; }
.viewport-vault a:hover { color: var(--accent); }
.viewport-vault p { font-size: 0.72rem; color: var(--text-muted); margin: 10px 0 0; }
.viewport-toggle {
  align-self: flex-start; flex: none; font-family: var(--font-display);
  font-size: 0.66rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase;
  color: var(--accent); background: transparent; border: 1px solid var(--border-glow);
  border-radius: var(--radius-pill); padding: 5px 12px; cursor: pointer; transition: var(--transition-smooth);
}
.viewport-toggle:hover { border-color: var(--accent); box-shadow: 0 0 8px rgba(142,208,232,0.2); }
@media (prefers-reduced-motion: reduce) { .viewport-slide { transition: none; } }
/* --- Particle Ocean Canvas --- */
.particle-ocean {
  position: fixed; inset: 0; width: 100%; height: 100%;
  pointer-events: none; z-index: 1;
  mask-image: linear-gradient(to bottom, transparent 60%, black 85%, black 100%);
  -webkit-mask-image: linear-gradient(to bottom, transparent 60%, black 85%, black 100%);
}
.sparkle-layer {
  position: fixed; inset: 0; width: 100%; height: 100%;
  pointer-events: none; z-index: 1;
}

/* ============================================================
   Skill Radar Chart — replaces compact gallery in hero right column
   ============================================================ */
.radar-card {
  background: var(--bg-card); backdrop-filter: blur(14px);
  border: 1px solid var(--border-glow); border-radius: var(--radius-lg);
  padding: 16px; box-shadow: var(--shadow-sm);
  margin-top: 16px; /* 2026-10-02: 社交按钮搬去左栏后, 顶上不再有它的 margin 撑开间距 */
  transition: var(--transition-smooth);
}
.radar-card:hover { border-color: var(--border-glow-strong); box-shadow: var(--shadow-md); }
.radar-title {
  font-family: var(--font-display); font-size: 0.7rem; font-weight: 600;
  letter-spacing: 0.08em; color: var(--accent); text-transform: uppercase;
  margin-bottom: 8px; display: flex; align-items: center; gap: 6px;
}
.radar-title .diamond-sm {
  width: 5px; height: 5px; background: var(--accent);
  transform: rotate(45deg); box-shadow: 0 0 3px var(--accent); flex-shrink: 0;
}
.radar-chart { text-align: center; }
.radar-svg { width: 100%; max-width: 292px; height: auto; }
.radar-shape { transition: all 0.6s ease; }
.radar-card:hover .radar-shape { fill: rgba(91,160,224,0.22); }

/* ============================================================
   Blog Content Section (below hero)
   ============================================================ */
.blog-section {
  position: relative; z-index: 2;
  max-width: 1200px; margin: 0 auto; padding: 60px 28px 40px;
}

/* Section transition divider */
.section-divider {
  position: relative; z-index: 2; text-align: center; padding: 8px 0 20px;
}
.section-divider .divider-line {
  display: inline-block; width: 60px; height: 2px;
  background: linear-gradient(90deg, transparent, var(--accent), transparent);
  opacity: 0.5;
}

/* ============================================================
   Hero Content (within blog section, not full-screen)
   ============================================================ */
.blog-hero {
  display: grid;
  grid-template-columns: 1fr 380px;
  gap: 40px;
  align-items: stretch;
  min-height: 320px;
  position: relative;
  margin-bottom: 50px;
}
.blog-hero-right {
  display: flex; flex-direction: column; gap: 20px;
}

.blog-hero-content { position: relative; display: flex; flex-direction: column; min-height: 0; }

/* Corner brackets */
.blog-hero-content::before, .blog-hero-content::after {
  content: ''; position: absolute; width: 40px; height: 40px;
  border-color: var(--border-glow); border-style: solid; pointer-events: none; transition: var(--transition-smooth);
}
.blog-hero-content::before { top: -10px; left: -10px; border-width: 2px 0 0 2px; border-top-left-radius: 6px; }
.blog-hero-content::after { bottom: -10px; right: -10px; border-width: 0 2px 2px 0; border-bottom-right-radius: 6px; }

.hero-badge {
  display: inline-flex; align-items: center; gap: 8px;
  background: rgba(142,208,232,0.06); border: 1px solid rgba(142,208,232,0.18);
  border-radius: 50px; padding: 6px 16px; margin-bottom: 20px;
  font-size: 0.78rem; font-weight: 600; letter-spacing: 0.08em;
  color: var(--accent); text-transform: uppercase; font-family: var(--font-display);
}
.hero-badge .diamond {
  width: 8px; height: 8px; background: var(--accent); transform: rotate(45deg); box-shadow: 0 0 6px var(--accent);
}

.blog-hero-title {
  font-family: var(--font-display); font-size: 2.8rem; font-weight: 700;
  line-height: 1.15; letter-spacing: 0.02em; margin-bottom: 16px;
  background: linear-gradient(135deg, #d8eaf8 0%, var(--accent) 50%, var(--primary) 100%);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
  filter: drop-shadow(0 0 18px rgba(142,208,232,0.25));
}

.blog-hero-subtitle {
  font-size: 1rem; line-height: 1.8; color: var(--text-secondary); max-width: 520px;
}

/* Hero Panel — Character Info */
.hero-panel {
  background: var(--bg-card); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
  border: 1px solid var(--border-glow); border-radius: var(--radius-lg);
  padding: 28px; position: relative;
  box-shadow: var(--shadow-md), var(--shadow-glow);
  transition: var(--transition-smooth);
}
.hero-panel:hover {
  border-color: var(--border-glow-strong);
  box-shadow: var(--shadow-lg), 0 0 28px rgba(91,160,224,0.25), inset 0 1px 0 rgba(255,255,255,0.04);
  transform: translateY(-3px);
}

.panel-hud-header {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 20px; padding-bottom: 14px; border-bottom: 1px solid rgba(91,160,224,0.18);
}
.hud-label { font-family: var(--font-display); font-size: 0.7rem; font-weight: 600; letter-spacing: 0.1em; color: var(--text-muted); text-transform: uppercase; }
.hud-value { font-family: var(--font-display); font-size: 0.85rem; font-weight: 500; color: var(--accent); letter-spacing: 0.04em; }

.panel-avatar-row { display: flex; align-items: center; gap: 18px; margin-bottom: 20px; }

.panel-avatar {
  width: 70px; height: 70px; border-radius: 50%; position: relative; overflow: hidden;
  border: 2px solid rgba(142,208,232,0.3); box-shadow: 0 0 22px rgba(91,160,224,0.3); flex-shrink: 0;
}
.panel-avatar img { width: 100%; height: 100%; object-fit: cover; }
.panel-avatar .avatar-placeholder {
  width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;
  background: linear-gradient(135deg, var(--primary), var(--accent)); font-size: 2rem; color: var(--text-primary);
}
.panel-avatar::after {
  content: ''; position: absolute; top: -50%; left: -50%; width: 200%; height: 200%;
  background: conic-gradient(transparent, rgba(142,208,232,0.18), transparent, rgba(91,160,224,0.12), transparent);
  animation: avatar-spin 9s linear infinite;
}
@keyframes avatar-spin { 100% { transform: rotate(360deg); } }

.panel-name-group h3 { font-family: var(--font-display); font-size: 1.35rem; font-weight: 700; letter-spacing: 0.04em; color: var(--text-primary); }
.panel-name-group span { font-size: 0.76rem; color: var(--text-muted); font-weight: 500; letter-spacing: 0.05em; }

.hud-data-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid rgba(91,160,224,0.07); }
.hud-data-row:last-child { border-bottom: none; }
.hud-data-label { font-size: 0.78rem; color: var(--text-muted); letter-spacing: 0.05em; font-weight: 500; }
.hud-data-val { font-family: var(--font-display); font-size: 0.85rem; color: var(--accent); font-weight: 600; letter-spacing: 0.04em; }

.hud-bar-wrap { margin-top: 16px; }
.hud-bar-label { display: flex; justify-content: space-between; font-size: 0.7rem; color: var(--text-muted); margin-bottom: 6px; letter-spacing: 0.06em; text-transform: uppercase; }
.hud-bar { height: 4px; border-radius: 4px; background: rgba(91,160,224,0.1); overflow: hidden; }
.hud-bar-fill { height: 100%; border-radius: 4px; background: linear-gradient(90deg, var(--primary), var(--accent)); box-shadow: 0 0 8px rgba(91,160,224,0.45); }

/* ============================================================
   Character Showcase
   ============================================================ */
.char-showcase { margin-bottom: 50px; }
.section-label { display: flex; align-items: center; gap: 10px; margin-bottom: 28px; }
.section-label .diamond-dec {
  width: 10px; height: 10px; background: var(--accent); transform: rotate(45deg);
  box-shadow: 0 0 8px var(--accent); }
.section-label span { font-family: var(--font-display); font-size: 0.72rem; font-weight: 600; letter-spacing: 0.14em; color: var(--text-muted); text-transform: uppercase; }

.char-card-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
.char-card {
  background: var(--bg-card); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--border-glow); border-radius: var(--radius-lg); padding: 24px;
  text-align: center; transition: var(--transition-smooth); position: relative; overflow: hidden;
  box-shadow: var(--shadow-sm);
}
.char-card::before { content: ''; position: absolute; top:0;left:0;right:0;height:2px; background: linear-gradient(90deg,transparent,var(--accent),transparent); opacity:0; transition: opacity var(--transition-smooth); }
.char-card:hover { border-color: var(--border-glow-strong); box-shadow: var(--shadow-lg), 0 0 28px rgba(91,160,224,0.22); transform: translateY(-4px); }
.char-card:hover::before { opacity: 1; }
.char-card-icon { font-size: 2.2rem; margin-bottom: 12px; display: block; }
.char-card-title { font-family: var(--font-display); font-size: 0.72rem; font-weight: 600; letter-spacing: 0.1em; color: var(--text-muted); text-transform: uppercase; margin-bottom: 6px; }
.char-card-value { font-family: var(--font-display); font-size: 1.15rem; font-weight: 700; color: var(--text-primary); letter-spacing: 0.04em; }

/* ============================================================
   Content Grid — Blog Posts + Sidebar
   ============================================================ */
.content-grid { display: grid; grid-template-columns: 1fr 340px; gap: 40px; align-items: stretch; } /* 2026-08-27 用户: 左右栏等高 */
.posts-column { display: flex; flex-direction: column; }
.posts-grid { flex: 1; } /* 文章区吃满高度, pagination 落底, 与侧栏对齐 */
/* 2026-10-31: 原生 #postsGrid 锚点跳转要给固定导航(66px)让位, 否则第一张卡被压在导航下面 */
#postsGrid { scroll-margin-top: 82px; }

/* Posts Header */
.posts-header { display: flex; align-items: center; gap: 14px; margin-bottom: 28px; }
.posts-header .diamond-line { flex: 1; height: 1px; background: linear-gradient(90deg, rgba(91,160,224,0.28), transparent); }
.posts-header h2 { font-family: var(--font-display); font-size: 1.45rem; font-weight: 700; letter-spacing: 0.06em; color: var(--text-primary); white-space: nowrap; }

/* Article Cards */
.article-card {
  background: var(--bg-card); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--border-glow); border-radius: var(--radius-lg); padding: 28px;
  margin-bottom: 24px; transition: var(--transition-smooth); position: relative; overflow: hidden;
  box-shadow: var(--shadow-sm);
}
.article-card::before, .article-card::after {
  content: ''; position: absolute; width: 24px; height: 24px;
  border-color: var(--border-glow); border-style: solid; pointer-events: none; transition: var(--transition-smooth); opacity: 0.45;
}
.article-card::before { top: 8px; left: 8px; border-width: 1px 0 0 1px; }
.article-card::after { bottom: 8px; right: 8px; border-width: 0 1px 1px 0; }
.article-card .card-glow-line { position: absolute; top:0;left:0;right:0;height:2px; background: linear-gradient(90deg,transparent,var(--accent),var(--primary),transparent); opacity:0; transition: opacity var(--transition-smooth); }
.article-card:hover .card-glow-line { opacity: 1; }
.article-card:hover { border-color: var(--border-glow-strong); box-shadow: var(--shadow-lg), 0 0 32px rgba(91,160,224,0.2), inset 0 1px 0 rgba(255,255,255,0.04); transform: translateY(-4px); background: var(--bg-card-hover); }
/* Cover image cards — transition to show cover on hover */
.article-card[style*="--card-cover"] { transition: background 0.45s ease, transform var(--transition-smooth), box-shadow var(--transition-smooth), border-color var(--transition-smooth); }
/* 封面右图 (2026-08-27 用户拍板, 参照 mizuki: 图片右边栏不占整行) */
.article-card:has(.card-cover-side) { display:grid; grid-template-columns: 1fr 96px; gap: 18px; align-items: center; }
.card-body { min-width: 0; }
.card-cover-side { height:88px; overflow:hidden; border-radius:var(--radius-sm); margin:4px 0; align-self:center; }
.card-cover-side img { width:100%; height:100%; object-fit:cover; display:block; transition:transform 0.5s ease; }
.article-card:hover .card-cover-side img { transform:scale(1.08); }
/* 2026-08-27 用户: 移除 hover 封面背景浮现 (封面只留右侧图栏) */
.article-card[style*="--card-cover"]:hover { background: var(--bg-card-hover); }
.article-card[style*="--card-cover"]:hover::before,
.article-card[style*="--card-cover"]:hover::after { border-color: var(--border-glow-strong); }
.article-card:hover::before, .article-card:hover::after { border-color: var(--border-glow-strong); opacity: 1; }

.card-meta { display: flex; align-items: center; gap: 16px; margin-bottom: 14px; font-size: 0.76rem; color: var(--text-muted); letter-spacing: 0.04em; }
.card-meta .meta-cat { background: rgba(91,160,224,0.08); color: var(--primary); padding: 3px 10px; border-radius: 50px; font-weight: 600; font-size: 0.7rem; letter-spacing: 0.05em; border: 1px solid rgba(91,160,224,0.18); }
.card-meta .meta-date { display: flex; align-items: center; gap: 4px; }
.meta-comments { font-size:0.7rem;color:var(--text-haze);margin-left:auto; }
.card-meta .meta-date::before { content: ''; width: 4px; height: 4px; border-radius: 50%; background: var(--text-muted); }

.card-title-link { text-decoration: none; }
.article-card h3 { font-family: var(--font-display); font-size: 1.3rem; font-weight: 700; color: var(--text-primary); margin-bottom: 10px; letter-spacing: 0.03em; transition: color var(--transition-smooth); line-height: 1.35; }
.article-card:hover h3 { color: var(--accent); }
.article-card p { color: var(--text-secondary); font-size: 0.9rem; line-height: 1.75; margin-bottom: 16px; }

.card-footer-row { display: flex; align-items: center; justify-content: space-between; padding-top: 14px; border-top: 1px solid rgba(91,160,224,0.09); }
.card-tags { display: flex; gap: 8px; flex-wrap: wrap; }
.card-tags span { font-size: 0.7rem; color: var(--text-muted); letter-spacing: 0.04em; }
.card-tags span::before { content: '#'; color: var(--accent); }
.card-read-more { font-family: var(--font-display); font-size: 0.8rem; font-weight: 600; color: var(--accent); text-decoration: none; letter-spacing: 0.06em; transition: var(--transition-smooth); display: flex; align-items: center; gap: 6px; }
.card-read-more .arrow { display: inline-block; transition: transform var(--transition-smooth); }
.card-read-more:hover { color: var(--primary); text-shadow: 0 0 12px rgba(91,160,224,0.45); }
.card-read-more:hover .arrow { transform: translateX(4px); }

/* Gallery thumb hover */
.gallery-thumb:hover { border-color:var(--border-glow-strong); box-shadow:0 0 12px rgba(91,160,224,0.2); }
.gallery-thumb:hover img { transform:scale(1.08); }

/* Pagination */
.pagination { display:flex; justify-content:center; align-items:center; gap:8px;
  margin-top:32px; padding:20px 0; }
.pagination a, .pagination span { display:inline-flex; align-items:center; justify-content:center;
  min-width:36px; height:36px; padding:0 8px; font-family:var(--font-display); font-size:0.78rem;
  font-weight:600; letter-spacing:0.04em; border-radius:50px; text-decoration:none;
  transition:var(--transition-smooth); }
.pagination a { color:var(--text-secondary); border:1px solid rgba(91,160,224,0.15); }
.pagination a:hover { border-color:var(--accent); color:var(--accent);
  background:rgba(91,160,224,0.08); }
.pagination .current { color:var(--text-primary); background:var(--primary); border-color:var(--primary);
  box-shadow:0 0 12px rgba(91,160,224,0.3); }
.pagination .disabled { color:var(--text-haze); border-color:transparent; pointer-events:none; }

/* ============================================================
   Sidebar
   ============================================================ */
.sidebar { position: sticky; top: 86px; }
.sidebar-widget {
  background: var(--bg-card); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
  border: 1px solid var(--border-glow); border-radius: var(--radius-lg); padding: 24px;
  margin-bottom: 28px; box-shadow: var(--shadow-sm); transition: var(--transition-smooth); position: relative;
}
.sidebar-widget:hover { border-color: var(--border-glow-strong); box-shadow: var(--shadow-md), inset 0 1px 0 rgba(255,255,255,0.04); }

.widget-title { font-family: var(--font-display); font-size: 0.78rem; font-weight: 700; letter-spacing: 0.1em; color: var(--accent); text-transform: uppercase; margin-bottom: 18px; padding-bottom: 10px; border-bottom: 1px solid rgba(91,160,224,0.13); display: flex; align-items: center; gap: 8px; }
.widget-title .diamond-sm { width: 6px; height: 6px; background: var(--accent); transform: rotate(45deg); box-shadow: 0 0 4px var(--accent); }

.about-avatar-wrap { display: flex; align-items: center; gap: 14px; margin-bottom: 14px; }
.about-avatar {
  width: 52px; height: 52px; border-radius: 50%; flex-shrink: 0; overflow: hidden;
  box-shadow: 0 0 16px rgba(91,160,224,0.2); border: 2px solid rgba(91,160,224,0.2);
}
.about-avatar img { width: 100%; height: 100%; object-fit: cover; }
.about-avatar .avatar-placeholder-sm {
  width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;
  background: linear-gradient(135deg, var(--primary), var(--accent)); font-size: 1.3rem; color: var(--text-primary);
}

.about-name-stack strong { display: block; font-size: 1rem; color: var(--text-primary); }
.about-name-stack span { font-size: 0.7rem; color: var(--text-muted); letter-spacing: 0.04em; }
.about-bio { font-size: 0.82rem; line-height: 1.75; color: var(--text-secondary); margin-bottom: 14px; }
.about-hud-mini { display: flex; gap: 16px; font-size: 0.7rem; color: var(--text-muted); letter-spacing: 0.04em; }
.about-hud-mini strong { color: var(--accent); font-family: var(--font-display); font-size: 0.85rem; }

/* Social icon links */
.social-links-row { display:flex;gap:12px;margin-top:22px;flex-wrap:wrap }
.social-icon-link { color:var(--text-secondary);text-decoration:none;font-size:0.82rem;
  padding:8px 20px;border:1px solid var(--border-glow);border-radius:var(--radius-pill);
  font-family:var(--font-display);letter-spacing:0.04em;transition:var(--transition-smooth); }
.social-icon-link:hover { color:var(--accent);border-color:var(--accent);
  background:rgba(91,160,224,0.08); }

.tag-cloud { display: flex; flex-wrap: wrap; gap: 8px; }
.tag-cloud a { display: inline-block; padding: 5px 14px; background: rgba(91,160,224,0.06); border: 1px solid rgba(91,160,224,0.13); border-radius: 50px; font-size: 0.73rem; color: var(--text-secondary); text-decoration: none; letter-spacing: 0.03em; transition: var(--transition-smooth); }
.tag-cloud a:hover { background: rgba(91,160,224,0.13); border-color: var(--border-glow-strong); color: var(--accent); transform: translateY(-2px); box-shadow: 0 4px 12px rgba(91,160,224,0.16); }

/* Friend links */
.friend-links { display:flex; flex-direction:column; gap:4px; }
.friend-links a { display:block; padding:8px 12px; font-size:0.78rem; color:var(--text-secondary);
  text-decoration:none; border-radius:var(--radius-sm); transition:var(--transition-smooth); }
.friend-links a:hover { background:rgba(91,160,224,0.08); color:var(--accent); padding-left:16px; }

/* ============================================================
   Latest Signals / 最新信号 — 侧栏组件 (2026-08 用户拍板: 低频安静, 状态点 3s 脉冲, hover 光晕 0.35)
   ============================================================ */
.signal-list { display:flex; flex-direction:column; gap:2px; }
.signal-item {
  display:flex; align-items:flex-start; gap:10px; text-decoration:none;
  padding:8px 10px; border-radius:var(--radius-sm); border:1px solid transparent;
  transition:var(--transition-smooth);
}
.signal-item:hover { background:rgba(91,160,224,0.08); border-color:rgba(91,160,224,0.35); box-shadow:0 0 12px rgba(91,160,224,0.35); }
.signal-dot {
  flex-shrink:0; width:7px; height:7px; margin-top:6px; border-radius:50%;
  background:var(--accent); box-shadow:0 0 6px rgba(142,208,232,0.5);
  animation:signal-pulse 3s ease-in-out infinite;
}
@keyframes signal-pulse { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:0.45; transform:scale(0.82); } }
.signal-body { display:flex; flex-direction:column; gap:2px; min-width:0; }
.signal-meta { font-family:var(--font-display); font-size:0.68rem; color:var(--accent); letter-spacing:0.04em; }
.signal-text { font-size:0.75rem; color:var(--text-secondary); line-height:1.5; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.signal-item:hover .signal-text { color:var(--text-primary); }

/* ============================================================
   Dive Calendar / 深潜日历 — 侧栏组件 (2026-08 用户拍板: HUD 热力图, glob 直读零缓存, 今日低频脉冲 3s)
   ============================================================ */
.dive-cal-head { display:flex; justify-content:space-between; font-family:var(--font-display);
  font-size:0.68rem; color:var(--text-muted); letter-spacing:0.06em; margin-bottom:10px; }
.dive-cal-grid { display:grid; grid-template-columns:repeat(7,1fr); gap:4px; }
.dive-cal-dow { text-align:center; font-size:0.6rem; color:var(--text-haze); font-family:var(--font-display); padding-bottom:2px; }
.dive-cal-cell {
  aspect-ratio:1; display:flex; align-items:center; justify-content:center;
  font-size:0.66rem; color:var(--text-muted); border-radius:var(--radius-sm);
  border:1px solid transparent; transition:var(--transition-smooth);
}
/* 2026-09-10: 四段强度热力图 (--viz-* 顺序色阶, 科研冰雪蓝阶; 深浅主题各自反转) */
.dive-cal-cell.posted:hover { filter:brightness(1.15); box-shadow:0 0 12px rgba(91,160,224,0.35); }
.dive-cal-cell.lv1 { color:var(--viz-1-ink); background:var(--viz-1-bg); }
.dive-cal-cell.lv2 { color:var(--viz-2-ink); background:var(--viz-2-bg); }
.dive-cal-cell.lv3 { color:var(--viz-3-ink); background:var(--viz-3-bg); box-shadow:0 0 10px rgba(142,208,232,0.25); }
.dive-cal-cell.today { color:var(--bg-deep); background:var(--primary); border-color:var(--primary);
  font-weight:600; animation:signal-pulse 3s ease-in-out infinite; }

/* Tag filter bar */
.tag-filter-bar { display:flex; align-items:center; gap:12px; padding:10px 16px;
  margin-bottom:20px; background:rgba(91,160,224,0.06); border:1px solid var(--border-glow);
  border-radius:var(--radius-pill); font-size:0.78rem; color:var(--text-secondary);
  font-family:var(--font-display); letter-spacing:0.03em; }
.tag-filter-bar strong { color:var(--accent); }
.tag-filter-clear { color:var(--secondary); text-decoration:none; font-size:0.7rem;
  font-weight:600; letter-spacing:0.04em; margin-left:auto; }
.tag-filter-clear:hover { text-decoration:underline; }
.card-tags span { cursor:pointer; transition:var(--transition-smooth); }
.card-tags span:hover { color:var(--accent); }

/* ============================================================
   Responsive
   ============================================================ */
@media (max-width: 1024px) {
  .blog-hero { grid-template-columns: 1fr; gap: 30px; }
  .hero-viewport { margin-top: 18px; }  /* 单列堆叠时列高=内容高, auto 会归零 */
  .hero-panel { max-width: 500px; }
  .content-grid { grid-template-columns: 1fr; }
  .sidebar { position: static; top: auto; }
  .char-card-grid { grid-template-columns: repeat(3, 1fr); }
}
@media (max-width: 768px) {
  .blog-hero-title { font-size: 2rem; }
  /* 封面右图 <768px 回顶部横幅 (2026-08-27) */
  .article-card:has(.card-cover-side) { grid-template-columns: 1fr; gap: 12px; }
  .card-cover-side { height:110px; width:100%; }
  .char-card-grid { grid-template-columns: 1fr 1fr; }
  .footer-inner { flex-direction: column; text-align: center; }
  .hero-wallpaper .hero-line1 { font-size: 1.8rem; }
}
@media (max-width: 480px) {
  .blog-hero-title { font-size: 1.6rem; }
  .char-card-grid { grid-template-columns: 1fr; }
  .hero-panel { padding: 18px; }
}
</style>
</head>
<body class="g-page">
<?php require __DIR__ . '/includes/preloader.php'; ?>
<div class="legacy-home">
<?php require __DIR__ . '/includes/background.php'; ?>

<!-- Particle Ocean — Deep Sea Bioluminescent Visualization -->
<canvas class="particle-ocean" id="particleOcean"></canvas>
<canvas class="sparkle-layer" id="sparkleCanvas"></canvas>


<!-- ============================================================
     Wallpaper Hero — Full Screen
     ============================================================ -->
<section class="hero-wallpaper" id="top">
  <div class="wallpaper-bg"></div>
  <div class="wallpaper-fallback"></div>
  <div class="wallpaper-shimmer"></div>
  <div class="caustic-overlay"></div>
  <div class="hero-sonar" aria-hidden="true">
    <!-- 隐藏场景专用: 声呐环换成示波器波形 (其他场景 display:none) -->
    <svg class="lain-scope" viewBox="0 0 200 76" preserveAspectRatio="none" aria-hidden="true">
      <polyline class="lain-scope-line" id="lainScopeLine" fill="none" stroke-width="1.2" points=""></polyline>
    </svg>
  </div>

  <div class="hero-text-center">
    <h1 class="hero-line1"><span class="en">Hello</span><br><span class="en-sub">Welcome to Cola's blog</span></h1>
    <?php
    // 首页主标语 — 六句轮换池，每次刷新随机一句 (2026-11-01 用户提供)
    $heroLines = [
      ['text' => '“Coz your broken heart has frozen mine”', 'from' => 'Frozen'],
      ['text' => '“手と手繋いだ帰り道 茜染まる渚”', 'from' => 'Dear Moments'],
      ['text' => '“Не остаться в этой траве Не остаться в этой траве”', 'from' => 'Группа крови'],
      ['text' => '“Let me go~ I\'m making the calls~”', 'from' => 'Let Me Go'],
      ['text' => '“だんご だんご 大家族”', 'from' => 'だんご大家族'],
      ['text' => '“like you say a new day will bring us tomorrow...”', 'from' => 'Luv (Sic) pt.1'],
      ['text' => '“Sing for me, let me feel released. Let me learn from my mistakes”', 'from' => 'Worry'],
      ['text' => '“Lay down your pieces. And let\'s begin OBJECT CREATION”', 'from' => 'world.execute(me)'],
      ['text' => '“Surrender, come alive. Envision it freely. Embers of my psyche. Like me”', 'from' => 'embers'],
      ['text' => '“また夜が明ければお別れ　夢は遠きまぼろしに”', 'from' => 'Shiki No Uta'],
      ['text' => '“I see the crystal raindrops fall. And the beauty of it all.”', 'from' => 'Just The Two Of Us'],
      ['text' => '“你说你不想在这里  我也不想在这里  但天黑的太快想走早就来不及”', 'from' => '但'],
    ];
    $heroLine = $heroLines[array_rand($heroLines)];
    ?>
    <p class="hero-line2"><span class="typewriter"><?= htmlspecialchars($heroLine['text']) ?></span> <span style="font-style:normal;">— <?= htmlspecialchars($heroLine['from']) ?></span></p>
    <button type="button" class="legacy-switch" onclick="setScene('graphite')">新版主题 / Graphite</button>
  </div>

</section>

<!-- ============================================================
     SVG Wave Transition
     ============================================================ -->
<div class="wave-divider">
  <svg class="waves" xmlns="http://www.w3.org/2000/svg" viewBox="0 24 150 28" preserveAspectRatio="none" shape-rendering="auto">
    <defs>
      <path id="ocean-wave" d="M-160 44c30 0 58-18 88-18s 58 18 88 18 58-18 88-18 58 18 88 18 v44h-352z"></path>
    </defs>
    <g class="wave-parallax">
      <use href="#ocean-wave" x="48" y="0" fill="rgba(91,160,224,0.28)"></use>
      <use href="#ocean-wave" x="48" y="2" fill="rgba(55,110,165,0.5)"></use>
      <use href="#ocean-wave" x="48" y="4" fill="rgba(22,55,88,0.78)"></use>
      <use href="#ocean-wave" x="48" y="6" style="fill:var(--bg-deep)"></use>
    </g>
  </svg>
</div>

<!-- ============================================================
     Navbar (hidden initially, shows on scroll past hero)
     ============================================================ -->
<?php $navActive = 'home'; require __DIR__ . '/includes/navbar.php'; ?>

<!-- Section divider -->
<div class="section-divider" id="blog-start">
  <span class="divider-line"></span>
</div>

<!-- ============================================================
     Blog Content
     ============================================================ -->
<div class="blog-section">

  <?php
  $galleryDir = __DIR__ . '/assets/images/gallery/';
  $allImages = $slides = [];
  if (is_dir($galleryDir)) {
    $files = glob($galleryDir . '*.{jpg,jpeg,png,webp}', GLOB_BRACE);
    foreach ($files as $f) {
      $name = basename($f);
      $allImages[] = 'assets/images/gallery/' . $name;
      if (preg_match('/^slide-\d{2}\./', $name)) $slides[] = 'assets/images/gallery/' . $name;
    }
  }
  sort($slides);
  ?>

  <!-- Blog Hero -->
  <section class="blog-hero">
    <div class="blog-hero-content">
      <div class="hero-badge section-reveal reveal-left" style="transition-delay:0ms">
        <span class="diamond"></span>
        DEPTH 0x0028 // OCEAN LINK ACTIVE
      </div>
      <h2 class="blog-hero-title section-reveal" style="transition-delay:100ms">Cola's security blog</h2>
      <p class="blog-hero-subtitle section-reveal" style="transition-delay:200ms">
        恭喜你发现了可乐的秘密基地馁…里面汇集了可乐的各种知识内容的总结以及可能有碎碎念…可以往下翻翻看喔…只是一个小白啦如果知识内容有错误还请多多包涵馁…
      </p>

      <!-- 社交入口 — 2026-10-02 从右栏 hero-panel 搬到左栏 (填副标题与深海图库之间的空档), 放大成胶囊 -->
      <div class="social-links-row section-reveal" style="transition-delay:250ms">
        <a href="https://github.com/Cola-Ca0" target="_blank" rel="noopener" class="social-icon-link" title="GitHub">GitHub</a>
        <a href="mailto:cola_ca0@qq.com" class="social-icon-link" title="Email">Email</a>
        <a href="https://space.bilibili.com/629007860" target="_blank" rel="noopener" class="social-icon-link" title="Bilibili">Bilibili</a>
        <a href="<?= $BASE ?>/feed.xml" target="_blank" rel="noopener" class="social-icon-link" title="RSS">RSS</a>
      </div>

      <?php
      // 深海密件区 — 仅站长可见的 AI 代笔文章私区 (2026-09-10, 宪法 3.5 默认拒绝)
      $privatePosts = $isAdmin ? getPublishedPosts(__DIR__ . '/posts-private/') : [];
      ?>
      <!-- 深海观测窗 (2026-10-02) — 接替下线的音乐位: 公开图库慢速交叉淡化;
           站长视图多一枚小按钮切到深海密件, 访客/审核员只有图片。
           下线音频在 本地 .scratch/music-offline/ · 服务器 /var/www/music-offline/ -->
      <?php if ($slides): ?>
      <div class="hero-viewport section-reveal reveal-left lain-hide" id="heroViewport" style="transition-delay:350ms">
        <div class="viewport-head">
          <span class="diamond-sm"></span>
          <span id="viewportTitle">Deep Sea Gallery / 深海图库</span>
          <span class="viewport-count"><?= count($slides) ?> 帧</span>
        </div>
        <div class="viewport-frame" id="viewportSlides">
          <?php foreach ($slides as $i => $sl): $slUrl = $BASE . '/' . htmlspecialchars($sl); ?>
          <?php if ($i === 0): ?>
          <img class="viewport-slide active" src="<?= $slUrl ?>" alt="深潜影像 1" loading="lazy">
          <?php else: ?>
          <img class="viewport-slide" data-src="<?= $slUrl ?>" alt="深潜影像 <?= $i + 1 ?>">
          <?php endif; ?>
          <?php endforeach; ?>
        </div>
        <?php if ($isAdmin): ?>
        <div class="viewport-vault" id="viewportVault" hidden>
          <?php if ($privatePosts): ?>
          <ul>
            <?php foreach ($privatePosts as $pp): ?>
            <li><a href="<?= $BASE ?>/post/<?= htmlspecialchars($pp['slug']) ?>"><?= htmlspecialchars($pp['title']) ?></a></li>
            <?php endforeach; ?>
          </ul>
          <p>共 <?= count($privatePosts) ?> 件 · 矿石原料, 消化重写后移回公海</p>
          <?php else: ?>
          <p>密室空空 —— 公海只留你自己的声音。</p>
          <?php endif; ?>
        </div>
        <button type="button" class="viewport-toggle" id="viewportToggle" onclick="toggleHeroVault()">Classified / 深海密件 ▸</button>
        <?php endif; ?>
      </div>
      <?php endif; ?>

      <!-- PHOSPHOR 系统自检屏 (2026-11-03) — 隐藏场景里顶替深海观测窗。
           其他场景 display:none, 图库照旧。尺寸与 .viewport-frame 同族, 不撑高 hero 行。 -->
      <div class="lain-fetch" id="lainFetch">
        <div class="viewport-head">
          <span class="diamond-sm"></span>
          <span>System / 系统自检</span>
          <span class="viewport-count">0x7F3A</span>
        </div>
        <div class="lf-body">
          <div class="lf-logo" aria-hidden="true">
            <!-- 圆环 + 三节点 (Ubuntu 语言), 外圈虚线刻度当瞄准环 -->
            <svg viewBox="0 0 100 100" role="img">
              <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" stroke-width="1" opacity=".28" stroke-dasharray="3 5"/>
              <circle cx="50" cy="50" r="34" fill="none" stroke="currentColor" stroke-width="3.5" opacity=".85"/>
              <circle cx="50" cy="16" r="8.5" fill="currentColor"/>
              <circle cx="20.6" cy="67" r="8.5" fill="currentColor"/>
              <circle cx="79.4" cy="67" r="8.5" fill="currentColor"/>
            </svg>
          </div>
          <div class="lf-info">
          <dl class="lf-rows">
            <div><dt>user</dt><dd>cola@wired</dd></div>
            <div><dt>host</dt><dd>deep-sea-station</dd></div>
            <div><dt>os</dt><dd>phosphor 07 / 深海研究站</dd></div>
            <div><dt>kernel</dt><dd>0x7F3A-phosphor</dd></div>
            <div><dt>uptime</dt><dd><?= $lainUpDays ?>d</dd></div>
            <div><dt>posts</dt><dd><?= $postCount ?></dd></div>
            <div><dt>works</dt><dd><?= $projectCount ?></dd></div>
            <div><dt>gallery</dt><dd><?= count($allImages) ?> 帧</dd></div>
            <div><dt>last</dt><dd><?= htmlspecialchars($lainLatest) ?></dd></div>
            <div><dt>uplink</dt><dd><?= htmlspecialchars($lainHost) ?></dd></div>
            <div><dt>shell</dt><dd>/bin/cola</dd></div>
            <div><dt>time</dt><dd><b id="lainFetchClock">--:--:--</b></dd></div>
          </dl>
            <div class="lf-palette" aria-hidden="true">
              <i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="blog-hero-right">
      <!-- Personal Info Panel -->
      <div class="hero-panel section-reveal reveal-right" style="transition-delay:400ms">
      <div class="panel-hud-header">
        <span class="hud-label">SYS.PROFILE</span>
        <span class="hud-value">STATUS: <?= $isLoggedIn ? 'AUTHENTICATED' : 'ONLINE' ?></span>
      </div>
      <div class="panel-avatar-row">
        <div class="panel-avatar">
          <?php if (file_exists(__DIR__ . '/assets/images/my-avatar.jpg')): ?>
            <img src="<?= $BASE ?>/assets/images/my-avatar.jpg" alt="可乐" loading="lazy">
          <?php else: ?>
            <span class="avatar-placeholder">C</span>
          <?php endif; ?>
        </div>
        <div class="panel-name-group">
          <h3>Cola_CaO</h3>
          <span>// 可乐 · CS · CTF & SRC</span>
        </div>
      </div>
      <div class="hud-data-row">
        <span class="hud-data-label">ROLE</span>
        <span class="hud-data-val">CS Student · CTF Player</span>
      </div>
      <div class="hud-data-row">
        <span class="hud-data-label">FOCUS</span>
        <span class="hud-data-val">Web Security · SRC · Backend</span>
      </div>
      <!-- PHOSPHOR 备用技能 (2026-11-04): 数据源是 about-content.json 的 standbySkills,
           在「关于」页登录后的技能编辑器里拖动调整即可, 不参与正式技能与雷达图。 -->
      <?php $lainGhostSkills = $aboutJson['standbySkills'] ?? []; ?>

      <!-- Skill Bars (2026-08 数据源统一: 与雷达图同读 about-content.json, 不再写死 mock) -->
      <?php foreach (array_slice($radarSkills, 0, 4) as $barIdx => $barSk): $barLv = intval($barSk['level'] ?? 0); ?>
      <div class="hud-bar-wrap"<?= $barIdx > 0 ? ' style="margin-top:10px;"' : '' ?>>
        <div class="hud-bar-label"><span><?= htmlspecialchars($barSk['name']) ?></span><span><?= $barLv ?>%</span></div>
        <div class="hud-bar"><div class="hud-bar-fill" style="width:<?= $barLv ?>%;"></div></div>
      </div>
      <?php endforeach; ?>
      <div class="lain-ghost-skills" hidden data-skills="<?= htmlspecialchars(json_encode($lainGhostSkills, JSON_UNESCAPED_UNICODE)) ?>"></div>
      <!-- Social links row -->
      <!-- Skill Radar Chart (dynamic from about-content.json) -->
      <?php
      // Map JSON skills to radar: take first 6 skills, compute polygon
      $radarLabels = [];
      $radarValues = [];
      foreach (array_slice($radarSkills, 0, 6) as $sk) {
        $radarLabels[] = $sk['name'];
        $radarValues[] = intval($sk['level'] ?? 50);
      }
      // Pad to 6 if fewer
      while (count($radarValues) < 6) { $radarLabels[] = 'Skill'; $radarValues[] = 50; }
      // Compute polygon points for 6-axis radar (200x200, center 100,100, max radius 84)
      $points = [];
      $dots = [];
      for ($i = 0; $i < 6; $i++) {
        $angle = deg2rad(-90 + $i * 60); // start top, clockwise
        $r = ($radarValues[$i] / 100) * 84;
        $x = 100 + $r * cos($angle);
        $y = 100 + $r * sin($angle);
        $points[] = round($x, 1) . ',' . round($y, 1);
        $dots[] = ['x' => round($x, 1), 'y' => round($y, 1)];
      }
      // Label positions (at max radius + margin)
      $labelPositions = [];
      for ($i = 0; $i < 6; $i++) {
        $angle = deg2rad(-90 + $i * 60);
        $lx = 100 + 96 * cos($angle);
        $ly = 100 + 96 * sin($angle);
        $anchor = ($lx < 90) ? 'end' : (($lx > 110) ? 'start' : 'middle');
        $labelPositions[] = ['x' => round($lx, 1), 'y' => round($ly, 1) + 3, 'anchor' => $anchor];
      }
      ?>
      <div class="radar-card">
        <div class="radar-title"><span class="diamond-sm"></span> Skill Matrix / 技能雷达</div>
        <div class="radar-chart" id="radarChart">
          <!-- 2026-11-04: viewBox 留出 14 单位外扩, 否则左右轴标签 (C/C++ / Security) 会被裁掉 -->
          <svg viewBox="-24 -14 236 236" class="radar-svg" data-values="<?= implode(',', $radarValues) ?>">
            <circle cx="100" cy="100" r="30" fill="none" stroke="var(--border-glow)" stroke-width="0.5"/>
            <circle cx="100" cy="100" r="58" fill="none" stroke="var(--border-glow)" stroke-width="0.5"/>
            <circle cx="100" cy="100" r="84" fill="none" stroke="var(--border-glow)" stroke-width="0.5"/>
            <?php for ($i = 0; $i < 6; $i++): $a = deg2rad(-90 + $i * 60); ?>
            <line x1="<?= 100 + 84 * cos($a) ?>" y1="<?= 100 + 84 * sin($a) ?>" x2="100" y2="100" stroke="var(--border-glow)" stroke-width="0.5"/>
            <?php endfor; ?>
            <polygon points="<?= implode(' ', $points) ?>" fill="rgba(91,160,224,0.15)" stroke="var(--accent)" stroke-width="1.5" class="radar-shape"/>
            <?php foreach ($dots as $d): ?>
            <circle cx="<?= $d['x'] ?>" cy="<?= $d['y'] ?>" r="3" fill="var(--accent)"/>
            <?php endforeach; ?>
            <?php foreach ($labelPositions as $i => $lp): ?>
            <text x="<?= $lp['x'] ?>" y="<?= $lp['y'] ?>" text-anchor="<?= $lp['anchor'] ?>" fill="var(--text-muted)" font-size="8" font-family="var(--font-display)" data-axis="<?= $i ?>"><?= htmlspecialchars($radarLabels[$i]) ?></text>
            <?php endforeach; ?>
          </svg>
        </div>
      </div>

    </div>
  </section>

  <!-- Quick Stats — real metrics (口径见文件头部的预取块, 与列表页一致: 只算散篇) -->
  <section class="char-showcase">
    <div class="section-label">
      <span class="diamond-dec"></span>
      <span>System Metrics / 站点统计</span>
    </div>
    <div class="char-card-grid">
      <div class="char-card">
        <span class="char-card-icon">&#9998;</span>
        <div class="char-card-title">ARTICLES</div>
        <div class="char-card-value"><?= $postCount ?></div>
      </div>
      <div class="char-card">
        <span class="char-card-icon">&#9881;</span>
        <div class="char-card-title">PROJECTS</div>
        <div class="char-card-value"><?= $projectCount ?></div>
      </div>
      <div class="char-card">
        <span class="char-card-icon">&#9993;</span>
        <div class="char-card-title">SIGNALS</div>
        <div class="char-card-value"><?= $commentCount ?></div>
      </div>
    </div>
  </section>

  <!-- Content Grid -->
  <div class="content-grid">
    <div class="posts-column">
      <div class="posts-header">
        <span class="diamond-line"></span>
        <h2>LATEST TRANSMISSIONS</h2>
        <span class="diamond-line"></span>
      </div>

      <div class="posts-grid" id="postsGrid">
        <p style="color:var(--text-muted);text-align:center;padding:40px">Loading transmissions... / 加载信号中...</p>
      </div>

      <!-- Pagination -->
      <nav class="pagination" id="pagination" style="display:none"></nav>
    </div>

    <!-- Sidebar -->
    <aside class="sidebar">
      <?php
      // 深潜日志 — 海况(日期种子)/本周下潜/任务进度 (数值来自 data/ambience.json, 宪法 4.2 数据即文件)
      $ambience = json_decode(file_exists(__DIR__ . '/data/ambience.json') ? file_get_contents(__DIR__ . '/data/ambience.json') : '{}', true) ?: [];
      $seas = $ambience['seas'] ?? [];
      $sea = $seas ? $seas[crc32(date('Ymd')) % count($seas)] : ['name' => '平静', 'adv' => ''];
      $weekStart = strtotime('monday this week');
      // 按 frontmatter 的 date 算，不要用 filemtime——否则改一次文章就会把它挪到本周
      $weekDives = 0;
      foreach (getPublishedPosts(__DIR__ . '/posts/') as $p) {
        $pts = strtotime($p['date']);
        if ($pts !== false && $pts >= $weekStart) $weekDives++;
      }
      $weekText = ($ambience['weekly'] ?? [])[$weekDives === 0 ? 0 : ($weekDives <= 2 ? 1 : 2)]['text'] ?? '';
      $mission = $ambience['mission'] ?? ['label' => '任务', 'done' => 0, 'total' => 1, 'unit' => ''];
      $pct = $mission['total'] > 0 ? round($mission['done'] / $mission['total'] * 100) : 0;
      $days = floor((time() - strtotime($ambience['since'] ?? '2026-08-06')) / 86400) + 1;
      ?>
      <div class="sidebar-widget" id="diveLogWidget">
        <h3 class="widget-title"><span class="diamond-sm"></span> Dive Log / 深潜日志</h3>
        <div class="hud-data-row">
          <span class="hud-data-label">今日海况</span>
          <span class="hud-data-val"><?= htmlspecialchars($sea['name']) ?></span>
        </div>
        <p style="font-size:0.78rem;color:var(--text-secondary);line-height:1.8;margin-bottom:12px"><?= htmlspecialchars($sea['adv']) ?></p>
        <div class="hud-data-row">
          <span class="hud-data-label">本周下潜</span>
          <span class="hud-data-val">× <?= $weekDives ?></span>
        </div>
        <p style="font-size:0.78rem;color:var(--text-secondary);line-height:1.8;margin-bottom:14px"><?= htmlspecialchars($weekText) ?></p>
        <div class="hud-bar-wrap">
          <div class="hud-bar-label"><span><?= htmlspecialchars($mission['label']) ?> · 第 <?= $days ?> 天</span><span><?= $pct ?>%</span></div>
          <div class="hud-bar"><div class="hud-bar-fill" style="width:<?= $pct ?>%"></div></div>
        </div>
      </div>

      <div class="sidebar-widget">
        <h3 class="widget-title"><span class="diamond-sm"></span> About / 关于我</h3>
        <div class="about-avatar-wrap">
          <div class="about-avatar">
            <?php if (file_exists(__DIR__ . '/assets/images/my-avatar.jpg')): ?>
              <img src="<?= $BASE ?>/assets/images/my-avatar.jpg" alt="可乐" loading="lazy">
            <?php else: ?>
              <span class="avatar-placeholder-sm">C</span>
            <?php endif; ?>
          </div>
          <div class="about-name-stack">
            <strong>Cola_CaO</strong>
            <span>// 可乐</span>
          </div>
        </div>
        <p class="about-bio">2026级 CS。方向：网络空间安全 Web + Crypto。稀饭二次元，工作栈以 Python + PHP 为主。</p>
        <div class="about-hud-mini">
          <div><strong>CTF</strong> TRAINING</div>
          <div><strong>SRC</strong> HUNTING</div>
          <div><strong>SHARK</strong> MODE</div>
        </div>
      </div>

      <!-- 2026-10-15 备案整改: Latest Signals (最近评论) 侧栏下线 (恢复见 git 历史) -->

      <!-- Dive Calendar — 当月发文热力图 (2026-08 用户拍板; glob 直读 posts/*.md, 宪法 4.4 零缓存) -->
      <?php
      $calYear = (int)date('Y'); $calMonth = (int)date('n');
      $postDays = [];
      // 按 frontmatter 的 date 落格（不是 filemtime：改文章不该移动历史记录），草稿自动排除
      foreach (getPublishedPosts(__DIR__ . '/posts/') as $p) {
        $ts = strtotime($p['date']);
        if ($ts === false) continue;
        if ((int)date('Y', $ts) !== $calYear || (int)date('n', $ts) !== $calMonth) continue;
        $pd = (int)date('j', $ts);
        $postDays[$pd] = ($postDays[$pd] ?? 0) + 1;
      }
      $daysInMonth = (int)date('t', mktime(0, 0, 0, $calMonth, 1, $calYear));
      $firstDow = (int)date('w', mktime(0, 0, 0, $calMonth, 1, $calYear));
      $calGrid = array_fill(0, $firstDow, null);
      for ($d = 1; $d <= $daysInMonth; $d++) $calGrid[] = $d;
      $calToday = (int)date('j');
      ?>
      <div class="sidebar-widget">
        <h3 class="widget-title"><span class="diamond-sm"></span> Dive Calendar / 深潜日历</h3>
        <div class="dive-cal-head">
          <span><?= sprintf('%04d-%02d', $calYear, $calMonth) ?></span>
          <span><?= count($postDays) ?> DAYS DIVED / <?= count($postDays) ?> 天下潜</span>
        </div>
        <div class="dive-cal-grid">
          <?php foreach (['日', '一', '二', '三', '四', '五', '六'] as $wd): ?>
          <span class="dive-cal-dow"><?= $wd ?></span>
          <?php endforeach; ?>
          <?php foreach ($calGrid as $cd): ?>
            <?php if ($cd === null): ?>
            <span class="dive-cal-cell"></span>
            <?php else: $dCnt = $postDays[$cd] ?? 0; $dToday = ($cd === $calToday); ?>
            <span class="dive-cal-cell<?= $dCnt ? ' posted lv' . min(3, $dCnt) : '' ?><?= $dToday ? ' today' : '' ?>"<?= $dCnt ? ' title="' . sprintf('%04d-%02d-%02d', $calYear, $calMonth, $cd) . ' · ' . $dCnt . ' 篇 / posts"' : '' ?>><?= $cd ?></span>
            <?php endif; ?>
          <?php endforeach; ?>
        </div>
      </div>

      <div class="sidebar-widget">
        <h3 class="widget-title"><span class="diamond-sm"></span> Tags / 标签云</h3>
        <div class="tag-cloud" id="tagCloud">
          <span style="font-size:0.7rem;color:var(--text-muted)">Loading tags... / 加载标签中...</span>
        </div>
      </div>

      <!-- Mini Gallery Preview (PHOSPHOR 下让位给「最近作品」, 入口并入下一块) -->
      <div class="sidebar-widget lain-hide">
        <h3 class="widget-title"><span class="diamond-sm"></span> Gallery / 图库</h3>
        <?php $preview = array_slice($slides, 0, 4); ?>
        <?php if (count($allImages) > 0): ?>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px">
          <?php foreach (array_slice($allImages, 0, 4) as $img): ?>
          <div class="gallery-thumb" style="aspect-ratio:1;border-radius:var(--radius-sm);overflow:hidden;border:1px solid var(--border-glow);transition:var(--transition-smooth);cursor:pointer">
            <img src="<?= $BASE . '/' . htmlspecialchars($img) ?>" alt="" style="width:100%;height:100%;object-fit:cover;transition:transform 0.3s" loading="lazy">
          </div>
          <?php endforeach; ?>
        </div>
        <a href="<?= $BASE ?>/gallery.php" style="display:block;text-align:center;font-family:var(--font-display);font-size:0.72rem;color:var(--accent);text-decoration:none;letter-spacing:0.06em;padding:6px;border:1px solid var(--border-glow);border-radius:var(--radius-pill);transition:var(--transition-smooth)">
          View all <?= count($allImages) ?> images / 查看全部
        </a>
        <?php else: ?>
        <p style="font-size:0.72rem;color:var(--text-muted);text-align:center;padding:20px 0">Drop images into assets/images/gallery/</p>
        <?php endif; ?>
      </div>

      <!-- PHOSPHOR 最近作品 (2026-11-03) — 隐藏场景不展示图库缩略图,
           改为最近三件作品, 底部保留通往图库的入口 -->
      <div class="sidebar-widget lain-works">
        <h3 class="widget-title"><span class="diamond-sm"></span> Recent Work / 最近作品</h3>
        <ul class="lw-list">
          <?php foreach ($lainWorks as $w): $wExt = !empty($w['url']); ?>
          <li>
            <a href="<?= htmlspecialchars($wExt ? $w['url'] : $BASE . '/projects/') ?>"<?= $wExt ? ' target="_blank" rel="noopener"' : '' ?>>
              <span class="lw-title"><?= htmlspecialchars($w['title'] ?? '') ?></span>
              <span class="lw-date"><?= htmlspecialchars($w['date'] ?? '') ?></span>
            </a>
          </li>
          <?php endforeach; ?>
        </ul>
        <a class="lw-port" href="<?= $BASE ?>/gallery.php">GALLERY ▸ <?= count($allImages) ?> 帧</a>
      </div>

      <!-- Site running time -->
      <div class="sidebar-widget">
        <h3 class="widget-title"><span class="diamond-sm"></span> Uptime / 运行时间</h3>
        <p id="siteUptime" style="font-family:var(--font-display);font-size:0.85rem;color:var(--accent);letter-spacing:0.03em;text-align:center">--</p>
      </div>

      <!-- Hitokoto 一言 -->
      <div class="sidebar-widget" id="hitokotoWidget">
        <h3 class="widget-title"><span class="diamond-sm"></span> Hitokoto / 一言</h3>
        <p id="hitokotoText" style="font-size:0.82rem;color:var(--text-secondary);line-height:1.8;margin-bottom:6px;font-style:italic;min-height:2.5em">Loading...</p>
        <p id="hitokotoFrom" style="font-size:0.68rem;color:var(--text-haze);text-align:right"></p>
      </div>

      <!-- Friend Links -->
      <?php if (count($friendsData) > 0): ?>
      <div class="sidebar-widget">
        <h3 class="widget-title"><span class="diamond-sm"></span> Links / 友链</h3>
        <div class="friend-links">
          <?php foreach ($friendsData as $friend): ?>
          <a href="<?= htmlspecialchars($friend['url'], ENT_QUOTES, 'UTF-8') ?>" target="_blank" rel="noopener noreferrer"><?= htmlspecialchars($friend['name'], ENT_QUOTES, 'UTF-8') ?></a>
          <?php endforeach; ?>
        </div>
      </div>
      <?php endif; ?>

    </aside>
  </div>
</div>

<?php require __DIR__ . '/includes/footer.php'; ?>
</div><!-- /.legacy-home -->

<!-- ============================================================
     Scripts
     ============================================================ -->
<script>
// Navbar visibility via IntersectionObserver (§5.D: no scroll listeners)
(function() {
  var navbar = document.getElementById('navbar');
  // 2026-09-10 修: 哨兵从细分割线 #blog-start 换成整屏 hero #top。
  // 旧逻辑在矮视口 (如 VS Code Simple Browser) 下分割线开局就在屏幕外 → 判定「已滚过」→ 导航开局即现身。
  // hero 顶格 100vh, 任何视口高度下 scrollY=0 都相交 → 导航必藏, 滚过 hero 才现身。
  var hero = document.getElementById('top');
  if (!navbar || !hero) return;

  var observer = new IntersectionObserver(function(entries) {
    navbar.classList.toggle('visible', !entries[0].isIntersecting);
  }, { threshold: 0, rootMargin: '-60px 0px 0px 0px' });

  observer.observe(hero);
})();

// Smooth scroll for nav links
document.querySelectorAll('a[href^="#"]').forEach(function(link) {
  link.addEventListener('click', function(e) {
    var target = document.querySelector(this.getAttribute('href'));
    if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth' }); }
  });
});

// Section reveal observer —— 2026-09-28 已移到 includes/footer.php。
// 原因: 此前只有本页有这段, 而 timeline.php / treehole.php 也用 .section-reveal,
// 导致那两页内容永远 opacity:0 (DOM 里有、看不见)。footer 被所有页面引用, 放那里才对。

// Site uptime counter
(function() {
  var el = document.getElementById('siteUptime');
  if (!el) return;
  var start = new Date('2026-08-06');
  function tick() {
    var now = new Date();
    var diff = now - start;
    var days = Math.floor(diff / 86400000);
    var hours = Math.floor((diff % 86400000) / 3600000);
    var mins = Math.floor((diff % 3600000) / 60000);
    el.textContent = days + 'd ' + hours + 'h ' + mins + 'm';
  }
  tick();
  setInterval(tick, 60000);
})();

// 只有切回旧版才需要一言、文章接口和深海特效。
function initLegacyQuote() {
  var textEl = document.getElementById('hitokotoText');
  var fromEl = document.getElementById('hitokotoFrom');
  if (!textEl) return;
  var verses = [], idx = -1;
  var FALLBACK = [
    { text: '雨点敲窗之前，先敲了敲我的终端。', from: '深海研究站日志' }
  ];

  function show(v) {
    textEl.textContent = v.text;
    fromEl.textContent = '—— ' + (v.from || '佚名');
  }

  function pick(cycle) {
    if (!verses.length) { show(FALLBACK[0]); return; }
    idx = cycle
      ? (idx + 1 + Math.floor(Math.random() * (verses.length - 1))) % verses.length
      : Math.floor(Math.random() * verses.length);
    show(verses[idx]);
  }

  fetch('<?= $BASE ?>/data/ambience.json')
    .then(function(r) { return r.json(); })
    .then(function(d) { verses = d.verses || []; pick(false); })
    .catch(function() { pick(false); });

  textEl.style.cursor = 'pointer';
  textEl.title = '点击换一句 / Click to refresh';
  textEl.addEventListener('click', function() { pick(true); });
}

// 隐藏的观测窗不预热相片，也不在后台轮播。原地切换时只初始化一次旧版。
(function () {
  var root = document.documentElement, initialized = false;
  var frame = document.getElementById('viewportSlides');
  var slides = frame ? frame.querySelectorAll('.viewport-slide') : [];
  var reduced = matchMedia('(prefers-reduced-motion: reduce)');
  var cur = 0, timer = null, warm = null, hover = false;
  function initLegacy() {
    initialized = true;
    initLegacyQuote();
    <?php
    $legacyScripts = array_map(static fn($name) => $name . '?v=' . filemtime(__DIR__ . '/js/' . $name),
        ['particle-ocean.js','rain-layer.js','typewriter.js','sparkles.js','post-loader.js']);
    ?>
    <?= json_encode($legacyScripts) ?>.forEach(function (file) {
      var script = document.createElement('script');
      script.src = window.BLOG_BASE + '/js/' + file;
      script.async = false;
      document.head.appendChild(script);
    });
  }

  function load(i, cb) {                   // 下载第 i 帧 (已有 src 直接回调)
    var img = slides[i];
    if (!img.hasAttribute('data-src')) { if (cb) cb(); return; }
    var url = img.getAttribute('data-src');
    var pre = new Image();
    var done = function () {               // 坏图也放行, 别把轮转卡死
      img.src = url; img.removeAttribute('data-src'); if (cb) cb();
    };
    pre.onload = done; pre.onerror = done;
    pre.src = url;
  }

  function swap(n) {
    if (!timer) return;
    slides[cur].classList.remove('active');
    slides[n].classList.add('active');
    cur = n;
    load((cur + 1) % slides.length);       // 提前下载下一张
  }

  function advance() {
    var n = (cur + 1) % slides.length;
    load(n, function () { swap(n); });     // 下好即切, 不必等下一拍
  }

  function sync() {
    var legacy = root.dataset.scene !== 'graphite';
    if (legacy && !initialized) initLegacy();
    if (!legacy || slides.length < 2 || hover || document.hidden || reduced.matches) {
      clearTimeout(warm);
      clearInterval(timer);
      timer = null;
    } else if (!timer) {
      warm = setTimeout(function () { load((cur + 1) % slides.length); }, 3000);
      timer = setInterval(advance, 8000);
    }
  }
  if (frame) {
    frame.addEventListener('mouseenter', function () { hover = true; sync(); });
    frame.addEventListener('mouseleave', function () { hover = false; sync(); });
  }
  new MutationObserver(sync).observe(root, {attributes:true, attributeFilter:['data-scene']});
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  sync();
})();

// 站长: 观测窗 ⇄ 深海密件 切换 (访客没有这枚按钮, DOM 里也没有密件)
function toggleHeroVault() {
  var v = document.getElementById('viewportVault');
  var s = document.getElementById('viewportSlides');
  var t = document.getElementById('viewportTitle');
  var b = document.getElementById('viewportToggle');
  if (!v || !s) return;
  var showVault = v.hasAttribute('hidden');
  if (showVault) { v.removeAttribute('hidden'); } else { v.setAttribute('hidden', ''); }
  s.style.display = showVault ? 'none' : '';
  if (t) t.textContent = showVault ? 'Classified / 深海密件' : 'Deep Sea Gallery / 深海图库';
  if (b) b.textContent = showVault ? '◂ 回到观测窗' : 'Classified / 深海密件 ▸';
}
</script>
<?php require __DIR__ . '/includes/graphite-home.php'; ?>
</body>
</html>
