import { loadNews, normalizeNews, renderNews } from './news.js';

const form = document.getElementById('news-editor');
const entries = document.getElementById('entries');
const template = document.getElementById('entry-template');
const addButton = document.getElementById('add-entry');
const panel = document.getElementById('output-panel');
const preview = document.getElementById('news-preview');
const emptyPreview = document.getElementById('empty-preview');
const output = document.getElementById('news-json');
const status = document.getElementById('editor-status');
const exportStatus = document.getElementById('export-status');

function setStatus(message, error = false) {
  status.textContent = message;
  status.toggleAttribute('data-error', error);
}

function entryFields() {
  return Array.from(entries.children);
}

function updateNumbering() {
  entryFields().forEach((field, index) => {
    field.querySelector('legend').textContent = `お知らせ ${index + 1}`;
  });
}

function markChanged() {
  panel.hidden = true;
  exportStatus.textContent = '';
  setStatus('');
}

function createEntry({ date = '', title = '', body = '', url = '' } = {}) {
  const field = template.content.firstElementChild.cloneNode(true);
  field.querySelector('[name=date]').value = date;
  field.querySelector('[name=title]').value = title;
  field.querySelector('[name=body]').value = body;
  field.querySelector('[name=url]').value = url;

  field.querySelector('[data-remove]').addEventListener('click', () => {
    const nextField = field.nextElementSibling || field.previousElementSibling;
    field.remove();
    updateNumbering();
    markChanged();
    (nextField?.querySelector('[name=date]') || addButton).focus();
  });
  return field;
}

function updatePreview() {
  const values = entryFields().map(field => ({
    date: field.querySelector('[name=date]').value,
    title: field.querySelector('[name=title]').value,
    body: field.querySelector('[name=body]').value,
    url: field.querySelector('[name=url]').value
  }));

  try {
    const normalized = normalizeNews(values);
    renderNews(preview, normalized);
    emptyPreview.hidden = normalized.length > 0;
    output.value = JSON.stringify(normalized, null, 2) + '\n';
    panel.hidden = false;
    setStatus('');
  } catch (error) {
    panel.hidden = true;
    setStatus(error.message, true);
    status.scrollIntoView({ block: 'nearest' });
  }
}

entries.addEventListener('input', markChanged);
addButton.addEventListener('click', () => {
  const field = createEntry();
  entries.prepend(field);
  updateNumbering();
  markChanged();
  field.querySelector('[name=date]').focus();
});
form.addEventListener('submit', event => {
  event.preventDefault();
  updatePreview();
  if (!panel.hidden) document.getElementById('preview-title').scrollIntoView({ block: 'start' });
});

document.getElementById('copy-news').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(output.value);
    exportStatus.textContent = 'JSONをコピーしました。';
  } catch {
    output.focus();
    output.select();
    exportStatus.textContent = 'JSONを選択しました。コピーしてGitHubへ貼り付けてください。';
  }
});

document.getElementById('download-news').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([output.value], { type: 'application/json;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'news.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

try {
  const current = await loadNews();
  current.forEach(entry => entries.append(createEntry(entry)));
  updateNumbering();
  form.hidden = false;
  updatePreview();
} catch {
  setStatus('現在のお知らせを読み込めませんでした。ページを再読み込みするか、GitHubで data/news.json を確認してください。', true);
}
