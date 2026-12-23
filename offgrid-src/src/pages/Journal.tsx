import { useEffect, useRef, useState } from 'react';
import { articles, articleBySlug, type Block } from '../data/articles';
import { productBySlug } from '../data/products';
import { Img } from '../components/Img';
import { Drawing } from '../components/Drawing';
import { href } from '../lib/router';
import { money } from '../lib/bag';
import { noteNo } from './home/NotesTeaser';

export function Journal() {
  return (
    <div className="journal" data-tone="light">
      <header className="journal-head wrap">
        <h1 className="serif journal-title">Field Notes</h1>
        <p className="lead muted">A small journal about going outside with less. Written slowly, published when there is something to say.</p>
      </header>
      <ol className="journal-list wrap" reversed>
        {articles.map((a, i) => (
          <li key={a.slug} className={`entry entry-${i % 2}`}>
            <a href={href(`/field-notes/${a.slug}`)} className="entry-link">
              <Img k={a.cover} alt={a.coverAlt} sizes="(min-width: 900px) 58vw, 100vw" ratio="3 / 2" className="entry-cover" eager={i === 0} />
              <div className="entry-text">
                <p className="small muted">{noteNo(a.no)}, {a.date}</p>
                <h2 className="serif entry-title">{a.title}</h2>
                <p className="lead muted">{a.dek}</p>
                <p className="small"><span className="link ruled">Read, {a.minutes} minutes</span></p>
              </div>
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Body({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => {
        switch (b.t) {
          case 'p':
            return <p key={i} className={i === 0 && /^[A-Za-z]/.test(b.text) ? 'first' : undefined}>{b.text}</p>;
          case 'h':
            return <h2 key={i}>{b.text}</h2>;
          case 'quote':
            return <blockquote key={i}><p>{b.text}</p></blockquote>;
          case 'list':
            return <ul key={i}>{b.items.map((x) => <li key={x}>{x}</li>)}</ul>;
          case 'img':
            return (
              <figure key={i} className={b.wide ? 'wide' : undefined}>
                <Img k={b.k} alt="" sizes="(min-width: 900px) 80vw, 100vw" />
                <figcaption className="small muted">{b.caption}</figcaption>
              </figure>
            );
        }
      })}
    </>
  );
}

export function Article({ slug }: { slug: string }) {
  const a = articleBySlug(slug)!;
  const idx = articles.indexOf(a);
  const next = articles[(idx + 1) % articles.length];
  const product = a.product ? productBySlug(a.product) : undefined;
  const body = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  // A thin rule under the navigation shows how far through the piece you are.
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = body.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight * 0.6;
      setProgress(Math.min(1, Math.max(0, (window.innerHeight * 0.4 - r.top) / Math.max(1, span))));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', on, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); };
  }, [slug]);

  return (
    <article className="article">
      <div className="article-progress" aria-hidden="true" style={{ transform: `scaleX(${progress})` }} />
      <header className="article-cover on-dark" data-tone="dark">
        <Img k={a.cover} alt={a.coverAlt} fill eager sizes="100vw" />
        <div className="article-cover-shade" aria-hidden="true" />
        <div className="article-headline wrap">
          <p className="small">
            <a className="link ruled" href={href('/field-notes')}>Field Notes</a> {noteNo(a.no)}, {a.date}
          </p>
          <h1 className="serif article-title">{a.title}</h1>
        </div>
      </header>
      <div className="article-main wrap" data-tone="light">
        <p className="serif-i article-dek">{a.dek}</p>
        <p className="small muted article-meta">{a.minutes} minute read</p>
        <div ref={body} className="prose">
          <Body blocks={a.body} />
        </div>
        {product && (
          <aside className="article-product">
            <div className="article-product-sheet"><Drawing slug={product.slug} /></div>
            <div>
              <p className="small muted">Mentioned in this note</p>
              <h2 className="pname">{product.name}</h2>
              <p className="muted">{product.purpose}</p>
              <a className="link ruled" href={href(`/equipment/${product.slug}`)}>See {product.name}, {money(product.price)}</a>
            </div>
          </aside>
        )}
      </div>
      <a className="article-next on-dark" href={href(`/field-notes/${next.slug}`)} data-tone="dark">
        <Img k={next.cover} alt="" fill sizes="100vw" />
        <div className="article-cover-shade" aria-hidden="true" />
        <div className="wrap">
          <p className="small">Next, {noteNo(next.no)}</p>
          <p className="serif article-next-title">{next.title}</p>
        </div>
      </a>
    </article>
  );
}
