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
  let hoverTimer;
  const closing = new WeakMap();

  function closePreview(restoreFocus = false) {
    clearTimeout(closeTimer);
    clearTimeout(hoverTimer);
    if (!active) return;
    const {card, toggle, preview} = active;
    active = undefined;
    if (restoreFocus) toggle.focus({preventScroll: true});
    toggle.setAttribute('aria-expanded', 'false');
    preview.classList.add('is-closing');
    preview.inert = true;
    const finish = () => { preview.hidden=true; preview.classList.remove('is-closing'); preview.inert=false; closing.delete(preview); };
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) finish();
    else closing.set(preview,setTimeout(finish,180));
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
        clearTimeout(closing.get(preview)); closing.delete(preview); preview.classList.remove('is-closing'); preview.inert=false;
        const rise = 0;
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

    const artwork = card.querySelector(':scope > .specimen');
    artwork.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
    artwork.querySelector('figcaption')?.addEventListener('pointerenter', () => clearTimeout(hoverTimer));
    artwork.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && !active?.interactive) {clearTimeout(hoverTimer);hoverTimer=setTimeout(()=>openPreview(false),120);}
    });
    card.addEventListener('pointerleave', () => {
      clearTimeout(hoverTimer);
      if (active?.card !== card || active.interactive) return;
      closeTimer = setTimeout(() => {
        if (!preview.contains(document.activeElement)) closePreview();
      }, 200);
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
 const status=calendar.querySelector('[data-calendar-status]');
 const plot=calendar.querySelector('.calendar-plot');
 const select=calendar.querySelector('select');
 const stat=(key,value)=>{document.querySelector(`[data-stat="${key}"]`).textContent=value;};
 let generation=0;
 async function loadCalendar(){
  const current=++generation;
  plot.hidden=true; status.textContent='Loading from GitHub…';
  stat('contributions','—');stat('days','—');
  try{
   const response=await fetch('/api/github-contributions'+(select.value?'?year='+select.value:''),{signal:AbortSignal.timeout(12000)});
   if(!response.ok)throw new Error('Unavailable');
   let days=await response.json();
   if(current!==generation)return;
   if(!Array.isArray(days)||days.length<300)throw new Error('Incomplete');
   const today=new Date().toISOString().slice(0,10);
   days=days.filter(day=>day.date<=today);
   if(select.value)days=days.filter(day=>day.date.startsWith(select.value));
   else {
    const cutoff=new Date(today+'T00:00:00Z');
    cutoff.setUTCFullYear(cutoff.getUTCFullYear()-1);
    days=days.filter(day=>day.date>=cutoff.toISOString().slice(0,10));
   }
   const first=new Date(days[0].date);const last=new Date(days.at(-1).date);
   const start=first.getTime()-first.getUTCDay()*86400000;
   const weeks=Math.floor((last-start)/604800000)+1;
   const grid=document.createElement('div');grid.className='calendar-days';grid.style.setProperty('--weeks',weeks);grid.setAttribute('aria-hidden','true');
   const months=document.createElement('div');months.className='calendar-months';months.style.setProperty('--weeks',weeks);months.setAttribute('aria-hidden','true');
   let previousMonth=-1;let previousColumn=-3;
   for(const day of days){
    const date=new Date(day.date);const column=Math.floor((date-start)/604800000)+1;
    const cell=document.createElement('span');cell.dataset.level=day.level;cell.style.gridColumn=column;cell.style.gridRow=date.getUTCDay()+1;cell.title=day.date+' · '+(day.count??'Unknown')+' contributions';grid.append(cell);
    if(date.getMonth()!==previousMonth){if(column-previousColumn>2){const month=document.createElement('span');month.textContent=date.toLocaleDateString('en',{month:'short',timeZone:'UTC'});month.style.gridColumn=column;months.append(month);previousColumn=column;}previousMonth=date.getMonth();}
   }
   const known=days.every(day=>Number.isInteger(day.count));
   const total=known?days.reduce((sum,day)=>sum+day.count,0):null;
   status.textContent=(total===null?'GitHub activity':total.toLocaleString()+' contributions')+(select.value?' in '+select.value:' in the last 12 months');
   stat('contributions',total===null?'—':total.toLocaleString());stat('days',known?days.filter(day=>day.count>0).length:'—');
   const legend=document.createElement('div');legend.className='calendar-legend';legend.innerHTML='Less <i></i><i></i><i></i><i></i><i></i> More';
   const foot=document.createElement('div');foot.className='calendar-caption';
   const summary=document.createElement('span');summary.textContent=status.textContent;foot.append(summary,legend);
   plot.replaceChildren(months,grid,foot);plot.hidden=false;
  }catch{if(current===generation)status.textContent='GitHub is temporarily unavailable. Use View on GitHub for current activity.';}
 }
 select.addEventListener('change',loadCalendar);loadCalendar();
 fetch('/api/github-profile',{signal:AbortSignal.timeout(12000)}).then(r=>{if(!r.ok)throw new Error();return r.json();}).then(data=>{for(const key of ['repos']){if(!Number.isInteger(data[key]))throw new Error();stat(key,data[key]);}}).catch(()=>{document.querySelector('.stats-status').textContent='Profile counts are temporarily unavailable.';});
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

const contactForm = document.querySelector('.contact-form');
if (contactForm) {
  const {recipient} = contactForm.dataset;
  let canSend = false;
  const fields = [...contactForm.querySelectorAll('input, textarea[name]')];
  const submit = contactForm.querySelector('[type="submit"]');
  const status = contactForm.querySelector('.form-status');
  const draft = contactForm.querySelector('.contact-draft');
  const openDraft = draft.querySelector('[data-open-draft]');
  const sendEmail = draft.querySelector('[data-send-email]');
  const copyDraft = draft.querySelector('[data-copy-draft]');
  const draftNote = draft.querySelector('[data-draft-note]');
  const manualDraft = draft.querySelector('[data-manual-draft]');
  const draftText = manualDraft.querySelector('textarea');

  let preparedMessage;
  fetch('/api/contact', {signal: AbortSignal.timeout(5000)})
    .then(response => response.ok ? response.json() : null)
    .then(settings => {
      if (settings?.available !== true) return;
      canSend = true;
      sendEmail.disabled = false;
      if (preparedMessage) showDraft(preparedMessage.subject, preparedMessage.body);
    })
    .catch(() => {});

  function showDraft(subject, body) {
    const appUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}`;
    const fullUrl = `${appUrl}&body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}`;
    // Give long messages a copy option without relying on the mail app's URL limit.
    const longDraft = fullUrl.length > 1800;
    openDraft.href = longDraft ? appUrl : fullUrl;
    draftText.value = `To: ${recipient}\nSubject: ${subject}\n\n${body}`;
    const notes = [];
    if (longDraft) notes.push('Copy the full draft before opening your email app.');
    if (!canSend) notes.push('Sending from this site is currently unavailable.');
    draftNote.textContent = notes.join(' ');
    draftNote.hidden = notes.length === 0;
    draft.hidden = false;
  }

  openDraft.addEventListener('click', event => {
    if (submit.disabled) event.preventDefault();
  });

  copyDraft.addEventListener('click', async () => {
    const copiedMessage = preparedMessage;
    try {
      await navigator.clipboard.writeText(draftText.value);
      if (preparedMessage !== copiedMessage || submit.disabled) return;
      status.textContent = 'Draft copied. Paste it into your email app or webmail.';
    } catch {
      if (preparedMessage !== copiedMessage || submit.disabled) return;
      manualDraft.hidden = false;
      draftText.focus();
      draftText.select();
      status.textContent = 'Select and copy the draft below.';
    }
  });

  contactForm.addEventListener('input', event => {
    if (!fields.includes(event.target)) return;
    event.target.setCustomValidity('');
    preparedMessage = undefined;
    status.textContent = '';
    draft.hidden = true;
    manualDraft.hidden = true;
  });

  contactForm.addEventListener('submit', event => {
    event.preventDefault();
    if (submit.disabled || !contactForm.reportValidity()) return;

    for (const field of fields) {
      if (field.value.trim()) continue;
      field.setCustomValidity(field.name === 'name' ? 'Enter your name.' : 'Enter a message.');
      field.reportValidity();
      return;
    }

    const data = new FormData(contactForm);
    const name = data.get('name').trim();
    const email = data.get('email').trim();
    const message = data.get('message').trim();
    const subject = `Portfolio enquiry from ${name}`;
    const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
    preparedMessage = {subject, body, params: {user_name: name, user_email: email, message}};
    manualDraft.hidden = true;
    showDraft(subject, body);
    status.textContent = 'Draft ready. Choose how to send it.';
  });

  sendEmail.addEventListener('click', async () => {
    if (!canSend || !preparedMessage || submit.disabled) return;

    submit.disabled = true;
    sendEmail.disabled = true;
    copyDraft.disabled = true;
    openDraft.setAttribute('aria-disabled', 'true');
    fields.forEach(field => { field.readOnly = true; });
    sendEmail.textContent = 'Sending…';
    status.textContent = 'Sending your message…';
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(preparedMessage.params),
        signal: AbortSignal.timeout(12000)
      });
      if (response.status === 429) {
        status.textContent = 'The site’s sending limit has been reached. Try again later or use your email app.';
        return;
      }
      if (!response.ok || (await response.json()).sent !== true) throw new Error('Email delivery was not confirmed.');
      contactForm.reset();
      preparedMessage = undefined;
      draft.hidden = true;
      manualDraft.hidden = true;
      draftText.value = '';
      openDraft.removeAttribute('href');
      submit.disabled = false;
      submit.focus();
      status.textContent = 'Message sent. Thanks for reaching out.';
    } catch {
      status.textContent = 'Couldn’t confirm delivery. Your message is still here, and you can copy it or try again.';
    } finally {
      submit.disabled = false;
      fields.forEach(field => { field.readOnly = false; });
      sendEmail.disabled = false;
      copyDraft.disabled = false;
      openDraft.removeAttribute('aria-disabled');
      sendEmail.textContent = 'Send from this site';
    }
  });

  contactForm.hidden = false;
}
const navLinks=[...document.querySelectorAll('.mast nav a')];
function updateNav(){const hash=location.hash||'#top';for(const link of navLinks){if(new URL(link.href).hash===hash)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');}}
addEventListener('hashchange',updateNav);updateNav();

const ossList=document.querySelector('[data-oss-list]');
if(ossList){
 const ossStatus=document.querySelector('.oss-status');
 const loadOss=async()=>{
  try{
   const response=await fetch('/api/github-oss',{signal:AbortSignal.timeout(60000)});
   if(!response.ok)throw new Error();const data=await response.json();
   if(!Number.isInteger(data.merged)||!Array.isArray(data.repos))throw new Error();
   document.querySelector('[data-stat="merged"]').textContent=data.merged;
   const rows=data.repos.map(repo=>{
    const li=document.createElement('li');const link=document.createElement('a');
    link.href=repo.url;link.textContent=repo.fullName+' ↗';
    const detail=document.createElement('span');detail.textContent=repo.merged+' merged '+(repo.merged===1?'PR':'PRs')+' · '+repo.stars.toLocaleString()+' stars';
    li.append(link,detail);return li;
   });
   ossList.replaceChildren(...rows);
   ossStatus.textContent=(rows.length?rows.length+' upstream repositories':'No qualifying merged PRs found')+' · Checked '+new Date(data.updatedAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+' · Refreshes every 10 minutes';
  }catch{ossStatus.textContent='Live verification is unavailable. Showing previously verified contribution links; the merged-PR total is not estimated.';document.querySelector('[data-stat="merged"]').textContent='—';}
 };
 loadOss();setInterval(()=>{if(!document.hidden)loadOss();},600000);
}
