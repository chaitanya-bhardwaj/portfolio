import {collectMerged} from './github-merged.js';

const list = document.querySelector('[data-oss-list]');
const profileStatus = document.querySelector('.stats-status');
const ossStatus = document.querySelector('.oss-status');
const refreshAfter = 60 * 60 * 1000;
const date = value => new Intl.DateTimeFormat('en', {dateStyle: 'medium', timeZone: 'UTC'}).format(new Date(value));

async function github(path) {
  const response = await fetch('https://api.github.com/' + path, {
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error('GitHub unavailable');
  return response.json();
}

async function readProfile() {
  const profile = await github('users/chaitanya-bhardwaj');
  return {repos: profile.public_repos, updatedAt: new Date().toISOString()};
}

function setStat(name, value) {
  document.querySelector('[data-stat="' + name + '"]').textContent = value.toLocaleString();
}

function showProfile(data) {
  setStat('repos', data.repos);
  profileStatus.textContent = 'Public repositories checked ' + date(data.updatedAt) + '.';
}

function showOss(data) {
  const rows = data.repos.map(repo => {
    const row = document.createElement('li');
    const link = document.createElement('a');
    link.href = repo.url;
    link.textContent = repo.fullName + ' ↗';
    const detail = document.createElement('span');
    detail.textContent = repo.merged + (repo.merged === 1 ? ' merged PR' : ' merged PRs') + ' · ' + repo.stars.toLocaleString() + ' stars';
    row.append(link, detail);
    return row;
  });
  list.replaceChildren(...rows);
  list.hidden = rows.length === 0;
  setStat('merged', data.merged);
  ossStatus.textContent = (rows.length ? rows.length + ' upstream repositories' : 'No qualifying merged PRs found') +
    ' · Checked ' + date(data.updatedAt) + '.';
}

async function refresh(key, load, valid, show) {
  const storageKey = 'portfolio-github-' + key;
  try {
    const cached = JSON.parse(localStorage.getItem(storageKey));
    if (valid(cached) && Date.parse(cached.updatedAt) > Date.parse(list.dataset.snapshotDate)) {
      show(cached);
      if (Date.now() - Date.parse(cached.updatedAt) < refreshAfter) return;
    }
  } catch {
    // The rendered snapshot also works without local storage.
  }
  try {
    const data = await load();
    if (!valid(data)) return;
    show(data);
    localStorage.setItem(storageKey, JSON.stringify(data));
  } catch {
    // Keep the dated snapshot if GitHub is temporarily unavailable.
  }
}

function validOss(data) {
  return Number.isInteger(data?.merged) && Array.isArray(data.repos) && data.repos.every(repo =>
    typeof repo.fullName === 'string' && typeof repo.url === 'string' && repo.url.startsWith('https://github.com/') &&
    Number.isInteger(repo.merged) && Number.isInteger(repo.stars));
}

function refreshCounts() {
  void refresh('profile', readProfile, data => Number.isInteger(data?.repos), showProfile);
  void refresh('oss', () => collectMerged(github), validOss, showOss);
}

refreshCounts();
setInterval(() => {
  if (!document.hidden) refreshCounts();
}, refreshAfter);
