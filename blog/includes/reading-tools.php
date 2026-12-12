<div class="reading-tools" lang="en" data-reading-post="<?= $gE($slug) ?>" hidden>
  <button type="button" data-reading-save aria-pressed="false">
    <svg width="15" height="18" viewBox="0 0 16 20" aria-hidden="true">
      <path d="M2 2h12v16l-6-4-6 4Z" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.5"/>
    </svg>
    <span>Save</span>
  </button>
  <button type="button" data-reading-open aria-haspopup="dialog">Reading list</button>
  <span class="reading-choice" hidden>
    <button type="button" data-reading-resume></button>
    <button type="button" data-reading-restart>Start over</button>
  </span>
  <span data-reading-notice role="status"></span>
</div>
