const buttons = document.querySelectorAll('[data-resume]');
for (const link of buttons) {
  link.addEventListener('click', async (event) => {
    event.preventDefault();
    if (link.getAttribute('aria-busy') === 'true') return;
    const status = document.querySelector('#download-status');
    link.setAttribute('aria-busy', 'true');
    status.textContent = 'Preparing your résumé…';
    try {
      const response = await fetch('resume-data.bin');
      if (!response.ok) throw new Error('Download failed');
      const data = await response.arrayBuffer();
      const url = URL.createObjectURL(new Blob([data], {type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}));
      const download = document.createElement('a');
      download.href = url;
      download.download = 'Chaitanya Bhardwaj Resume.docx';
      document.body.append(download);
      download.click();
      download.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      status.textContent = '';
    } catch {
      status.textContent = 'Could not download the résumé. Please refresh and try again.';
    } finally {
      link.removeAttribute('aria-busy');
    }
  });
}
