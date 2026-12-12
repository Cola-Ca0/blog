<dialog id="cl-hash" lang="en" aria-labelledby="hash-title" aria-describedby="hash-intro">
  <div class="ch-shell">
    <header class="ch-head">
      <p>
        <svg width="23" height="20" viewBox="0 0 23 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
          <path d="M0 10h5l3-7 5 14 3-7h7"/>
        </svg>
        SHA-256 <i></i> Bit lab
      </p>
      <button type="button" class="ch-close" aria-label="Close lab" autofocus>
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7"><path d="m3 3 12 12M15 3 3 15"/></svg>
      </button>
    </header>
    <h2 id="hash-title">The avalanche effect</h2>
    <p id="hash-intro">Try removing the “!” in B. One character can flip about half the bits in a hash.</p>
    <p class="ch-warning" role="status" hidden></p>

    <div class="ch-pair">
      <div>
        <label for="hash-a"><b>A</b> Original text</label>
        <input id="hash-a" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="120" value="Cloudline">
        <output for="hash-a" aria-label="Hash A" aria-live="off"></output>
      </div>
      <div>
        <label for="hash-b"><b>B</b> Edited text</label>
        <input id="hash-b" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="120" value="Cloudline!">
        <output for="hash-b" aria-label="Hash B" aria-live="off"></output>
      </div>
    </div>

    <div class="ch-summary">
      <p role="status" aria-atomic="true"><strong></strong> of 256 bits flipped <span></span></p>
      <ul aria-label="Bit colors">
        <li><i class="ch-up"></i>0 → 1</li>
        <li><i class="ch-down"></i>1 → 0</li>
        <li><i></i>Same</li>
      </ul>
    </div>
    <div class="ch-grid" role="group" aria-label="Hash bits from left to right. Use arrow keys to inspect."></div>
    <div class="ch-readout">
      <span></span>
      <small>Tap a bit or use arrow keys</small>
    </div>

    <footer>
      <p>Local only · No text saved</p>
      <button type="button" class="ch-reset">
        <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.6"><path d="M2 3v5h5M2 8a7 7 0 1 1 1 5"/></svg>
        Restore example
      </button>
    </footer>
  </div>
</dialog>
