const walkthrough = document.querySelector('[data-walkthrough]');
if (walkthrough) {
  const controls = walkthrough.querySelector('.step-controls');
  const buttons = [...controls.querySelectorAll('button')];
  const components = walkthrough.querySelectorAll('.runtime-map li');
  function select(index) {
    for (const [i, button] of buttons.entries()) {
      button.setAttribute('aria-pressed', String(i === index));
      if (i === index) components[i].setAttribute('aria-current', 'step');
      else components[i].removeAttribute('aria-current');
      document.getElementById(button.getAttribute('aria-controls')).hidden = i !== index;
    }
  }
  for (const [index, button] of buttons.entries()) {
    button.addEventListener('click', () => select(index));
  }
  select(0);
  controls.hidden = false;
}

async function github(path) {
  const response = await fetch('https://api.github.com/' + path, {
    headers: { Accept: 'application/vnd.github+json' },
    signal: AbortSignal.timeout(6500)
  });
  if (!response.ok) throw new Error('GitHub response ' + response.status);
  return response.json();
}

const stars = document.querySelector('[data-stars]');
if (stars) {
  github('repos/Chaitanya-970/oracle-bot').then(data => {
    if (Number.isInteger(data.stargazers_count) && data.stargazers_count >= 0) {
      stars.textContent = data.stargazers_count + ' GitHub ' + (data.stargazers_count === 1 ? 'star' : 'stars');
    }
  }).catch(() => {});
}

const activity = document.querySelector('[data-activity]');
if (activity) {
  const button = activity.querySelector('button');
  const status = activity.querySelector('[role=status]');
  const list = activity.querySelector('ul');
  activity.hidden = false;
  button.addEventListener('click', async () => {
    if (button.getAttribute('aria-busy') === 'true') return;
    button.setAttribute('aria-busy', 'true');
    status.textContent = 'Loading from GitHub…';
    try {
      const query = new URLSearchParams({
        q: 'is:pr is:merged author:Chaitanya-970',
        sort: 'updated', order: 'desc', per_page: '5'
      });
      const data = await github('search/issues?' + query);
      const items = [];
      for (const item of data.items) {
        const url = new URL(item.html_url);
        if (url.origin !== 'https://github.com' || !/^\/[^/]+\/[^/]+\/pull\/\d+$/.test(url.pathname)) continue;
        const link = document.createElement('a');
        link.href = url.href;
        link.textContent = item.title;
        const entry = document.createElement('li');
        entry.append(link);
        items.push(entry);
      }
      list.replaceChildren(...items);
      status.textContent = items.length ? 'Recently updated merged PRs' : 'GitHub returned no merged PRs.';
    } catch {
      status.textContent = 'GitHub is unavailable. You can still open the merged PR links above.';
    } finally {
      button.removeAttribute('aria-busy');
    }
  });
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


