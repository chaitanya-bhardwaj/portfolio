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

const gallery = document.querySelector('.grid');
if (gallery) {
  let active;
  let closeTimer;

  function closePreview(restoreFocus = false) {
    clearTimeout(closeTimer);
    if (!active) return;
    const {card, toggle, preview} = active;
    active = undefined;
    if (restoreFocus) toggle.focus({preventScroll: true});
    toggle.setAttribute('aria-expanded', 'false');
    preview.hidden = true;
    card.classList.remove('is-previewing');
    gallery.classList.remove('has-preview');
  }

  for (const card of gallery.querySelectorAll('.card')) {
    const toggle = card.querySelector('.preview-toggle');
    const preview = card.querySelector('.project-preview');
    const dismiss = preview.querySelector('.preview-close');
    toggle.hidden = false;

    function openPreview(interactive) {
      clearTimeout(closeTimer);
      if (active?.card !== card) {
        closePreview();
        active = {card, toggle, preview, interactive};
        const rise = Math.max(0, Math.min(55, card.getBoundingClientRect().top - 12));
        preview.style.setProperty('--rise', rise + 'px');
        preview.hidden = false;
        toggle.setAttribute('aria-expanded', 'true');
        card.classList.add('is-previewing');
        gallery.classList.add('has-preview');
      }
      if (interactive) {
        active.interactive = true;
        dismiss.focus({preventScroll: true});
        preview.scrollIntoView({block: 'nearest', inline: 'nearest'});
      }
    }

    card.querySelector(':scope > .specimen').addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && !active?.interactive) openPreview(false);
    });
    card.addEventListener('pointerleave', () => {
      if (active?.card !== card || active.interactive) return;
      closeTimer = setTimeout(() => {
        if (!preview.contains(document.activeElement)) closePreview();
      }, 110);
    });
    card.addEventListener('focusout', event => {
      if (active?.card === card && event.relatedTarget && !card.contains(event.relatedTarget)) closePreview();
    });
    card.addEventListener('focusin', event => {
      if (active?.card === card && !preview.contains(event.target)) closePreview();
    });
    toggle.addEventListener('click', () => openPreview(true));
    dismiss.addEventListener('click', () => closePreview(true));
  }
  document.addEventListener('pointerdown', event => {
    if (active && !active.card.contains(event.target)) closePreview();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && active) closePreview(active.preview.contains(document.activeElement));
  });
  filters?.addEventListener('click', () => closePreview());
}

const calendar = document.querySelector('[data-calendar]');
if (calendar) {
  const status = calendar.querySelector('[data-calendar-status]');
  const plot = calendar.querySelector('.calendar-plot');
  const dateLabel = new Intl.DateTimeFormat(undefined, {dateStyle: 'medium', timeZone: 'UTC'});
  status.textContent = 'Loading from GitHub…';
  fetch('/api/github-contributions', {signal: AbortSignal.timeout(10000)})
    .then(response => {
      if (!response.ok) throw new Error('Calendar unavailable');
      return response.json();
    })
    .then(days => {
      if (!Array.isArray(days) || days.length < 300) throw new Error('Incomplete calendar');
      const first = new Date(days[0].date);
      const last = new Date(days.at(-1).date);
      const start = first.getTime() - first.getUTCDay() * 86400000;
      const grid = document.createElement('div');
      grid.className = 'calendar-days';
      grid.style.setProperty('--weeks', Math.floor((last.getTime() - start) / 604800000) + 1);
      grid.setAttribute('aria-hidden', 'true');
      for (const day of days) {
        const date = new Date(day.date);
        const cell = document.createElement('span');
        cell.dataset.level = day.level;
        cell.style.gridColumn = Math.floor((date.getTime() - start) / 604800000) + 1;
        cell.style.gridRow = date.getUTCDay() + 1;
        cell.title = dateLabel.format(date) + (day.count === null ? '' :
          ' · ' + day.count + (day.count === 1 ? ' contribution' : ' contributions'));
        grid.append(cell);
      }
      const total = days.every(day => day.count !== null)
        ? days.reduce((sum, day) => sum + day.count, 0).toLocaleString() + ' contributions · ' : '';
      status.textContent = total + dateLabel.format(first) + ' – ' + dateLabel.format(last);
      plot.replaceChildren(grid);
      plot.hidden = false;
    })
    .catch(() => {
      status.textContent = 'The live calendar is unavailable here. Open GitHub to see your current activity.';
    });
}

const steps = document.querySelectorAll('.steps details');
for (const [index, step] of steps.entries()) {
  step.open = index === 0;
  step.querySelector('summary').addEventListener('click', () => {
    if (!step.open) for (const other of steps) if (other !== step) other.open = false;
  });
}

const starCounts = document.querySelectorAll('[data-stars]');
if (starCounts.length) {
  fetch('https://api.github.com/repos/Chaitanya-970/oracle-bot', {signal: AbortSignal.timeout(6000)})
    .then(response => {
      if (!response.ok) throw new Error('GitHub unavailable');
      return response.json();
    })
    .then(({stargazers_count: count}) => {
      if (Number.isInteger(count) && count >= 0) {
        for (const starCount of starCounts) starCount.textContent = count + ' GitHub ' + (count === 1 ? 'star' : 'stars');
      }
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

const themeButton = document.querySelector('.theme-toggle');
if(themeButton){
 const apply = dark => {document.documentElement.dataset.theme=dark?'dark':'light';themeButton.setAttribute('aria-pressed',String(dark));themeButton.setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme');};
 try{apply(localStorage.getItem('portfolio-theme')==='dark');}catch{}
 themeButton.hidden=false;
 themeButton.addEventListener('click',()=>{const dark=document.documentElement.dataset.theme!=='dark';apply(dark);try{localStorage.setItem('portfolio-theme',dark?'dark':'light');}catch{}});
}
