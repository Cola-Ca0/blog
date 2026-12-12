<?php // 在公共 head.php 后加载。阅读数据仅留在此浏览器。 ?>
<link rel="stylesheet" href="<?= $cssV('reading.css') ?>">
<script defer src="<?= $BASE ?>/js/reading.js?v=<?= filemtime(__DIR__ . '/../js/reading.js') ?>"></script>
