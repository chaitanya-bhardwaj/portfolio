const filters = document.querySelector('.filters');
if (filters) {
  const cards = [...document.querySelectorAll('.card')];
  const buttons = [...filters.querySelectorAll('button')];
  const status = document.querySelector('[data-filter-status]');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const category = button.dataset.filter;
      for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
      for (const card of cards) card.hidden = category !== 'all' && card.dataset.category !== category;
      const count = cards.filter(card => !card.hidden).length;
      status.textContent = count + (count === 1 ? ' project shown' : ' projects shown');
    });
  }
  filters.hidden = false;
}

const steps = document.querySelectorAll('.steps details');
for (const [index, step] of steps.entries()) {
  step.open = index === 0;
  step.querySelector('summary').addEventListener('click', () => {
    if (!step.open) for (const other of steps) if (other !== step) other.open = false;
  });
}

const starCount = document.querySelector('[data-stars]');
if (starCount) {
  fetch('https://api.github.com/repos/Chaitanya-970/oracle-bot', {signal: AbortSignal.timeout(6000)})
    .then(response => {
      if (!response.ok) throw new Error('GitHub unavailable');
      return response.json();
    })
    .then(({stargazers_count: count}) => {
      if (Number.isInteger(count) && count >= 0) starCount.textContent = count + ' GitHub ' + (count === 1 ? 'star' : 'stars');
    })
    .catch(() => {});
}
const buttons = document.querySelectorAll('[data-resume]');
for (const link of buttons) {
  link.addEventListener('click', async (event) => {
    event.preventDefault();
    if (link.getAttribute('aria-busy') === 'true') return;
    const status = document.querySelector('#download-status');
    link.setAttribute('aria-busy', 'true');
    status.textContent = 'Preparing your résumé…';
    try {
      const response = await fetch('resume-data.json');
      if (!response.ok) throw new Error('Download failed');
      const { docx } = await response.json();
      const data = Uint8Array.from(atob(docx), character => character.charCodeAt(0));
      if (data.length === 0) throw new Error('Empty download');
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
