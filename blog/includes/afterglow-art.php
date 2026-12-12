<?php
/* 像素字标，每组两位数是该行填色的起止列。 */
$afWord = static function(string $word): string {
    $letters = [
        'C' => '26 17 01,67 01 01 01 01 01,67 17 26',
        'O' => '25 16 01,67 01,67 01,67 01,67 01,67 01,67 16 25',
        'A' => '25 16 01,67 01,67 01,67 07 07 01,67 01,67 01,67',
        'a' => '. . . 15 16 56 16 01,56 06 14,66',
        'e' => '. . . 15 06 01,56 06 01 05 15',
        'f' => '25 15 12 04 04 12 12 12 12 12',
        'g' => '. . . 14,66 06 01,56 01,56 01,56 06 16 56 06 05',
        'l' => '02 02 12 12 12 12 12 12 13 13',
        'o' => '. . . 15 06 01,56 01,56 01,56 06 15',
        'r' => '. . . 01,35 05 02 01 01 01 01',
        't' => '. 12 12 04 04 12 12 12 14 24',
        'w' => '. . . 01,78 01,78 01,78 01,44,78 01,35,78 08 13,57',
        '_' => '. . . . . . . . 06 06',
    ];
    $x = 0;
    $paths = '';
    foreach (str_split($word) as $char) {
        $d = '';
        $right = 0;
        foreach (explode(' ', $letters[$char]) as $y => $row) {
            if ($row === '.') continue;
            foreach (explode(',', $row) as $span) {
                [$left, $end] = str_split($span);
                $right = max($right, $end);
                $d .= 'M' . ($x + $left) . ' ' . $y . 'h' . ($end - $left + 1) . 'v1H' . ($x + $left) . 'z';
            }
        }
        $paths .= '<path' . ($char === '_' ? ' class="af-accent"' : '') . ' d="' . $d . '"/>';
        $x += $right + 2;
    }
    return '<svg class="af-word" viewBox="0 0 ' . ($x-1) . ' ' . ($word === 'Afterglow' ? 13 : 10) . '" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">' . $paths . '</svg>';
};
$afIcon = static fn(string $name): string => '<svg class="af-icon af-i-' . $name . '" aria-hidden="true"><use href="#af-symbol-' . $name . '"/></svg>';
?>
<svg width="0" height="0" aria-hidden="true" class="af-symbols" xmlns="http://www.w3.org/2000/svg">
  <symbol id="af-symbol-radio" viewBox="0 0 32 28" shape-rendering="crispEdges">
    <path fill="#ffdec3" d="M5 9V7h4V5h4V3h4V1h5v2h-5v2h-4v2H9v2z"/>
    <path fill="#f17b76" d="M2 9h28v2h2v14h-2v2H2v-2H0V11h2z"/>
    <path fill="#ffb381" d="M2 8h28v2h2v12h-2v2H2v-2H0V10h2z"/>
    <path fill="#ffe3ac" d="M3 8h25v2H3z"/>
    <path fill="#39204c" d="M4 12h3v3H4zm5 0h3v3H9zm-5 5h3v3H4zm5 0h3v3H9zm6-5h13v4H15zm1 6h4v2h-4zm7 0h4v2h-4z"/>
    <path fill="#fe8764" d="M22 12h2v4h-2z"/>
  </symbol>
  <symbol id="af-symbol-star" viewBox="0 0 13 13"><path fill="currentColor" d="M6 0h1v3h1v2h2v1h3v1h-3v1H8v2H7v3H6v-3H5V8H3V7H0V6h3V5h2V3h1z"/></symbol>
  <symbol id="af-symbol-folder" viewBox="0 0 24 20"><path fill="currentColor" d="M0 1h9v2h2v1h11v2h2v12h-2v2H2v-2H0z"/><path fill="#ffdf9b" d="M0 8h24v2H0zM2 1h7v2H2z"/><path fill="#db7667" d="M2 18h20v2H2z"/></symbol>
  <symbol id="af-symbol-search" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></symbol>
  <symbol id="af-symbol-themes" viewBox="0 0 24 24"><path d="m12 3 10 5-10 5L2 8zm-10 9 10 5 10-5M2 16l10 5 10-5"/></symbol>
  <symbol id="af-symbol-menu" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></symbol>
  <symbol id="af-symbol-cross" viewBox="0 0 24 24"><path d="m5 5 14 14m0-14L5 19"/></symbol>
  <symbol id="af-symbol-arrow" viewBox="0 0 24 24"><path d="M2 12h19m-7-7 7 7-7 7"/></symbol>
  <symbol id="af-symbol-up" viewBox="0 0 24 24"><path d="M5 19 19 5M5 5h14v14"/></symbol>
  <symbol id="af-symbol-down" viewBox="0 0 24 24"><path d="m5 9 7 7 7-7"/></symbol>
  <symbol id="af-symbol-volume" viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3zm13-1q4 4 0 8m3-11q7 7 0 14"/></symbol>
  <symbol id="af-symbol-muted" viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3zm13 0 6 6m0-6-6 6"/></symbol>
  <symbol id="af-symbol-play" viewBox="0 0 20 20"><path fill="currentColor" d="M4 2h3v2h3v2h3v2h3v4h-3v2h-3v2H7v2H4z"/></symbol>
  <symbol id="af-symbol-pause" viewBox="0 0 20 20"><path fill="currentColor" d="M4 3h4v14H4zm8 0h4v14h-4z"/></symbol>
  <symbol id="af-symbol-next" viewBox="0 0 20 20"><path fill="currentColor" d="M2 4h3v2h3v2h3v4H8v2H5v2H2zm11 0h3v12h-3z"/></symbol>
  <symbol id="af-symbol-location" viewBox="0 0 14 18"><path fill="currentColor" fill-rule="evenodd" d="M4 0h6v2h2v2h2v6h-2v2h-2v2H8v3H6v-3H4v-2H2v-2H0V4h2V2h2zm1 5v4h4V5z"/></symbol>
  <symbol id="af-symbol-scene" viewBox="0 0 24 24"><path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/></symbol>
  <symbol id="af-symbol-tape" viewBox="0 0 42 30" shape-rendering="crispEdges">
    <path fill="#f68d89" d="M2 0h38v2h2v26h-2v2H2v-2H0V2h2z"/>
    <path fill="#ffc28f" d="M2 0h38v2h2v20H0V2h2z"/>
    <path fill="#453054" d="M4 4h34v14H4zM9 24h24v2h2v4H7v-4h2z"/>
    <path fill="#ffc6ac" d="M8 8h7v7H8zm19 0h7v7h-7zM18 10h6v3h-6zM3 25h2v2H3zm34 0h2v2h-2z"/>
    <path fill="#3b284f" d="M10 10h3v3h-3zm19 0h3v3h-3z"/>
    <path fill="#f77d80" d="M4 4h34v2H4zM12 27h18v3H12z"/>
  </symbol>
</svg>
