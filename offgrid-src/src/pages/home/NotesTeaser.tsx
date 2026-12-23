import { articles } from '../../data/articles';
import { Img } from '../../components/Img';
import { href } from '../../lib/router';

export const noteNo = (n: number) => 'No. ' + String(n).padStart(2, '0');

export function NotesTeaser() {
  const [lead, ...rest] = articles;
  return (
    <section className="notes" data-tone="light" data-snap>
      <div className="wrap">
        <header className="notes-head">
          <h2 className="serif notes-title">Field Notes</h2>
          <p className="lead muted">A small journal about going outside with less. No gear reviews.</p>
          <a className="link ruled" href={href('/field-notes')}>Read all notes</a>
        </header>
        <div className="notes-grid">
          <a className="note note-lead" href={href(`/field-notes/${lead.slug}`)}>
            <Img k={lead.cover} alt={lead.coverAlt} sizes="(min-width: 900px) 60vw, 100vw" className="note-cover" ratio={false} />
            <p className="small muted">{noteNo(lead.no)}, {lead.date}</p>
            <h3 className="serif note-title">{lead.title}</h3>
            <p className="muted note-dek">{lead.dek}</p>
          </a>
          <div className="notes-side">
            {rest.map((a) => (
              <a key={a.slug} className="note" href={href(`/field-notes/${a.slug}`)}>
                <Img k={a.cover} alt={a.coverAlt} sizes="(min-width: 900px) 28vw, 100vw" className="note-cover" ratio={false} />
                <p className="small muted">{noteNo(a.no)}, {a.date}</p>
                <h3 className="serif note-title">{a.title}</h3>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
