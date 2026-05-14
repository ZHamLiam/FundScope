interface NewsItem {
  title: string;
  source: string;
  url: string;
  publishedAt: string;
}

export async function fetchNews(sector: string): Promise<NewsItem[]> {
  const apiKey = process.env.NEWS_API_KEY;
  if (!apiKey) return [];

  const query = encodeURIComponent(`${sector} stock market`);
  const url = `https://newsapi.org/v2/everything?q=${query}&pageSize=10&language=en&apiKey=${apiKey}`;

  try {
    const res = await fetch(url);
    const json = await res.json();
    return (json.articles ?? []).map((a: { title: string; source: { name: string }; url: string; publishedAt: string }) => ({
      title: a.title,
      source: a.source.name,
      url: a.url,
      publishedAt: a.publishedAt,
    }));
  } catch {
    return [];
  }
}
