<?php
/**
 * Lightweight Markdown + Front Matter Parser
 * Zero dependencies, pure PHP regex-based conversion.
 */

/**
 * Parse front matter + raw body only — NO Markdown rendering.
 * Use for list/search/tags where body_html is discarded.
 * Returns null if file missing or front matter invalid.
 */
function parsePostMeta(string $filePath): ?array {
    if (!file_exists($filePath)) return null;

    $content = file_get_contents($filePath);
    if ($content === false) return null;

    $post = [
        'title'    => '',
        'date'     => '',
        'category' => '',
        'tags'     => [],
        'summary'  => '',
        'draft'    => false,
        'updated'  => null,
        'cover'    => null,
        'collection' => '',
        'slug'     => '',
        'body'     => '',
    ];

    // Parse front matter (shared logic — see _parseFrontMatter)
    if (str_starts_with(ltrim($content), '---')) {
        $content = ltrim($content);
        $content = substr($content, 3);
        $endPos = strpos($content, "\n---");
        if ($endPos === false) $endPos = strpos($content, "\r\n---");
        if ($endPos !== false) {
            $fmRaw = substr($content, 0, $endPos);
            $content = ltrim(substr($content, $endPos));
            if (str_starts_with($content, '---')) {
                $content = ltrim(substr($content, 3));
            }
            _parseFrontMatter($fmRaw, $post);
        }
    }

    $post['body'] = trim($content);
    $post['slug'] = pathinfo($filePath, PATHINFO_FILENAME);

    if (empty($post['title']) || empty($post['date'])) return null;

    return $post;
}

/**
 * Parse a .md post file into its metadata + body HTML.
 * Use for detail page, editor, RSS — anywhere body_html is needed.
 * Returns null if file missing or front matter invalid.
 */
function parsePost(string $filePath): ?array {
    $post = parsePostMeta($filePath);
    if ($post === null) return null;

    $post['body_html'] = renderMarkdown($post['body']);
    return $post;
}

/**
 * Internal: parse YAML-style front matter lines into $post array.
 */
function _parseFrontMatter(string $fmRaw, array &$post): void {
    $tagsListMode = false; // 2026-09-18: tags 空值进入 YAML 列表模式，兼容 Obsidian 手写的 "- item" 续行
    foreach (explode("\n", $fmRaw) as $line) {
        $line = trim($line);
        if ($line === '') continue;

        if ($tagsListMode && str_starts_with($line, '- ')) {
            $item = trim(trim(substr($line, 2)), '"\'');
            if ($item !== '') $post['tags'][] = $item;
            continue;
        }
        $tagsListMode = false;

        $colon = strpos($line, ':');
        if ($colon === false) continue;

        $key = trim(substr($line, 0, $colon));
        $val = trim(substr($line, $colon + 1));

        switch ($key) {
            case 'title':
                $post['title'] = trim($val, '"\'');
                break;
            case 'date':
                $post['date'] = trim($val, '"\'');
                break;
            case 'updated':
                $post['updated'] = trim($val, '"\'');
                break;
            case 'category':
                $post['category'] = trim($val, '"\'');
                break;
            case 'collection': // 合集 id：填了就归入某个合集，不进首页默认列表
                $post['collection'] = trim($val, '"\'');
                break;
            case 'summary':
                $post['summary'] = trim($val, '"\'');
                break;
            case 'cover':
                $post['cover'] = trim($val, '"\'');
                if ($post['cover'] === '') $post['cover'] = null;
                break;
            case 'draft':
                $post['draft'] = ($val === 'true' || $val === '1');
                break;
            case 'tags':
                if (str_starts_with($val, '[') && str_ends_with($val, ']')) {
                    $decoded = json_decode($val, true);
                    $post['tags'] = is_array($decoded) ? $decoded : [];
                } elseif ($val !== '') {
                    $post['tags'] = array_map('trim', explode(',', $val));
                } else {
                    $post['tags'] = [];
                    $tagsListMode = true;
                }
                break;
        }
    }
}

/**
 * Convert Markdown text to HTML with proper escaping.
 * Order matters: code blocks first (protect), then block elements, then inline.
 */
/**
 * blog/assets/ 下所有文件的 basename → 相对路径索引（每次请求构建一次）。
 *
 * 只用来「按文件名查表」，绝不把用户输入拼进路径 —— 天然免疫路径遍历（宪法 3.2）。
 */
function assetBasenameIndex(): array {
    static $index = null;
    if ($index !== null) return $index;
    $index = [];
    $root = realpath(__DIR__ . '/../assets');
    if ($root !== false && is_dir($root)) {
        $it = new RecursiveIteratorIterator(
            new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS)
        );
        foreach ($it as $f) {
            if (!$f->isFile()) continue;
            $rel = str_replace('\\', '/', substr($f->getPathname(), strlen($root) + 1));
            $index[$f->getFilename()] ??= $rel;
        }
    }
    return $index;
}

/**
 * 语法高亮的语言规格（2026-10-31）。
 * 返回 null = 不认识的语种，原样输出（text / http / html 都走这条）。
 */
function hlSpec(string $lang): ?array {
    static $S = null;
    if ($S === null) {
        $c = [ // C 系：C / C++ / JS / PHP / Java / Solidity 共用一个够用的关键字表
            'line'   => ['//'],
            'block'  => [['/*', '*/']],
            'quotes' => ['"', "'"],
            'kw'     => explode(' ', 'if else for while return break continue function class new let const var void int char long short float double unsigned signed struct typedef static switch case default do goto enum union extern sizeof try catch finally throw this typeof in of null true false bool string bytes import from export async await public private protected abstract final interface extends implements package include require use namespace echo print die exit contract mapping address pragma constructor modifier emit revert require'),
        ];
        $php = $c; $php['line'] = ['//', '#'];
        $py = [
            'line'   => ['#'],
            'block'  => [['"""', '"""'], ["'''", "'''"]],
            'quotes' => ['"', "'"],
            'kw'     => explode(' ', 'def return if elif else for while in not and or is None True False import from as class pass break continue with try except finally raise lambda yield global nonlocal assert del print self async await'),
        ];
        $sh = [
            'line'   => ['#'],
            'block'  => [],
            'quotes' => ['"', "'"],
            'kw'     => explode(' ', 'if then else elif fi for while do done case esac function return in export local readonly echo cd exit set unset source alias sudo cat ls grep sed awk chmod chown mkdir rm cp mv find curl wget ssh python python3 pip git'),
        ];
        $asm = [
            'line'   => [';'],
            'block'  => [],
            'quotes' => ['"', "'"],
            'kw'     => explode(' ', 'mov push pop call ret jmp je jne jz jnz cmp test add sub xor and or not lea leave int syscall nop inc dec shl shr imul idiv rsp rbp rax rbx rcx rdx rsi rdi'),
        ];
        $json = ['line' => [], 'block' => [], 'quotes' => ['"'], 'kw' => ['true', 'false', 'null']];
        $S = [
            'python' => $py, 'py' => $py, 'python3' => $py,
            'bash' => $sh, 'sh' => $sh, 'shell' => $sh, 'console' => $sh, 'zsh' => $sh, 'powershell' => $sh,
            'asm' => $asm, 'nasm' => $asm, 'assembly' => $asm,
            'json' => $json,
            'php' => $php, 'c' => $c, 'cpp' => $c, 'c++' => $c, 'js' => $c, 'javascript' => $c,
            'ts' => $c, 'typescript' => $c, 'java' => $c, 'solidity' => $c, 'sol' => $c,
        ];
    }
    $key = strtolower(trim($lang));
    return $S[$key] ?? null;
}

/**
 * 逐字节扫描 + 着色（2026-10-31）。**输入必须是未转义的源码**，输出是安全 HTML：
 * 每段文本都经 htmlspecialchars，输出里只有本函数自己生成的 <span>。
 */
function highlightCode(string $src, string $lang): string {
    $spec = hlSpec($lang);
    $esc = fn(string $s): string => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
    if ($spec === null) return $esc($src);

    $kw = array_flip($spec['kw']);
    $out = ''; $buf = '';
    $n = strlen($src); $i = 0;
    $flush = function () use (&$buf, &$out, $esc) {
        if ($buf !== '') { $out .= $esc($buf); $buf = ''; }
    };
    $span = function (string $cls, string $t) use (&$out, $esc) {
        $out .= '<span class="' . $cls . '">' . $esc($t) . '</span>';
    };

    while ($i < $n) {
        $ch = $src[$i];
        $hit = false;

        foreach ($spec['block'] as [$open, $close]) {
            $ol = strlen($open);
            if (substr_compare($src, $open, $i, $ol) === 0) {
                $end = strpos($src, $close, $i + $ol);
                $end = $end === false ? $n : $end + strlen($close);
                $flush(); $span('hl-com', substr($src, $i, $end - $i)); $i = $end; $hit = true; break;
            }
        }
        if ($hit) continue;

        foreach ($spec['line'] as $m) {
            if (substr_compare($src, $m, $i, strlen($m)) === 0) {
                $end = strpos($src, "\n", $i);
                $end = $end === false ? $n : $end;
                $flush(); $span('hl-com', substr($src, $i, $end - $i)); $i = $end; $hit = true; break;
            }
        }
        if ($hit) continue;

        if (in_array($ch, $spec['quotes'], true)) {
            $j = $i + 1;
            while ($j < $n) {
                if ($src[$j] === '\\') { $j += 2; continue; }
                if ($src[$j] === $ch) { $j++; break; }
                if ($src[$j] === "\n") break;          // 单行字符串不跨行（跨行的三引号走 block）
                $j++;
            }
            $j = min($j, $n);
            $flush(); $span('hl-str', substr($src, $i, $j - $i)); $i = $j; continue;
        }

        if ($ch >= '0' && $ch <= '9') {
            $j = $i;
            while ($j < $n && strpos('0123456789abcdefABCDEFxXoObB._', $src[$j]) !== false) $j++;
            $flush(); $span('hl-num', substr($src, $i, $j - $i)); $i = $j; continue;
        }

        if ($ch === '$' && $i + 1 < $n && (ctype_alpha($src[$i + 1]) || $src[$i + 1] === '_')) {
            $j = $i + 1;
            while ($j < $n && (ctype_alnum($src[$j]) || $src[$j] === '_')) $j++;
            $flush(); $span('hl-var', substr($src, $i, $j - $i)); $i = $j; continue;
        }

        if (ctype_alpha($ch) || $ch === '_') {
            $j = $i;
            while ($j < $n && (ctype_alnum($src[$j]) || $src[$j] === '_')) $j++;
            $word = substr($src, $i, $j - $i);
            if (isset($kw[$word])) { $flush(); $span('hl-kw', $word); $i = $j; continue; }
            $k = $j;
            while ($k < $n && ($src[$k] === ' ' || $src[$k] === "\t")) $k++;
            if ($k < $n && $src[$k] === '(') { $flush(); $span('hl-fn', $word); $i = $j; continue; }
            $buf .= $word; $i = $j; continue;
        }

        $buf .= $ch; $i++;
    }
    $flush();
    return $out;
}

function renderMarkdown(string $text): string {
    $text = str_replace("\r\n", "\n", $text);

    // ===== 2026-09-28 XSS 修复 (根因) =====
    // 此前只有第 1~8 步的「行内元素」调用了 $esc(); 段落(第10步)/无序列表(第9步)/
    // 表格单元格(第9b步)/有序列表(第9c步)把捕获到的文本原样输出 ——
    // 任何写进正文的 <script> / <img onerror> / <svg onload> 都会原样落到访客浏览器。
    // 判据: renderMarkdown('<script>alert(1)</script>') 曾返回 <p><script>alert(1)</script></p>。
    // 安全类文章粘 XSS payload 极易命中, 且 .htaccess 的 CSP 未锁 script-src, 无第二道拦截。
    //
    // 修法: 入口整体转义一次。下游所有 $esc() 随之变成恒等(避免二次转义),
    // 而段落/列表/表格分支无需改动即自动安全。
    // ⚠️ 副作用已处理: 转义会把块引用标记 '>' 变成 '&gt;', 第 4 步的正则已同步改为匹配 &gt;。
    $text = htmlspecialchars($text, ENT_QUOTES, 'UTF-8');

    $placeholders = [];

    // Helper: 恒等 —— 入口已整体转义。保留函数形态以最小化改动面(下游调用点无需逐个改)。
    $esc = fn(string $s): string => $s;

    // Helper: sanitize URL — block javascript:/data:/vbscript: schemes
    // (入口已转义, 这里只做协议白名单, 不再二次转义)
    // 2026-12-03 审计: 浏览器解析 scheme 时会忽略控制字符/空白（java\tscript: 仍会执行），
    // 所以判定前先剥掉所有控制字符与空白，再做协议黑名单。
    $safeUrl = function(string $url): string {
        $url = trim($url);
        $probe = strtolower(preg_replace('/[\x00-\x20\x7f]+/', '', $url));
        if (str_starts_with($probe, 'javascript:')
            || str_starts_with($probe, 'data:')
            || str_starts_with($probe, 'vbscript:')) return '';
        return $url;
    };

    // 1. Fenced code blocks (protect from later processing)
    // 2026-11-29: 语言后允许尾随空格/制表符 —— Obsidian 里手滑打个空格很常见(本笔记 L440 就是
    // '```python ')，旧正则要求紧跟 \n，该行不算开启围栏，导致此后全文围栏两两错位：
    // 正文被吞进 <pre>、代码块漏成正文，后半篇 markdown 原样输出。
    $text = preg_replace_callback(
        '/```(\w*)[ \t]*\n(.*?)```/s',
        function ($m) use (&$placeholders, $esc) {
            $lang = $m[1] ? ' class="language-' . $esc($m[1]) . '"' : '';
            $langName = $m[1] !== '' ? $m[1] : 'text';  // 代码块角标用：无标注时回退 text
            // 2026-10-31 语法着色：入口已整体转义，这里先解回转义前源码交给词法扫描器，
            // 由 highlightCode 逐段重新转义（它有自己的 $esc），安全性质不变。
            $code = highlightCode(htmlspecialchars_decode($m[2], ENT_QUOTES), $langName);
            $key = '%%CODE' . count($placeholders) . '%%';
            $placeholders[$key] = '<pre data-lang="' . $langName . '"><code' . $lang . '>' . $code . '</code></pre>';
            return $key;
        },
        $text
    );

    // 1b. 白名单放行「自己写的」少量 HTML —— 2026-10-02 署名修复
    //     2026-09-28 的入口整体转义把正文里故意写的 HTML 也吃掉了:
    //     署名 <blockquote style="text-align:right">…</blockquote>(16 篇) 与表格单元格里的 <br>(6 处)
    //     都渲染成了可见的实体文本。这里只还原这几串**字面量** ——
    //     可执行/带任意属性的标签(script/onerror/<br onload=…>)依旧还原不了, 安全性质不变。
    //     ⚠️ 必须在第 1 步之后: 代码块已占位, 块里的 &lt;br&gt; 保持字面量。
    //     已知残留: 行内码 `&lt;br&gt;` 会被放行(第 8 步晚于此), 暂未遇到。
    $text = preg_replace(
        [
            '/&lt;br\s*\/?&gt;/',
            '/&lt;blockquote style=&quot;text-align:right&quot;&gt;/',
            '/&lt;\/blockquote&gt;/',
        ],
        ['<br>', '<blockquote style="text-align:right">', '</blockquote>'],
        $text
    );

    // 2. Headings — single pass
    $text = preg_replace_callback('/^(#{1,6})\s+(.+)$/m', fn($m) => '<h' . strlen($m[1]) . '>' . $esc($m[2]) . '</h' . strlen($m[1]) . '>', $text);

    // 3. Horizontal rule (only standalone ---, not in front matter)
    $text = preg_replace('/^---$/m', '<hr>', $text);

    // 4. Blockquote — ⚠️ 入口已整体转义, '>' 已变成 '&gt;', 故匹配 &gt;
    $text = preg_replace_callback('/^&gt;\s*(.+)$/m', fn($m) => '<blockquote>' . $m[1] . '</blockquote>', $text);

    // 5. Images (before links — same bracket syntax)
    // 2026-10-16: 站内图片路径规范化 —— 文章模板示例写 '/blog/assets/...'(本地 $BASE 恰为 '/blog'),
    // 线上域名根部署 $BASE='' 时原样输出会 404。统一归一: '/blog/assets/'、'/assets/'、
    // 'assets/'、'./assets/' 一律重写为 $BASE + '/assets/...', 本地线上两端都可写。
    $text = preg_replace_callback('/!\[([^\]]*)\]\(([^)]+)\)/', function($m) use ($esc, $safeUrl) {
        $u = $safeUrl($m[2]);
        $base = $GLOBALS['BASE'] ?? '';
        if (str_starts_with($u, '/blog/assets/')) {
            $u = $base . substr($u, 5);            // '/blog/assets/x' → $BASE + '/assets/x'
        } elseif (preg_match('~^\.?/?assets/~', $u)) {
            $u = $base . '/' . ltrim($u, './');    // 'assets/x' → $BASE + '/assets/x'
        }
        return '<img src="' . $u . '" alt="' . $esc($m[1]) . '" loading="lazy">';
    }, $text);

    // 5b. Obsidian wikilink 图片：![[name.png]] / ![[name.png|300]]
    // 2026-10-28 用户拍板：直接在 Obsidian 里写双链，不用手工转标准 markdown。
    // 只按文件名到 blog/assets/ 查表；查不到就保留原文（不静默吞掉，方便发现漏图）。
    $text = preg_replace_callback('/!\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/', function($m) use ($esc) {
        $name = basename(str_replace('\\', '/', trim($m[1]))); // 只取文件名，杜绝 ../
        $index = assetBasenameIndex();
        if (!isset($index[$name])) return $m[0];
        $base = $GLOBALS['BASE'] ?? '';
        $w = trim($m[2] ?? '');
        $attr = preg_match('/^\d{1,4}$/', $w) ? ' width="' . $w . '"' : '';
        return '<img src="' . $base . '/assets/' . $index[$name] . '" alt="'
            . $esc(pathinfo($name, PATHINFO_FILENAME)) . '"' . $attr . ' loading="lazy">';
    }, $text);

    // 6. Links
    // 2026-10-20: 站内文章链接归一 (同第 5 步图片) —— 作者从本地地址栏复制 '/blog/post/x',
    // 线上域名根部署 $BASE='' 时原样输出 404。归一后 '/blog/post/'、'/post/'、'post/' 三写法两端通用。
    $text = preg_replace_callback('/\[([^\]]*)\]\(([^)]+)\)/', function($m) use ($esc, $safeUrl) {
        $u = $safeUrl($m[2]);
        $base = $GLOBALS['BASE'] ?? '';
        if (str_starts_with($u, '/blog/post/')) {
            $u = $base . substr($u, 5);            // '/blog/post/x' → $BASE + '/post/x'
        } elseif (preg_match('~^\.?/?post/~', $u)) {
            $u = $base . '/' . ltrim($u, './');    // 'post/x' → $BASE + '/post/x'
        }
        return '<a href="' . $u . '">' . $esc($m[1]) . '</a>';
    }, $text);

    // 7. Bold + Italic + Strikethrough
    $text = preg_replace_callback('/\*\*(.+?)\*\*/', fn($m) => '<strong>' . $esc($m[1]) . '</strong>', $text);
    $text = preg_replace_callback('/\*(.+?)\*/',     fn($m) => '<em>' . $esc($m[1]) . '</em>', $text);
    $text = preg_replace_callback('/~~(.+?)~~/',      fn($m) => '<del>' . $esc($m[1]) . '</del>', $text);

    // 8. Inline code (after bold/italic so ** inside code isn't affected)
    $text = preg_replace_callback('/`([^`]+)`/', fn($m) => '<code>' . $esc($m[1]) . '</code>', $text);

    // 9. Unordered lists — group consecutive <li> into <ul>
    //    ⚠️ 必须允许 ≤3 空格的缩进（CommonMark / Obsidian 行为），
    //    否则笔记里缩进过的 "- xxx"（嵌套列表）在博客上会原样显示成文字。
    $text = preg_replace_callback('/^ {0,3}- (.+)$/m', fn($m) => '<li>' . $m[1] . '</li>', $text);
    $text = preg_replace('/((?:<li>.*<\/li>\n?)+)/', '<ul>$1</ul>', $text);
    // 9b. Tables — header + |---| separator + body rows
    // (cells raw: inline transforms already applied upstream, same as paragraphs)
    $text = preg_replace_callback(
        '/^\|(.+)\|\n\|[ :|-]+\|\n((?:\|.*\|\n?)+)/m',
        function ($m) {
            $cells = fn(string $row): string => implode('', array_map(
                fn($c) => '<td>' . trim($c) . '</td>',
                explode('|', trim($row, '|'))
            ));
            $rows = preg_split('/\r?\n/', rtrim($m[2]));
            $body = implode('', array_map(
                fn($r) => '<tr>' . $cells(trim($r, '|')) . '</tr>',
                array_filter($rows, fn($r) => trim($r) !== '')
            ));
            return '<table><thead><tr>' . $cells($m[1]) . '</tr></thead><tbody>' . $body . '</tbody></table>';
        },
        $text
    );

    // 9c. Ordered lists — group consecutive "N. " lines into <ol>
    //     同上：允许 ≤3 空格缩进
    $text = preg_replace_callback('/^ {0,3}\d+\. (.+)$/m', fn($m) => '<oli>' . $m[1] . '</oli>', $text);
    $text = preg_replace('/((?:<oli>.*<\/oli>\n?)+)/', "<ol>\n$1</ol>", $text);
    $text = str_replace(['<oli>', '</oli>'], ['<li>', '</li>'], $text);

    // 10. Paragraphs — wrap remaining text blocks in <p>
    $blocks = explode("\n\n", $text);
    $blocks = array_map(function ($block) use ($esc) {
        $block = trim($block);
        if ($block === '') return '';
        if (preg_match('/^<(h[1-6]|ul|ol|pre|blockquote|hr|li|table)/', $block)) return $block;
        return '<p>' . str_replace("\n", "<br>", $block) . '</p>';
    }, $blocks);
    $text = implode("\n", $blocks);

    // Restore code block placeholders
    foreach ($placeholders as $key => $html) {
        $text = str_replace($key, $html, $text);
    }

    return $text;
}

/**
 * Scan posts directory, return all published posts sorted by date desc.
 * Uses parsePostMeta — no wasted Markdown rendering.
 */
/**
 * 列出文章目录下所有 .md（递归，2026-10-29）：允许把同一批 WP 收进子目录，
 * 免得 blog-posts/ 根目录被几十篇刷屏。slug 仍取文件名，与所在层级无关。
 */
function postMarkdownFiles(string $postsDir): array {
    $files = [];
    if (!is_dir($postsDir)) return $files;
    $it = new RecursiveIteratorIterator(
        new RecursiveDirectoryIterator($postsDir, FilesystemIterator::SKIP_DOTS)
    );
    foreach ($it as $f) {
        if ($f->isFile() && strtolower($f->getExtension()) === 'md') {
            $files[] = $f->getPathname();
        }
    }
    sort($files);
    return $files;
}

/**
 * 按 slug 找到文章文件（可能在任意子目录）。
 *
 * ⚠️ 只拿扫描结果做「文件名等于 slug」的比对，**从不把 slug 拼进路径**，
 * 所以哪怕 slug 里混进 `../` 也只会匹配不到（宪法 3.2）。
 */
function findPostPath(string $postsDir, string $slug): ?string {
    if (!preg_match('/^[a-zA-Z0-9\-]+$/', $slug)) return null;
    foreach (postMarkdownFiles($postsDir) as $f) {
        if (basename($f, '.md') === $slug) return $f;
    }
    return null;
}

function getPublishedPosts(string $postsDir): array {
    $posts = [];
    foreach (postMarkdownFiles($postsDir) as $file) {
        $post = parsePostMeta($file);
        if ($post === null || $post['draft']) continue;
        $posts[] = $post;
    }
    usort($posts, function ($a, $b) { return strcmp($b['date'], $a['date']); });
    return $posts;
}

/**
 * Validate slug/id format: only a-z, 0-9, hyphens.
 */
function isValidSlug(string $slug): bool {
    return (bool) preg_match('/^[a-zA-Z0-9\-]+$/', $slug);
}

/**
 * Read a JSON file safely, returning an empty array on failure.
 */
function jsonFileRead(string $path): array {
    if (!file_exists($path)) return [];
    $data = json_decode(file_get_contents($path), true);
    return is_array($data) ? $data : [];
}
