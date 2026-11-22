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

const calendar = document.querySelector('[data-calendar]');
if (calendar) {
 const status=calendar.querySelector('[data-calendar-status]');
 const plot=calendar.querySelector('.calendar-plot');
 const calendarScroll=calendar.querySelector('.calendar-scroll');
 const select=calendar.querySelector('select');
 const hint=calendar.querySelector('.calendar-hint');
 const updateHint=()=>{
  if(hint)hint.hidden=plot.hidden||calendarScroll.scrollWidth<=calendarScroll.clientWidth;
 };
 new ResizeObserver(updateHint).observe(calendarScroll);
 const stat=(key,value)=>{document.querySelector(`[data-stat="${key}"]`).textContent=value;};
 let generation=0;
 async function loadCalendar(){
  const current=++generation;
  plot.hidden=true; updateHint(); status.textContent='Loading from GitHub…';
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
   plot.replaceChildren(months,grid,foot);
   plot.hidden=false;
   calendarScroll.scrollLeft = 0;
   updateHint();
  }catch{if(current===generation)status.textContent='GitHub is temporarily unavailable. Use View on GitHub for current activity.';}
 }
 select.addEventListener('change',loadCalendar);loadCalendar();
}

const starCounts = document.querySelectorAll('[data-stars]');
if (starCounts.length) {
  fetch('https://api.github.com/repos/chaitanya-bhardwaj/oracle-bot', {signal: AbortSignal.timeout(6000)})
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
    status.textContent = 'Preparing your resume…';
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
      status.textContent = 'Could not download the resume. Please try again.';
    } finally {
      link.removeAttribute('aria-busy');
    }
  });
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
      openDraft.href = 'mailto:' + recipient;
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
const navigation = document.querySelector('.mast nav');
if (navigation && document.querySelector('.intro')) {
  const links = [...navigation.querySelectorAll('a[href^="#"]')];
  const sections = links.map(link => ({
    link,
    section: link.hash === '#top' ? document.querySelector('.intro') : document.getElementById(link.hash.slice(1))
  })).filter(item => item.section);
  const mast = navigation.closest('.mast');
  let current;
  function select(link) {
    if (!link || current === link) return;
    current?.removeAttribute('aria-current');
    link.setAttribute('aria-current', 'location');
    current = link;
  }
  function followScroll() {
    const top = Math.max(0, mast.getBoundingClientRect().bottom);
    let largest = 0;
    let visible = sections[0];
    for (const item of sections) {
      const rect = item.section.getBoundingClientRect();
      const height = Math.min(innerHeight, rect.bottom) - Math.max(top, rect.top);
      if (height > largest) {
        largest = height;
        visible = item;
      }
    }
    select(scrollY <= 1 ? sections[0].link : visible.link);
  }
  navigation.addEventListener('click', event => select(event.target.closest('a[href^="#"]')));
  window.addEventListener('scroll', followScroll, {passive:true});
  new ResizeObserver(() => {
    const inset = getComputedStyle(mast).position === 'sticky' ? mast.offsetHeight + 8 : 8;
    document.documentElement.style.scrollPaddingTop = inset + 'px';
    followScroll();
  }).observe(mast);
  const sectionResize = new ResizeObserver(followScroll);
  for (const {section} of sections) sectionResize.observe(section);
  window.addEventListener('resize', followScroll);
  followScroll();
}
const caseMenu = document.querySelector('.case-menu');
if (caseMenu) {
  caseMenu.hidden = false;
  caseMenu.addEventListener('click', () => {
    caseMenu.setAttribute('aria-expanded', String(caseMenu.getAttribute('aria-expanded') !== 'true'));
  });
  caseMenu.closest('header').addEventListener('keydown', event => {
    if (event.key === 'Escape' && caseMenu.offsetWidth && caseMenu.getAttribute('aria-expanded') === 'true') {
      caseMenu.setAttribute('aria-expanded', 'false');
      caseMenu.focus();
    }
  });
}


function hintUntilClicked(button) {
  const observer = new IntersectionObserver(([entry]) => {
    button.classList.toggle('hint-visible', entry.isIntersecting);
  });
  observer.observe(button);
  button.addEventListener('click', () => {
    observer.disconnect();
    button.classList.remove('hint-visible');
  }, { once:true });
}

const signatureDot = document.querySelector('.hero-egg');
if (signatureDot) {
  hintUntilClicked(signatureDot);
  let intentTimer, finishTimer;
  const cancelIntent = () => clearTimeout(intentTimer);
  const stopSignature = () => signatureDot.classList.remove('is-playing');
  function playSignature() {
    cancelIntent();
    if (signatureDot.classList.contains('is-playing')) return;
    signatureDot.classList.add('is-playing');
    const dot = signatureDot.getBoundingClientRect();
    const note = signatureDot.querySelector('.hire-note');
    const fitsBeside = dot.left + note.offsetWidth + 12 <= document.documentElement.clientWidth;
    signatureDot.style.setProperty('--note-x', fitsBeside ? '0px' : (dot.width - note.offsetWidth) + 'px');
    signatureDot.style.setProperty('--note-y', fitsBeside ? '-88%' : (signatureDot.closest('h1').getBoundingClientRect().top - dot.top - dot.height / 2 - note.offsetHeight - 3) + 'px');
    signatureDot.classList.add('is-playing');
    finishTimer = setTimeout(stopSignature, 2700);
  }
  signatureDot.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    cancelIntent();
    intentTimer = setTimeout(playSignature, 1000);
  });
  signatureDot.addEventListener('pointerleave', cancelIntent);
  signatureDot.addEventListener('pointercancel', cancelIntent);
  signatureDot.addEventListener('click', playSignature);
  window.addEventListener('pagehide', () => {
    cancelIntent();
    clearTimeout(finishTimer);
    stopSignature();
  });
}

const footerName = document.querySelector('.footer-name');
if (footerName) {
  const footer = footerName.closest('footer');
  const template = footer.querySelector('#paper-aircraft');
  const papers = ['#ff914d', '#e0d7f7', '#c9ddcf', '#ed9caf', '#fff0bf', '#c4dfea', '#d8efdf', '#fff9e9'];
  let flightNumber = 0;
  const backToTop = footer.querySelector('a[href="#top"]');

  hintUntilClicked(footerName);

  footerName.addEventListener('click', () => {
    flightNumber += 1;
    const boatCount = Math.floor(flightNumber / 3);
    const planeCount = flightNumber - boatCount;
    if (flightNumber % 3 === 0) {
      const boat = footer.querySelector('#boat-template').content.firstElementChild.cloneNode(true);
      const letters = footerName.firstChild;
      const surname = letters.textContent.indexOf(' ') + 1;
      const launch = document.createRange();
      launch.setStart(letters, surname);
      launch.setEnd(letters, letters.length);
      const bounds = launch.getBoundingClientRect();
      const origin = footer.getBoundingClientRect();
      const x = bounds.left - origin.left + Math.random() * bounds.width - 24;
      const travel = origin.width - x - 60;
      boat.style.left = x + 'px';
      boat.style.setProperty('--boat-travel', travel + 'px');
      boat.style.color = papers[(boatCount - 1) % papers.length];
      footer.append(boat);
      boat.addEventListener('animationend', event => {
        if (event.target === boat) boat.remove();
      });
      return;
    }
    const aircraft = template.content.cloneNode(true);
    const plane = aircraft.querySelector('.paper-plane');
    const trail = aircraft.querySelector('path');
    const trailSvg = trail.ownerSVGElement;
    const origin = footer.getBoundingClientRect();
    const name = footerName.getBoundingClientRect();
    const destination = backToTop.getBoundingClientRect();
    const launchX = name.left - origin.left + Math.min(name.width * .18, 30);
    const launchY = name.top - origin.top - 14;
    plane.style.setProperty('--paper-color', papers[(planeCount - 1) % papers.length]);
    const landingFraction = (flightNumber * .618034) % 1;
    const gap = destination.left - name.right;
    const across = gap < 110 ? launchX + 24 : name.right - origin.left + 6;
    const farEdge = destination.left - origin.left - 44;
    const landX = across + (farEdge - across) * landingFraction;
    const landY = (gap < 110 ? name.top - origin.top - 28 : name.top - origin.top + 6)
      - ((flightNumber * .414214) % 1) * 20;
    const distance = landX - launchX;
    const lift = Math.min(78, 34 + distance * .12) + ((flightNumber * .618034) % 1) * 86;
    // Coordinates follow the centre of the sheet. The final tangent levels the nose.
    const startX = launchX + 19;
    const startY = launchY + 13;
    const endX = landX + 19;
    const endY = landY + 13;
    const path = `M ${startX} ${startY} C ${startX + distance * .23} ${startY - lift}, ${startX + distance * .43} ${startY - lift}, ${startX + distance * .62} ${startY - lift * .54} S ${endX - distance * .10} ${endY}, ${endX} ${endY}`;
    plane.style.offsetPath = `path('${path}')`;
    footer.append(aircraft);
    trail.setAttribute('d', path);
    const trailAnimation = trail.animate([
      { strokeDasharray:'0 1', strokeDashoffset:0, opacity:0 },
      { strokeDasharray:'.10 .90', strokeDashoffset:'-.12', opacity:.6, offset:.22 },
      { strokeDasharray:'.14 .86', strokeDashoffset:'-.54', opacity:.55, offset:.52 },
      { strokeDasharray:'0 1', strokeDashoffset:-1, opacity:0 }
    ], { duration:1850, easing:'linear' });
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) trailAnimation.cancel();
    plane.addEventListener('animationend', event => {
      if (event.target !== plane) return;
      trailSvg.remove();
      plane.remove();
    });
  });
}

const contactStub = document.querySelector('.contact-stub');
contactStub?.addEventListener('click', () => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  contactStub.animate([
    { transform:'none', opacity:1 },
    { transform:'translate(6px, 7px) rotate(-7deg)', opacity:0, offset:.5 },
    { transform:'none', opacity:0, offset:.65 },
    { transform:'none', opacity:1 }
  ], { duration:560, easing:'ease-out' });
});

document.querySelectorAll('.copy-email').forEach(button => {
  button.hidden = false;
  const status = button.nextElementSibling;
  let reset;
  button.addEventListener('click', async () => {
    clearTimeout(reset);
    try {
      await navigator.clipboard.writeText(button.dataset.address);
      button.classList.add('is-copied');
      status.textContent = 'Email address copied.';
    } catch {
      const range = document.createRange();
      const address = button.previousElementSibling || button.previousSibling;
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.classList.remove('is-copied');
      button.title = 'Address selected. Copy manually.';
      status.textContent = 'Select and copy the email address.';
    }
    reset = setTimeout(() => {
      button.classList.remove('is-copied');
      button.title = 'Copy email address';
      status.textContent = '';
    }, 2200);
  });
});
