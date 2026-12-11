'use strict';
(() => {
  const dialog = document.getElementById('consultation-dialog');
  const video = document.getElementById('consultation-video');
  let opener;
  document.querySelectorAll('[data-consultation-open]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || typeof dialog.showModal !== 'function') return;
      event.preventDefault(); opener = link; dialog.showModal();
      document.body.classList.add('consultation-open');
      video.muted = true; video.currentTime = 0;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) video.play().catch(()=>{});
    });
  });
  document.getElementById('consultation-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{video.pause(); document.body.classList.remove('consultation-open'); opener?.focus();});
})();
