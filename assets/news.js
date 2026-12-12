const siteRoot = new URL('../', import.meta.url);

function normalizeDate(value) {
  const match = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(value);
  if (!match || match[1] === '0000') throw new Error('日付は YYYY-MM または YYYY-MM-DD で入力してください。');

  const day = match[3] || '01';
  const date = new Date(`${match[1]}-${match[2]}-${day}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== `${match[1]}-${match[2]}-${day}`) {
    throw new Error('存在する日付を入力してください。');
  }
  return value;
}

function normalizeLink(value) {
  if (!value) return '';
  let url;
  try {
    url = new URL(value, siteRoot);
  } catch {
    throw new Error('リンクの形式を確認してください。');
  }

  const external = /^https:\/\//i.test(value) && url.protocol === 'https:' && !url.username && !url.password;
  const internal = !/^(?:[a-z][a-z\d+.-]*:|[\\/])/i.test(value)
    && url.origin === siteRoot.origin && url.pathname.startsWith(siteRoot.pathname);
  if (external || internal) return value;

  throw new Error('リンクにはサイト内の相対パスか https:// から始まるURLを入力してください。');
}

export function normalizeNews(entries) {
  if (!Array.isArray(entries)) throw new Error('お知らせのファイルは配列である必要があります。');

  return entries.map((entry, index) => {
    try {
      if (!entry || typeof entry.title !== 'string' || !entry.title.trim()) {
        throw new Error('タイトルを入力してください。');
      }
      if (typeof entry.date !== 'string') throw new Error('日付を入力してください。');
      if (entry.url !== undefined && typeof entry.url !== 'string') throw new Error('リンクを確認してください。');

      const date = normalizeDate(entry.date.trim());
      const title = entry.title.trim();
      const url = normalizeLink(entry.url?.trim());
      return url ? { date, title, url } : { date, title };
    } catch (error) {
      throw new Error(`${index + 1}件目　${error.message}`);
    }
  }).sort((left, right) => right.date.localeCompare(left.date));
}

export async function loadNews() {
  const response = await fetch(new URL('data/news.json', siteRoot), { cache: 'no-cache' });
  if (!response.ok) throw new Error(`お知らせを読み込めませんでした（${response.status}）。`);
  return normalizeNews(await response.json());
}

export function renderNews(list, entries) {
  const rows = entries.map(({ date, title, url }) => {
    const row = document.createElement('li');
    row.className = 'news-item';

    const time = document.createElement('time');
    time.dateTime = date;
    time.textContent = date.replaceAll('-', '.');

    const label = document.createElement(url ? 'a' : 'span');
    if (url) label.href = new URL(url, siteRoot);
    label.textContent = title;
    row.append(time, label);
    return row;
  });

  list.replaceChildren(...rows);
  list.hidden = rows.length === 0;
}
