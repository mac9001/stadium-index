function label(url: string): string {
  const { hostname, pathname } = new URL(url);
  const host = hostname.replace(/^www\./, '');
  if (host === 'en.wikipedia.org') return `Wikipedia: ${decodeURIComponent(pathname.slice(6)).replaceAll('_', ' ')}`;
  return host;
}

export function SourceList({ urls }: { urls: string[] }) {
  return (
    <p className="muted">
      Sources:{' '}
      {urls.map((url, i) => (
        <span key={url}>
          {i > 0 && ', '}
          <a href={url} target="_blank" rel="noreferrer">
            {label(url)}
          </a>
        </span>
      ))}
    </p>
  );
}
