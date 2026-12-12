import { loadNews, renderNews } from './news.js';

const list = document.getElementById('news-list');
const status = document.getElementById('news-status');
status.hidden = false;
status.textContent = 'お知らせを読み込んでいます。';

try {
  const entries = await loadNews();
  renderNews(list, entries);
  status.hidden = entries.length > 0;
  status.textContent = entries.length ? '' : '現在、お知らせはありません。';
} catch {
  status.textContent = 'お知らせを読み込めませんでした。時間をおいてページを再読み込みしてください。';
}
