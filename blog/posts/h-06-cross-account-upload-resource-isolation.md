---
title: Filegator Cross-Account Upload Resource Isolation Vulnerability
date: 2026-12-15
category: Security
tags:
  - PHP
  - File_Upload
summary: Cross-Account Upload Resource Isolation Vulnerability
draft: false
---

# Filegator Cross-Account Upload Resource Isolation Vulnerability

## 概要

可能会成为一个 CVE ，我也不知道

其实后续是：我当时研究的版本是那个时候最新的版本，但是开发者在我提交之后更新了新版本，于是旧的漏洞被否了，不过这也算是一次不错的经历吧

首先这个组件是 php 的 Web 文件管理应用，一个有关于文件管理的扩展包，名字是 `filegator`，目前测定版本为：**v7.16.9**，其余版本有待测定

漏洞类型为**条件性跨账户上传暂存资源隔离缺陷（H-06）**，影响的是同级账户之间的上传任务

**漏洞简介**：通过在被害者文件上传过程中，攻击者通过取一个和被害者相似的名字（指经过正则过滤之后，名字完全相同），来实现在被害者文件片段上传的时候，文件片段被攻击者上传的文件给覆盖，从而达到条件性水平越权

## 开始分析

```php
    public function __construct(Config $config, AuthInterface $auth, Filesystem $storage, TmpfsInterface $tmpfs)
    {
        $this->config = $config;
        $this->auth = $auth;
        $this->tmpfs = $tmpfs;
        $user = $this->auth->user() ?: $this->auth->getGuest();
        
        $this->storage = $storage;
        $this->storage->setPathPrefix($user->getHomeDir());
    }
```
这里是依赖注入**Dependency Injection** DI ，即对象由外部提供，本身不提供对象

三元运算符的意思为：如果存在已认证的用户，就用改用户的身份，否则以访客身份进行
随后 `getHomeDir` 函数负责获取用户的主目录，而 `setPathPrefix` 设置最终存储操作的路径前缀，比如用户A进行了操作之后它的存储路径会位于 `repository/userA` ，而用户B则会放在 `respository/userB`
这里开发者做的比较好，确实将两个用户的最终存储路径给隔离开了


我们也会遇到一个问题，即：当我们传一个过大的文件进去的时候，中间由于网络波动导致文件上传中断，导致了整块文件要重新传。
开发者在这里使用了分块上传的方法，即：将一块文件分成了n块传输，当传输结束了再在服务端把文件给拼起来

那我们看到下面这个函数：这个 `chunkCheck` 函数做的是一件事情：检查分片的存在性

```php
    public function chunkCheck(Request $request, Response $response)
    {
        $file_name = $request->input('resumableFilename', 'file');
        $identifier = (string) preg_replace('/[^0-9a-zA-Z_]/', '', (string) $request->input('resumableIdentifier'));
        $username = $this->auth->user() ? $this->auth->user()->getUsername() : 'guest';
        $clean_username = (string) preg_replace('/[^0-9a-zA-Z_]/', '', $username);
        $chunk_number = (int) $request->input('resumableChunkNumber');

        $chunk_file = 'multipart_' . $clean_username . '_' . $identifier . '_' . $file_name . '.part' . $chunk_number;

        if ($this->tmpfs->exists($chunk_file)) {
            return $response->json('Chunk exists', 200);
        }

        return $response->json('Chunk does not exists', 204);
    }
```

这块 `chunkCheck` 里面

```php
$file_name = $request->input('resumableFilename', 'file');
```

这句话是从 HTTP 请求中获取文件名，如果没有默认为 file

然后中间一串
```php
        $identifier = (string) preg_replace('/[^0-9a-zA-Z_]/', '', (string) $request->input('resumableIdentifier'));
```

是客户端提供的上传任务的表示，用来区分不同文件的上传任务，然后正则负责清洗内容，防止出现一些不应该的绕过（其实这个插件开发者对于绕过的检查非常仔细，防御工作也做的很完备）。这里删除了所有不属于数字、英文字母和下划线的字符。

之后是
```php
$chunk_number = (int) $request->input(
    'resumableChunkNumber'
);
```

获取当前的分片的编号并且转换成整数（虽然但是这里只是 int 转换，没有校验这个 int 是否在有效范围之内）

用户名也经历了相同的清洗过程

```php
$username = $this->auth->user()
    ? $this->auth->user()->getUsername()
    : 'guest';

$clean_username = (string) preg_replace(
    '/[^0-9a-zA-Z_]/',
    '',
    $username
);
```
应该是可以看懂的，这里就不做过多解释了

但是这里的 `clean_username` 函数会造成一个**严重**的问题：如果一个人把名字取成了 `abc!`，另一个取 `a!bc` 从 `username` 的角度来看他们是不相同的，拥有不同的存储空间，但是从 `clean_username` 来看，他们的名字竟然是一样的？！导致了非单射映射，即
$$∃A,B,A  
≠B∧f(A)=f(B) $$
这里是留下的一个疑点，我们后面再来看

之后我们构造了分片的名字

```php
        $chunk_file = 'multipart_' . $clean_username . '_' . $identifier . '_' . $file_name . '.part' . $chunk_number;
```

名字是 `multipart_` `正则后的名字` `任务分量` `文件名称` `分片编号` 

之后是

```php
if ($this->tmpfs->exists($chunk_file)) {
    return $response->json('Chunk exists', 200);
}

return $response->json('Chunk does not exists', 204);
```

如果对象是存在的，返回200，否则 204，当然我们这边还没有检查这个对象是否和所有者深度绑定，这需要我们后续去看 `tmpfs` 函数


然后我们来看上传函数

```php
public function upload(Request $request, Response $response)
    {
        $file_name = $request->input('resumableFilename', 'file');
        $destination = $request->input('resumableRelativePath');
        $chunk_number = (int) $request->input('resumableChunkNumber');
        $total_chunks = (int) $request->input('resumableTotalChunks');
        $total_size = (int) $request->input('resumableTotalSize');
        $identifier = (string) preg_replace('/[^0-9a-zA-Z_]/', '', (string) $request->input('resumableIdentifier'));
        $username = $this->auth->user() ? $this->auth->user()->getUsername() : 'guest';
        $clean_username = (string) preg_replace('/[^0-9a-zA-Z_]/', '', $username);

        $filebag = $request->files;
        $file = $filebag->get('file');

        $overwrite_on_upload = (bool) $this->config->get('overwrite_on_upload', false);

        // php 8.1 fix
        // remove new key 'full_path' so it can preserve compatibility with symfony FileBag
        // see https://php.watch/versions/8.1/$_FILES-full-path
        if ($file && is_array($file) && array_key_exists('full_path', $file)) {
            unset($file['full_path']);
            $filebag->set('file', $file);
            $file = $filebag->get('file');
        }

        if (! $file || ! $file->isValid() || $file->getSize() > $this->config->get('frontend_config.upload_max_size')) {
            return $response->json('Bad file', 422);
        }

        $prefix = 'multipart_' . $clean_username . '_' . $identifier . '_';

        if ($this->tmpfs->exists($prefix . '_error')) {
            return $response->json('Chunk too big', 422);
        }

        $stream = fopen($file->getPathName(), 'r');

        $this->tmpfs->write($prefix . $file_name . '.part' . $chunk_number, $stream);

        // check if all the parts present, and create the final destination file
        $chunks_size = 0;
        foreach ($this->tmpfs->findAll($prefix . '*') as $chunk) {
            $chunks_size += $chunk['size'];
        }
```

前面的参数是

| 参数                      | 含义         |
| ----------------------- | ---------- |
| `resumableFilename`     | 文件名称       |
| `resumableRelativePath` | 客户端提供的相对路径 |
| `resumableChunkNumber`  | 当前分片编号     |
| `resumableTotalChunks`  | 声明的总分片数量   |
| `resumableTotalSize`    | 声明的原始文件总大小 |
| `resumableIdentifier`   | 上传任务标识     |
这些参数来自客户端，不是服务端实测的，例如，客户端声明总共有四个分片，并不意味着服务器实际收到了四个分片。

之后

```php
$filebag = $request->files;
$file = $filebag->get('file');
```

获取了实际上传的文件

然后校验文件合法性

```php
        if (! $file || ! $file->isValid() || $file->getSize() > $this->config->get('frontend_config.upload_max_size')) {
            return $response->json('Bad file', 422);
        }
```

三个检查条件：1.文件是否存在 2.上传对象是否有效 3. 上传分片内容是否超过配置大小上限

然后是拼接名字

```php
$prefix = 'multipart_' .
    $clean_username . '_' .
    $identifier . '_';
```

这里的 `$prefix` 是用于标识一组暂存资源的前缀，与之前的 `$chunk_file` 不同：

| 变量            | 范围       |
| ------------- | -------- |
| `$prefix`     | 一组上传暂存资源 |
| `$chunk_file` | 某个具体分片   |
这个区别非常重要，因为后续的统计、组装和清理可能采用不同的对象定位方式

接下来依旧检查在错误标记

```php
        if ($this->tmpfs->exists($prefix . '_error')) {
            return $response->json('Chunk too big', 422);
        }
```

就是如果你在 tmpfs 上面已经标记出来了错误，那就不用继续了

然后写入当前的分片

```php
        $stream = fopen($file->getPathName(), 'r');

        $this->tmpfs->write($prefix . $file_name . '.part' . $chunk_number, $stream);
```

这里先用只读模式打开 PHP 接收到临时上传文件，然后把里面的内容尝试将分片保存到 FileGator 自己的缓存空间 

当然，在当前代码中，没有看到调用者检查 `fopen()` 和 `write()` 的结果。这属于后续完整性审查需要关注的问题

最后统计已上传的分片大小

```php
$chunks_size = 0;

foreach ($this->tmpfs->findAll($prefix . '*') as $chunk) {
    $chunks_size += $chunk['size'];
}
```

`foreach` 遍历 `findAll()` 返回的对象，将每个对象的大小累加

### 截至目前，我们已经获得了两个问题

**1.暂存资源的命名方式能否可靠地保证不同账户之间的资源隔离？**
**2.累计文件大小能否充分证明一个上传任务的所有分片都已经正确接收？**


那么接下来我们来就去看看这个 `tmpfs` 函数 **（Temporary Filesystem）**

我们要知道，`UploadController` 负责决定传给 Tmpfs 的逻辑文件名，而 Tmpfs 负责把这个名字转换成实际磁盘路径，并执行文件操作。也就是说，`Tmpfs` 是负责把理论变成实际

看函数

```php
class Tmpfs implements Service, TmpfsInterface
{
    protected $path;

    public function init(array $config = [])
    {
        $this->path = $config['path'];

        if (! is_dir($this->path)) {
            mkdir($this->path);
        }

        if (mt_rand(0, 99) < $config['gc_probability_perc']) {
            $this->clean($config['gc_older_than']);
        }
    }

    public function write(string $filename, $data, $append = false)
    {
        $filename = $this->sanitizeFilename($filename);

        $flags = 0;

        if ($append) {
            $flags = FILE_APPEND;
        }

        file_put_contents($this->getPath() . $filename, $data, $flags);
    }

    public function getFileLocation(string $filename): string
    {
        $filename = $this->sanitizeFilename($filename);

        return $this->getPath() . $filename;
    }

    public function read(string $filename): string
    {
        $filename = $this->sanitizeFilename($filename);

        return (string) file_get_contents($this->getPath() . $filename);
    }

    public function readStream(string $filename): array
    {
        $filename = $this->sanitizeFilename($filename);

        $stream = fopen($this->getPath() . $filename, 'r');
        $filesize = filesize($this->getPath() . $filename);

        return [
            'filename' => $filename,
            'stream' => $stream,
            'filesize' => $filesize,
        ];
    }

    public function exists(string $filename): bool
    {
        $filename = $this->sanitizeFilename($filename);

        return file_exists($this->getPath() . $filename);
    }

    public function findAll($pattern): array
    {
        $files = [];
        $matches = glob($this->getPath() . $pattern);
        if (! empty($matches)) {
            foreach ($matches as $filename) {
                if (is_file($filename)) {
                    $files[] = [
                        'name' => basename($filename),
                        'size' => filesize($filename),
                        'time' => filemtime($filename),
                    ];
                }
            }
        }

        return $files;
    }

    public function remove(string $filename)
    {
        $filename = $this->sanitizeFilename($filename);

        unlink($this->getPath() . $filename);
    }

    public function clean(int $older_than)
    {
        $files = $this->findAll('*');
        foreach ($files as $file) {
            if (time() - $file['time'] >= $older_than) {
                $this->remove($file['name']);
            }
        }
    }

    private function getPath(): string
    {
        return $this->path;
    }

    private function sanitizeFilename($filename)
    {
        $filename = (string) preg_replace(
            '~
            [<>:"/\\|?*]|    # file system reserved https://en.wikipedia.org/wiki/Filename#Reserved_characters_and_words
            [\x00-\x1F]|     # control characters http://msdn.microsoft.com/en-us/library/windows/desktop/aa365247%28v=vs.85%29.aspx
            [\x7F\xA0\xAD]|  # non-printing characters DEL, NO-BREAK SPACE, SOFT HYPHEN
            [;\\\{}^\~`]     # other non-safe
            ~xu',
            '-',
            (string) $filename
        );

        // maximize filename length to 255 bytes http://serverfault.com/a/9548/44086
        return mb_substr($filename, 0, 255);
    }
}
```

然后我们逐步来分析
先看开头

```php
class Tmpfs implements Service, TmpfsInterface
{
    protected $path;

    public function init(array $config = [])
    {
        $this->path = $config['path'];

        if (! is_dir($this->path)) {
            mkdir($this->path);
        }

        if (mt_rand(0, 99) < $config['gc_probability_perc']) {
            $this->clean($config['gc_older_than']);
        }
    }
```

这里的 `$path` 是受保护的成员属性，用来保存暂存目录的路径

```php
$this->path = $config['path'];
```

从传入的配置数组中获取暂存目录

```php
if (! is_dir($this->path)) {
    mkdir($this->path);
}
```

如果暂存目录不存在，就创建它

然后是概率性回收（记住这个 `clean` 函数，后面要考）

```php
if (mt_rand(0, 99) < $config['gc_probability_perc']) {
    $this->clean($config['gc_older_than']);
}
```

GC（Garbage Collection）在这里指的是清理长期残留的临时文件，而不是 PHP 的内存垃圾回收，然后就是会产生一个随机数，如果我们的 `gc_probability_perc = 10`  那么每次执行 `init()`的时候就有 10% 的概率触发清理，至于后面的 `clean` 是怎么清理的，我们后面再说

我们再次审视

```php
$this->path = $config['path'];
```

之前在 `UploadController` 的构造函数

```php
$this->storage->setPathPrefix($user->getHomeDir());
```

| 服务           | 路径来源          |
| ------------ | ------------- |
| `Filesystem` | 当前用户的 homedir |
| `Tmpfs`      | 传入的配置项 `path` |
最终的仓库会根据用户身份设置路径前缀，但是 Tmpfs 的初始化没有用当前的用户身份，可能会导致不同用户的文件放在了同一个暂存目录，我们后面可以进一步证实

下一步看 `write()`，它是 `UploadController` 接收分片后，真正把数据写进 Tmpfs 的入口
```php
    public function write(string $filename, $data, $append = false)
    {
        $filename = $this->sanitizeFilename($filename);

        $flags = 0;

        if ($append) {
            $flags = FILE_APPEND;
        }

        file_put_contents($this->getPath() . $filename, $data, $flags);
    }
```

文件名清洗

```php
$filename = $this->sanitizeFilename($filename);
```

这里调用了后面的私有方法 `sanitizeFilename()`
注意，传入的 `$filename` 不是直接作为磁盘路径使用的，而是先经过一次名称转换
例如，假设传入：

```php
multipart_alice_123_file.txt.part1
```

清洗后如果没有特殊字符，名称保持不变

后面是是否追加写入

```php
$flags = 0;

if ($append) {
    $flags = FILE_APPEND;
}
```

|flags|行为|
|---|---|
|`0`|默认写入；目标存在时覆盖原内容|
|`FILE_APPEND`|在已有文件末尾追加内容|
这里的 `$append` 默认是 `false`
意味着：对于普通的分片写入，默认覆盖对应名称的文件，而对于组装文件的写入，调用方写入 true ，会把后续的分片给组装到已有的文件末尾

看 UploadController 中的两个调用

```php
$this->tmpfs->write(
    $prefix . $file_name . '.part' . $chunk_number,
    $stream
);
```

这里没有传第三个参数，所以默认 `false`

而组装时使用

```php
$this->tmpfs->write($assembled, $part['stream'], true);
```

这里明确开启追加

值得注意的是

```php
file_put_contents(
    $this->getPath() . $filename,
    $data,
    $flags
);
```

这个函数的返回值没有被接收
`file_put_contents()` 正常情况下返回写入的字节数，失败时返回 `false`，但是 `write()` 没有把这个结果返回给调用方，这意味着调用者无法通过 `Tmpfs::write()` 的返回值直接判断：是否写入成功，实际写入了多少，以及字节是否发生短写

如果我们正常覆盖，是不能算是越权的
但是如果我们利用了之前的 `clean_username` 的问题，让B用户覆盖了A用户的文件内容，则构成了越权——这是跨用户覆盖
所以这里我们进一步证实了漏洞的存在的可能性

接下来我们来看

```php
public function getFileLocation(string $filename): string
{
    $filename = $this->sanitizeFilename($filename);

    return $this->getPath() . $filename;
}
```

其中的 `getPath()` 也很简单

```php
private function getPath(): string
{
    return $this->path;
}
```

这里其实整个函数就做了：对传入的文件名进行清洗（函数 `sanitizeFilename`），然后将暂存目录路径和清洗后的文件名给拼接起来

当然，正常来说，为了隔离用户之间的文件，我们是不能让两个用户的资源指向同一个物理文件的路径的

至于怎么清洗的，我们来看到函数 `sanitizeFilename`

```php
private function sanitizeFilename($filename)
{
    $filename = (string) preg_replace(
        '~
        [<>:"/\\|?*]|    # file system reserved
        [\x00-\x1F]|     # control characters
        [\x7F\xA0\xAD]|  # non-printing characters
        [;\\\{}^\~`]     # other non-safe
        ~xu',
        '-',
        (string) $filename
    );

    return mb_substr($filename, 0, 255);
}
```

|参数|这里的值|作用|
|---|---|---|
|`$pattern`|正则表达式|指定需要匹配的字符|
|`$replacement`|`'-'`|将匹配的内容替换成什么|
|`$subject`|`$filename`|被处理的原始文件名|
即——将上述那些文件的一些特殊字符给替换成 `-`
比如 `hello/world.txt` 就会被替换成 `hello-world.txt

至于

| 正则部分             | 匹配内容          | 作用        |
| ---------------- | ------------- | --------- |
| `[<>:"/\\        | ?*]`          | 文件系统保留字符  |
| `[\x00-\x1F]`    | ASCII 控制字符    | 去除不可见控制字符 |
| `[\x7F\xA0\xAD]` | DEL、NBSP、软连字符 | 替换部分非打印字符 |
| `[;\\\{}^\~`]`   | 其他不安全字符       | 替换额外特殊字符  |
也就是说，这里又是一个非单射映射，不同的原始文件名，可能得到相同的清洗结果。

接下来看

```php
public function exists(string $filename): bool
{
    $filename = $this->sanitizeFilename($filename);

    return file_exists($this->getPath() . $filename);
}
```

返回的是布尔值，这是判断文件或目录是否存在

假设 A 已经上传了

```txt
report.txt.part1
```

B 请求探测一个经过路径清洗后与它相同的文件名，如果最终路径相同，`file_exists` 就可能返回 `true`

接下来看 `findAll
`
```php
    public function findAll($pattern): array
    {
        $files = [];
        $matches = glob($this->getPath() . $pattern);
        if (! empty($matches)) {
            foreach ($matches as $filename) {
                if (is_file($filename)) {
                    $files[] = [
                        'name' => basename($filename),
                        'size' => filesize($filename),
                        'time' => filemtime($filename),
                    ];
                }
            }
        }

        return $files;
    }
```

首先

```php
public function findAll($pattern): array
{
    $files = [];
    $matches = glob($this->getPath() . $pattern);
```

其中

```php
$files = [];
```

初始化一个空数组，用于保存最终找到的文件信息

然后

```php
$matches = glob($this->getPath() . $pattern);
```

`$this->getPath()`：Tmpfs 的暂存目录。`$pattern`：调用者提供的文件匹配模式，当然 glob 是支持通配符的，比如 `glob('/tmp/upload_*');` 会查找 `/tmp/` 下所有名称以 `upload_` 开头的匹配项


回到我们之前的 `UploadController`

```php
foreach ($this->tmpfs->findAll($prefix . '*') as $chunk) {
    $chunks_size += $chunk['size'];
}
```

它传给 `findAll()` 的参数是

```php
$prefix . '*'
```

假设

```php
$prefix = multipart_alice_123_
```

那么实际匹配模式就是

```php
multipart_alice_123_*
```

例如暂存目录中有

```php
multipart_alice_123_a.txt.part1
multipart_alice_123_a.txt.part2
multipart_alice_123_b.txt.part1
multipart_alice_123_c.txt.part1
```

这四个文件都会被匹配到

继续看

```php
if (! empty($matches)) {
    foreach ($matches as $filename) {
        if (is_file($filename)) {
            $files[] = [
                'name' => basename($filename),
                'size' => filesize($filename),
                'time' => filemtime($filename),
            ];
        }
    }
}
```

首先得是 file而不是目录，才能到下面的录入，因此，`findAll()` 最终返回的是符合模式的普通文件信息

这里返回一个文件信息数组：
`basename()`：提取文件名，不包含前面的目录路径
`filesize()`：获取文件大小，单位是字节
`filemtime()`：获取文件最后修改时间，返回 Unix 时间戳

例如：
```php
[
    'name' => 'a.txt.part1',
    'size' => 1024,
    'time' => 1790000000
]
```

这意味着它找到了一个 1024 字节的分片，并记录了最后修改时间
所以我们发现这个 findall 函数实际上是返回的文件的元数据

接下来是

```php
$chunks_size = 0;

foreach ($this->tmpfs->findAll($prefix . '*') as $chunk) {
    $chunks_size += $chunk['size'];
}
```

这里相当于是服务器将当前暂存前缀下所有匹配文件的大小相加，作为当前上传任务的累计大小

接下来我们看

```php
if ($chunks_size >= $total_size) {
```

>这里的 `total_size` 是客户端声明的

先检查累计大小是否超过配置上限，如果没有超限，且 `$chunks_size` 达到声明的 `$total_size`，就进入下面的组装分支

1.创建组装文件的名字

```php
$assembled = $prefix . $file_name;
```

相当于

```txt
分片：
multipart_alice_123_report.txt.part1
multipart_alice_123_report.txt.part2

组装文件：
multipart_alice_123_report.txt
```

2.按编号读取分片并追加到组装到文件里

```php
for ($i = 1; $i <= $total_chunks; ++$i) {
    $part = $this->tmpfs->readStream(
        $prefix . $file_name . '.part' . $i
    );

    $this->tmpfs->write(
        $assembled,
        $part['stream'],
        true
    );
}
```

前半是按编号读取，后半拼接到文件里

但是问题就在于：它没有检查这部分的文件其中的预期分片是否存在，也没有检查这部分的文件读取了多少字节，是否等于预期长度，它把读取的文件默认为是“受信任的”，这就导致了，我们对这个文件进行一些改动，这里是没有做分片归属以及其它验证的

我们来看一个操作
假设 A、B 的 `$prefix`、`$file_name` 和 `$chunk_number` 都相同

```txt
A: multipart_shared_123_report.txt.part1
B: multipart_shared_123_report.txt.part1
```

`write()` 调用 `sanitizeFilename()`，再拼接暂存目录
`getFileLocation()` 也按这样给出路径。如果最终路径相同，这两个名字就指向同一个暂存文件

而这里如果A先传，B后传，则B会覆盖A的内容，具体我们看 `write` 函数
```php
$flags = 0;

if ($append) {
    $flags = FILE_APPEND;
}

file_put_contents($this->getPath() . $filename, $data, $flags);
```

函数 `file_put_contents` 有三个变量，而其中的第三个变量则是决定了是添加内容还是覆盖内容，而普通分片的写入是

```php
$this->tmpfs->write($chunk_file, $stream);
```

没有传第三个参数，因此默认是覆盖模式

假设 A、B 是两个独立认证的账户，但经过前面的命名处理后，它们的完整暂存路径相同：

```text
A: multipart_shared_123_report.txt.part1
B: multipart_shared_123_report.txt.part1
```

由于普通分片写入没有传入第三个参数：

```php
$this->tmpfs->write($chunk_file, $stream);
```

`$append` 默认是 `false`，因此 `file_put_contents()` 会覆盖原有文件内容

假设：
```text
A 上传 part1 = AAAA
B 覆盖 part1 = CCCC
A 上传 part2 = BBBB
```
A 后续完成上传时，组装循环读取到的内容就是：

```text
part1 = CCCC
part2 = BBBB
```
最终 A 自己的完成请求将文件保存为：
```text
CCCCBBBB
```
而不是 A 原本计划上传的：
```text
AAAABBBB
```


最后我们来看upload里面的最后几个步骤

```php
$res = false;

if ($this->tmpfs->exists($assembled)) {
    $final = $this->tmpfs->readStream($assembled);

    $name = substr($final['filename'], strlen($prefix));

    $res = $this->storage->store(
        $destination,
        $name,
        $final['stream'],
        $overwrite_on_upload
    );

    $this->tmpfs->remove($assembled);
}
```

这里面我们可以看到，前面的

```php
    $final = $this->tmpfs->readStream($assembled);
```

目的是把已经拼好的文件给打开，准备交给仓库

然后这里的

```php
    $name = substr($final['filename'], strlen($prefix));
```

是移除了前缀，也就是比如我们上一步得到了最终组装好的文件

```txt
组装文件：
multipart_alice_123_report.txt
```

那么去掉这 `$prefix` 前缀就会变成

```txt
report.txt
```

而最后

```php
$this->storage->setPathPrefix($user->getHomeDir());
```

这个前缀是在控制器构造时根据当前用户设置的，一开始就设置好了，因此，B 的请求调用 `Filesystem::store()` 时，正常情况下会使用 B 的 `homedir`

也就是说，如果由 A 的请求完成组装并成功保存，文件就写进 A 配置的主目录，即使其中有一部分数据来自 B

这里还有一种值得关注的情况：**受害者的文件内容是否可能反过来进入攻击者自己的仓库？**

首先，FileGator 在两个阶段使用了不同的资源定位机制，在 Tmpfs 暂存阶段，程序使用经过 `clean_username` 处理的用户名、上传任务标识、文件名和分片编号构造暂存文件名。由于用户名清洗不是单射映射，不同账户在满足其他命名条件时，可能定位到相同的物理暂存文件

但是，在最终存储阶段，`Filesystem` 使用的是当前认证账户的 `getHomeDir()`，而不是暂存文件最初创建者的身份，这就意味着，暂存文件的创建者并不会自动成为最终文件的所有者

假设攻击者 B 和受害者 A 的暂存路径相同，A 的上传内容覆盖了原有 B 的暂存分片。如果此后由 B 的上传请求完成组装，那么服务器可能读取包含 A 数据的暂存分片，并通过 B 当前请求的 `Filesystem::store()` 将组装结果保存至 B 自己的仓库

至于 B 能否通过应用取回内容，得看 B 获取的权限：列目录检查 `read`，单文件下载检查 `download`

即——FileGator 正确区分了最终文件的存储位置，却没有可靠地区分最终文件的数据来源

### 大局已定

接下来我们只需要找到最后存储的调用链即可
我们来看 `backend/Services/Storage/Filesystem.php`。源码比较长，这里只列出相关函数

其中的 `store()` 函数

```php
public function store(string $path, string $name, $resource, bool $overwrite = false): bool
{
    $destination = $this->joinPaths($this->applyPathPrefix($path), $name);

    while ($this->storage->has($destination)) {
        if ($overwrite) {
            $this->storage->delete($destination);
        } else {
            $destination = $this->upcountName($destination);
        }
    }

    return $this->storage->putStream($destination, $resource);
}
```

|参数|含义|
|---|---|
|`$path`|目标相对目录|
|`$name`|最终文件名|
|`$resource`|待写入的文件流|
|`$overwrite`|是否允许覆盖已有文件|
而这里面的 `$resource` 是一个 PHP 文件流资源，就是我们刚刚在 `UploadController` 中传进来的 `$final['stream']` ，是前面 Tmpfs 组装文件的读取流

而最终保存的路径是

```php
$destination = $this->joinPaths(
    $this->applyPathPrefix($path),
    $name
);
```

这里的 `applyPathPrefix` 是将用户的 `homedir` 前缀应用到目标目录，而 `joinPaths` 则是组合目录和文件名

eg：

```txt
用户 A 的 homedir：/uA
请求 destination：/inbox
文件名：report.txt
```

最终路径就是：

```txt
/uA/inbox/report.txt
```

最后

```php
    return $this->storage->putStream($destination, $resource);
```
返回写入文件是否成功的布尔值

接下来我们看函数 `applyPathPrefix()`

```php
private function applyPathPrefix(string $path): string
{
    if ($path == '..'
        || strpos($path, '..' . $this->separator) !== false
        || strpos($path, $this->separator . '..') !== false
    ) {
        $path = $this->separator;
    }

    return $this->joinPaths($this->getPathPrefix(), $path);
}
```

这里就比较简单了，防止 `..` 的路径穿越

如果出现了这样的路径穿越，不是直接报error，而是把请求路径重置为根目录

```php
private function joinPaths(string $path1, string $path2): string
{
    $path1 = $this->escapeDots($path1);
    $path2 = $this->escapeDots($path2);

    if (! $path2 || ! trim($path2, $this->separator)) {
        return $this->addSeparators($path1);
    }

    return $this->addSeparators($path1) . ltrim($path2, $this->separator);
}
```

组合路径，前面两行是处理这个 `.` 号，后面是如果第二个路径为空，或者去掉分隔符后仍为空，就只返回第一个路径
然后最后一行是如果都完成了且第二个路径非空，则正常拼接

我们来看是怎么处理这个 `.` 的

```php
private function escapeDots(string $path): string
{
    $path = preg_replace('/\\\+\.{2,}/', '', $path);
    $path = preg_replace('/\.{2,}\\\+/', '', $path);
    $path = preg_replace('/\/+\.{2,}/', '', $path);
    $path = preg_replace('/\.{2,}\/+/', '', $path);
    $path = preg_replace('#(^|[\\\\/])\.\.($|[\\\\/])#', '$1$2', $path);

    return $path;
}
```

主要是对一些字符的替换
例如最后一个替换

```php
preg_replace(
    '#(^|[\\\\/])\.\.($|[\\\\/])#',
    '$1$2',
    $path
);
```

它主要针对独立的 `..` 路径段，将其替换为 `$1$2`

逻辑是：认证用户 -> `getHomeDir` -> `Filesystem::setPathPrefix()` -> `applyPathPrefix` -> `joinPaths` -> `逻辑仓库路径` -> `Flysystem` -> `Local Adapter`


### pt2

剩下来的就只有一些了
看 `Tmpfs::readStream()`

```php
public function readStream(string $filename): array
{
    $filename = $this->sanitizeFilename($filename);

    $stream = fopen($this->getPath() . $filename, 'r');
    $filesize = filesize($this->getPath() . $filename);

    return [
        'filename' => $filename,
        'stream' => $stream,
        'filesize' => $filesize,
    ];
}
```

一开始也会清洗文件名
fopen了之后，打开指定文件，返回资源，然后那个 `r` 是只读模式打开，打开成功返回资源内容，失败返回 `false` 并在 PHP 产生 Warning，但是这里并没有处理 `false` 了之后该怎么办

然后`filesize()` 获取文件大小，如果文件不存在或无法获取大小，则可能返回 `false` 并产生 Warning
最终返回一个数组，包含三个字段

|字段|含义|可能的值|
|---|---|---|
|`filename`|清洗后的文件名|string|
|`stream`|打开的文件流|resource 或 false|
|`filesize`|文件大小|int 或 false|

回到 `UploadController`

```php
$part = $this->tmpfs->readStream(
    $prefix . $file_name . '.part' . $i
);

$this->tmpfs->write(
    $assembled,
    $part['stream'],
    true
);
```

这里将 `readStream()` 返回的 `stream` 直接交给了 `write()`，但是我们却没有检查其中的 `stream` 是真实存在的还是只是个 `false`
我们假设文件不存在的情况下传参了，那么

|操作|结果|
|---|---|
|`readStream()` 的 `fopen()`|`false`，产生 Warning|
|`readStream()` 的 `filesize()`|`false`，产生 Warning|
|`readStream()` 返回|仍可能返回包含两个 `false` 的数组|
|`file_put_contents(false)`|将 `false` 转为空字符串|
|写入结果|返回 `0`，没有追加任何字节|

因为我们上传的时候，会上传 totalchunk 和 totalsize 两个参数，如果我们伪造了分块，比如 totalcunk = 2 totalsize = 8 ，那我们提前伪造 part1= aaaaaaaa 而 part2= 空 ，这样就可以把后面真实的内容给覆盖掉了，也算是一个补充吧

这其实算是该漏洞的子漏洞，但是这里总体上来说归为一个漏洞

接下来就是对分析的最后一些收尾
我们回到 `tmpfs` 找到 `remove` 函数，看看是如何删除指定的暂存文件的

```php
public function remove(string $filename)
{
    $filename = $this->sanitizeFilename($filename);

    unlink($this->getPath() . $filename);
}
```

就只有两步，先清洗文件名，再用 `unlink()` 删除对应文件，但是这里没有检查删除结果。那我们来看，到底是谁在调用这个函数

我们回到`UploadController::upload()` 的最后

```php
// cleanup
foreach ($this->tmpfs->findAll($prefix . '*') as $expired_chunk) {
    $this->tmpfs->remove($expired_chunk['name']);
}
```

这里的 `findAll` 之前也讲过，不过这里我们是清理文件，比如我们组装完了之后，文件会被真正存放到后端的文件管理系统，那样的话我们原来在临时存储地方的文件就不需要了，这个时候就清理暂存的文件

下面是原来的节选

```php
$res = $this->storage->store(...);
$this->tmpfs->remove($assembled);

// cleanup
foreach ($this->tmpfs->findAll($prefix . '*') as $expired_chunk) {
    $this->tmpfs->remove($expired_chunk['name']);
}

return $res ? $response->json('Stored')
            : $response->json('Error storing file');
```

组装文件存在以及`store()` 正常返回时，即使 `$res` 是 `false`，后面仍会尝试删除组装文件，并清理前缀。组装文件不存在时，会跳过 `store()` 和单件删除，仍清理前缀

最后再看另一处清理，也就是 `Tmpfs::clean()`

```php
public function clean(int $older_than)
{
    $files = $this->findAll('*');

    foreach ($files as $file) {
        if (time() - $file['time'] >= $older_than) {
            $this->remove($file['name']);
        }
    }
}
```

它出现在 `tmpfs` 的一开始的 init 函数

```php
    public function init(array $config = [])
    {
        $this->path = $config['path'];

        if (! is_dir($this->path)) {
            mkdir($this->path);
        }

        if (mt_rand(0, 99) < $config['gc_probability_perc']) {
            $this->clean($config['gc_older_than']);
        }
    }
```

我们已经知道这个是概率清除文件
但是问题在于，我们发现了它的清除是对于所有 `$prefix` 匹配范围内的文件
正常情况下，A 和 B 的 `$prefix` 应当分别对应各自独立的上传任务，因此清理操作互不影响

但是如果有攻击者尝试碰撞了被害者的 `$prefix` ，那么就可以删除被害者当前任务中符合匹配范围的暂存分片，也会影响到 A 的文件的可用性


### so
该漏洞涉及了三个安全属性
1. 机密性：被害者数据可能进入攻击者的仓库
2. 完整性：被害者的数据会被污染
3. 可用性：被害者的数据可能被删除，导致上传中断或者需要重传

这就是该漏洞的核心影响
