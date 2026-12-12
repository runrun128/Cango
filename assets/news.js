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
        throw new Error('見出しを入力してください。');
      }
      if (typeof entry.date !== 'string') throw new Error('日付を入力してください。');
      if (entry.body !== undefined && typeof entry.body !== 'string') throw new Error('本文を確認してください。');
      if (entry.url !== undefined && typeof entry.url !== 'string') throw new Error('リンクを確認してください。');

      const date = normalizeDate(entry.date.trim());
      const title = entry.title.trim();
      const body = entry.body?.trim();
      const url = normalizeLink(entry.url?.trim());
      return { date, title, ...(body && { body }), ...(url && { url }) };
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
  const rows = entries.map(({ date, title, body, url }) => {
    const row = document.createElement('li');
    row.className = 'news-item';

    const time = document.createElement('time');
    time.dateTime = date;
    time.textContent = date.replaceAll('-', '.');

    const article = document.createElement('article');
    article.className = 'news-article';

    const heading = document.createElement('h3');
    heading.textContent = title;
    article.append(heading);

    if (body) {
      const description = document.createElement('p');
      description.className = 'news-body';
      description.textContent = body;
      article.append(description);
    }

    if (url) {
      const link = document.createElement('a');
      link.href = new URL(url, siteRoot);
      link.textContent = '関連ページへ →';
      link.setAttribute('aria-label', `${title}の関連ページへ`);
      article.append(link);
    }

    row.append(time, article);
    return row;
  });

  list.replaceChildren(...rows);
  list.hidden = rows.length === 0;
}
