import { profile, paper } from '@/content/profile';
import { experience, education, currently } from '@/content/experience';
import { projects } from '@/content/projects';
import { drawers, call, anchor } from '@/content/catalogue';
import ReferenceDesk from '@/components/ReferenceDesk';
import DrawerBar from '@/components/DrawerBar';
import Motion from '@/components/Motion';
import ThemeToggle from '@/components/ThemeToggle';
import CardTilt from '@/components/CardTilt';
import { systemPrompt, bot } from '@/content/bot';

const hostOf = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

function Out({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="out" target="_blank" rel="noopener noreferrer">
      {children}
      <svg aria-hidden="true" viewBox="0 0 12 12" className="out-mark">
        <path d="M4 2.5h5.5V8M9.5 2.5 2.5 9.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      </svg>
    </a>
  );
}

function Drawer({ id, letter, label, children }: { id: string; letter: string; label: string; children: React.ReactNode }) {
  return (
    <section id={id} className="drawer" aria-labelledby={`${id}-h`}>
      <header className="drawer-head">
        <span className="drawer-letter" aria-hidden="true">{letter}</span>
        <h2 id={`${id}-h`}>{label}</h2>
      </header>
      {children}
    </section>
  );
}

function Record({ letter, n, kind, children }: { letter: string; n: number; kind?: string; children: React.ReactNode }) {
  const id = anchor(letter, n);
  return (
    <article id={id} className="record">
      <div className="rail">
        <a href={`#${id}`} className="callno" aria-label={`Record ${call(letter, n)}, link to this record`}>
          {call(letter, n)}
        </a>
        {kind ? <span className="kind">{kind}</span> : null}
      </div>
      <div className="body">{children}</div>
    </article>
  );
}

function SeeAlso({ refs }: { refs?: readonly string[] }) {
  if (!refs?.length) return null;
  return (
    <>
      {refs.map((r, i) => (
        <span key={r}>
          <a href={`#${r.replace('.', '').toLowerCase()}`} className="xref">
            {r}
          </a>
          {i < refs.length - 1 ? ', ' : ''}
        </span>
      ))}
    </>
  );
}

function Fields({ rows }: { rows: [string, React.ReactNode][] }) {
  const shown = rows.filter(([, v]) => v);
  if (!shown.length) return null;
  return (
    <dl className="fields">
      {shown.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function Page() {
  return (
    <>
      <a href="#g" className="skip">Skip to the records</a>

      <header className="masthead">
        <div className="wrap mast-top">
          <span className="mast-site">kirtankunwar.com.np</span>
          <ThemeToggle className="on-front" />
        </div>
        <div className="wrap masthead-grid">
          <div className="mast-tilt">
          <div className="mast-card">
            <div className="mast-card-rail">
              <span className="callno callno-static">K.1</span>
              <span className="kind">{profile.role}</span>
            </div>
            <div className="mast-card-body">
              <h1>
                {profile.name.split(' ').map((w, i) => (
                  <span key={w} className="name-word" style={{ '--i': i } as React.CSSProperties}>
                    {w}
                  </span>
                ))}
              </h1>
              <p className="role">{profile.place}</p>
              <p className="lede">{profile.lede}</p>
              <p className="interests">
                <span>Interested in</span> {profile.interests}
              </p>
              <dl className="fields mast-fields">
                <div>
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${profile.email}`}>{profile.email}</a>
                  </dd>
                </div>
                <div>
                  <dt>Elsewhere</dt>
                  <dd className="mast-links">
                    <Out href={profile.github}>GitHub</Out>
                    <Out href={profile.linkedin}>LinkedIn</Out>
                  </dd>
                </div>
              </dl>
            </div>
            <span className="mast-card-hole" aria-hidden="true" />
            <span className="mast-card-sheen" aria-hidden="true" />
          </div>
          </div>

          <nav className="index" aria-label="Catalogue index">
            <p className="index-title">Catalogue of work</p>
            <ol>
              {drawers.map((d, i) => (
                <li key={d.id} style={{ '--i': i } as React.CSSProperties}>
                  <a href={`#${d.id}`}>
                    <span className="index-letter">{d.letter}</span>
                    <span className="index-label">{d.label}</span>
                    <span className="index-count">{d.count}</span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </header>

      <DrawerBar drawers={drawers.map((d) => ({ id: d.id, letter: d.letter, label: d.label }))} />
      <Motion />
      <CardTilt />

      <main className="wrap">
        <Drawer id="g" letter="G" label="Graphics & systems">
          {projects.map((p, i) => (
            <Record key={p.key} letter="G" n={i + 1} kind={p.kind}>
              <h3>{p.name}</h3>
              <p>{p.blurb}</p>
              <Fields
                rows={[
                  ['Stack', p.stack.join(' · ')],
                  ['Status', p.status],
                  ['Source', p.href ? <Out href={p.href}>{hostOf(p.href)}</Out> : null],
                  ['See also', p.see ? <SeeAlso refs={p.see} /> : null],
                ]}
              />
            </Record>
          ))}
        </Drawer>

        <Drawer id="p" letter="P" label="Publication">
          <Record letter="P" n={1} kind="Journal">
            <h3>{paper.title}</h3>
            <p className="byline">
              {paper.authors.map((a, i) => (
                <span key={a}>
                  {a === profile.name ? <strong>{a}</strong> : a}
                  {i < paper.authors.length - 1 ? ', ' : ''}
                </span>
              ))}
            </p>
            <p>{paper.contribution}</p>
            <p className="quiet">{paper.result}</p>
            <Fields
              rows={[
                ['Venue', `${paper.venue}, ${paper.year}`],
                ['DOI', <Out key="doi" href={paper.doi}>{paper.doi.replace('https://doi.org/', '')}</Out>],
                ['Preprint', <Out key="pre" href={paper.preprint}>{hostOf(paper.preprint)}</Out>],
                ['Code', <Out key="code" href={paper.code}>{hostOf(paper.code)}</Out>],
              ]}
            />
          </Record>
        </Drawer>

        <Drawer id="w" letter="W" label="Work">
          {experience.map((r, i) => (
            <Record key={r.org} letter="W" n={i + 1} kind={r.dates}>
              <h3>
                {r.role}, <span className="org">{r.org}</span>
              </h3>
              {r.lines.length ? (
                <ul className="lines">
                  {r.lines.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              ) : null}
              <Fields rows={[['Stack', r.stack.length ? r.stack.join(' · ') : null], ['Place', r.place]]} />
            </Record>
          ))}
        </Drawer>

        <Drawer id="e" letter="E" label="Education">
          <Record letter="E" n={1} kind={education.dates}>
            <h3>{education.degree}</h3>
            <p>{education.school}</p>
          </Record>
        </Drawer>

        <Drawer id="c" letter="C" label="Currently">
          <Record letter="C" n={1} kind="Open threads">
            <ul className="lines">
              {currently.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            <Fields rows={[['See also', <SeeAlso key="s" refs={['G.3', 'G.4']} />]]} />
          </Record>
        </Drawer>

        <Drawer id="r" letter="R" label="Reference desk">
          <Record letter="R" n={1} kind="Ask me">
            <ReferenceDesk
              system={systemPrompt()}
              modelUrl={bot.modelUrl}
              baseModelId={bot.baseModelId}
              webllm={bot.webllm}
              downloadLabel={bot.downloadLabel}
              email={profile.email}
            />
          </Record>
        </Drawer>
      </main>

      <footer className="colophon">
        <div className="wrap colophon-grid">
          <p className="colophon-kicker">End of catalogue</p>
          <p className="colophon-big">
            Write to me at <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </p>
          <p className="colophon-links">
            <Out href={profile.github}>GitHub</Out>
            <Out href={profile.linkedin}>LinkedIn</Out>
          </p>
          <p className="colophon-note">A static site. The reference desk runs on your own device; nothing you type is sent anywhere.</p>
        </div>
      </footer>
    </>
  );
}
