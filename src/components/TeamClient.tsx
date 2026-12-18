'use client';

import { useEffect, useState } from 'react';

const IC: Record<string, string> = {
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  mega: '<path d="M3 11v3a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="10" y="10" width="4" height="4"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
  pen: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.5 7.2L3 21l1.8-6.5A8 8 0 1 1 21 12z"/>',
  cam: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  shield: '<path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/>',
  down: '<path d="M6 9l6 6 6-6"/>',
};

const PHOTO_OVERRIDE: Record<string, string> = {
  'Dr. R Pandeeswari': '/images/team/pandi.jpg',
  'Dr. P Sudharsan': '/images/team/sudharsan.jpg',
  'Dr. R Thilagavathy': '/images/team/thilagavathy.jpg',
  'Boda Sathwik': '/images/team/sathwik.jpg',
  'Bolla Sai Prudhvi': '/images/team/prudhvi.jpg',
  'S Rakshana': '/images/team/rakshana.jpg',
  'Hari Nitish N': '/images/team/nitish.jpg',
  'Shreeya Karnati': '/images/team/shreeya.jpg',
  'Dhnush Narayan': '/images/team/dhnush.jpg',
  'Chintakayala Vamsi': '/images/team/vamsich.jpg',
  'Gunvanth Veerendra K': '/images/team/veerendra.jpg',
  'Adapa Abhiram': '/images/team/adapa.jpg',
  'Sarabu Harshitha': '/images/team/harshitha.jpg',
  'Teella Vamsi': '/images/team/vamsit.jpg',
  'Deepak Tej Reddy S': '/images/team/deepak.jpg',
  'Santhosh Kumar': '/images/team/santhosh.jpg',
  'Shiveshwar R': '/images/team/shivesh.jpg',
  'Smruti Akash J': '/images/team/smruti.jpg',
  'Vishal N': '/images/team/vishal.jpg',
  'Suhas T M': '/images/team/suhas.jpg',
  'Mahalaxmi K': '/images/team/mahalaxmi.jpg',
  'Mohit A': '/images/team/mohit.jpg',
  'Achyuth Sai Chandra': '/images/team/achyuth.jpg',
  'Divyashree Prabhakran': '/images/team/divya.jpg',
  'Vinay Kiran V': '/images/team/vinay.jpg',
  'Sathvik P': '/images/team/sathvikp.jpg',
  'Harish Vishal': '/images/team/harish.jpg',
  'Chandra Sekhar M': '/images/team/cs.jpg',
  'Sarvesh Kumar S': '/images/team/sarvesh.jpg',
  'Pranava Krishna Reddy': '/images/team/pranava.jpg',
  'Raghava K': '/images/team/raghava.jpg',
  'Sagar M': '/images/team/sagar.jpg',
  'Sangamitra R': '/images/team/sangamitra.jpg',
  'Gokhul M': '/images/team/gokhul.jpg',
  'D Satha Vaahini': '/images/team/satha.jpg',
  'Ashwin R': '/images/team/ashwin.jpg',
  'Tharunish R': '/images/team/tharunish.jpg',
  'Gowtham T': '/images/team/gowtham.jpg',
  'P K N Koushik': '/images/team/koushik.jpg',
  'Devendra Charan B': '/images/team/devendra.jpg',
  'Nandan D': '/images/team/nandan.jpg',
  'Bhavitha M': '/images/team/bhavitha.jpg',
};

const FAC: [string, string][] = [
  ['Dr. R Pandeeswari', 'Head of the Department'],
  ['Dr. P Sudharsan', 'Faculty coordinator'],
  ['Dr. R Thilagavathy', 'Faculty treasurer'],
];

const LEAD: [string, [string, string][][]][] = [
  [
    'Core team',
    [
      [
        ['Boda Sathwik', 'Student chair'],
        ['Bolla Sai Prudhvi', 'Overall coordinator · Boys'],
        ['S Rakshana', 'Overall coordinator · Girls'],
      ],
      [
        ['Chintakayala Vamsi', 'Treasurer'],
        ['Teella Vamsi', 'Organising committee'],
      ],
    ],
  ],
  [
    'Supporting core',
    [
      [
        ['Gunvanth Veerendra K', 'Co-treasurer'],
        ['Deepak Tej Reddy S', 'Organising committee'],
        ['Adapa Abhiram', 'Core'],
        ['Sarabu Harshitha', 'Core'],
      ],
    ],
  ],
  [
    'General secretaries',
    [
      [
        ['Hari Nitish N', 'General secretary'],
        ['Shreeya Karnati', 'General secretary'],
        ['Dhnush Narayan', 'General secretary'],
      ],
    ],
  ],
  [
    'Joint secretaries',
    [
      [
        ['Nandan D', 'Joint secretary'],
        ['Bhavitha M', 'Joint secretary'],
        ['Prateek Yadav', 'Joint secretary'],
      ],
    ],
  ],
];

const TEAMS: [string, string, string[], string[]][] = [
  ['Workshop', 'chip', ['Santhosh Kumar', 'Shiveshwar R', 'Smruti Akash J'], []],
  ['Events', 'trophy', ['Vishal N', 'Suhas T M'], []],
  ['Guest Lectures', 'mic', ['Mahalaxmi K', 'Mohit A'], []],
  ['Marketing', 'mega', ['Achyuth Sai Chandra', 'Divyashree Prabhakran'], []],
  ['Publicity', 'bell', ['Vinay Kiran V', 'Sathvik P'], []],
  ['Public Relations', 'chat', ['Harish Vishal', 'Chandra Sekhar M', 'Sarvesh Kumar S'], []],
  ['Media Relations', 'cam', ['Pranava Krishna Reddy'], []],
  ['Student Relations', 'users', ['Raghava K', 'Sagar M'], []],
  ['Content', 'pen', ['Sangamitra R', 'Gokhul M'], []],
  ['Ambience', 'spark', ['D Satha Vaahini'], []],
  ['Web Operations', 'code', ['Ashwin R'], []],
  ['Quality Assurance', 'shield', ['Tharunish R', 'Gowtham T'], []],
  ['Social Responsibility', 'heart', ['P K N Koushik', 'Devendra Charan B'], []],
];

const initials = (n: string) =>
  n
    .replace(/^Dr\.\s*/, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

const slug = (n: string) => n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

function PersonTile({ name, role }: { name: string; role: string }) {
  const src = PHOTO_OVERRIDE[name] || `/images/team/${slug(name)}.jpg`;
  return (
    <figure className="tm-p">
      <div className="tm-b">
        <span className="tm-i" aria-hidden="true">
          {initials(name)}
        </span>
        <img
          src={src}
          alt={name}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.remove();
          }}
        />
      </div>
      <figcaption>
        <span className="tm-role">{role}</span>
        <b>{name}</b>
      </figcaption>
    </figure>
  );
}

export function TeamClient() {
  const [activeTab, setActiveTab] = useState<'faculty' | 'leadership' | 'teams'>('faculty');
  const [openTeams, setOpenTeams] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const ids: ('faculty' | 'leadership' | 'teams')[] = ['faculty', 'leadership', 'teams'];
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (e.isIntersecting) setActiveTab(e.target.id as 'faculty' | 'leadership' | 'teams');
        });
      },
      { rootMargin: '-30% 0px -60% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const leadCount = LEAD.reduce((s, g) => s + g[1].reduce((a, l) => a + l.length, 0), 0);

  return (
    <>
      <h1 className="sr">The Team</h1>
      <section className="pg tm">
        <div className="wrap">
          <header className="tm-hero rv">
            <h2>The Team</h2>
            <p className="sub">
              Faculty and students who plan, build and run the symposium, from the people who guide it to the teams who make every session happen.
            </p>
          </header>

          <nav className="wk-tabs" aria-label="Team sections">
            <a href="#faculty" className={activeTab === 'faculty' ? 'on' : ''} onClick={() => setActiveTab('faculty')}>
              Faculty<span>{FAC.length}</span>
            </a>
            <a href="#leadership" className={activeTab === 'leadership' ? 'on' : ''} onClick={() => setActiveTab('leadership')}>
              Student leadership<span>{leadCount}</span>
            </a>
            <a href="#teams" className={activeTab === 'teams' ? 'on' : ''} onClick={() => setActiveTab('teams')}>
              Teams<span>{TEAMS.length}</span>
            </a>
          </nav>

          <section className="tm-tier" id="faculty">
            <div className="tm-th rv">
              <h3>Faculty</h3>
              <p>The faculty who guide and support PROBE.</p>
            </div>
            <div className="tm-line" id="tmFac">
              {FAC.map(([n, r]) => (
                <PersonTile key={n} name={n} role={r} />
              ))}
            </div>
          </section>

          <section className="tm-tier" id="leadership">
            <div className="tm-th rv">
              <h3>Student leadership</h3>
              <p>The core committee that runs PROBE from start to finish.</p>
            </div>
            <div id="tmLead">
              {LEAD.map(([group, lines]) => (
                <div key={group} className="tm-lg">
                  <h4>{group}</h4>
                  {lines.map((line, li) => (
                    <div key={li} className="tm-line">
                      {line.map(([n, r]) => (
                        <PersonTile key={n} name={n} role={r} />
                      ))}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </section>

          <section className="tm-tier" id="teams">
            <div className="tm-th rv">
              <h3>Teams</h3>
              <p>Each team owns one part of the symposium.</p>
            </div>
            <div className="tm-trs" id="tmTeams">
              {TEAMS.map(([name, icon, heads, others], i) => {
                const isOpen = Boolean(openTeams[name]);
                return (
                  <article key={name} className="tm-tr">
                    <div className="tm-tn">
                      <i className="of-i">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          dangerouslySetInnerHTML={{ __html: IC[icon] }}
                        />
                      </i>
                      <h4>{name}</h4>
                    </div>
                    <div className="tm-line left tm-heads" hidden={isOpen}>
                      {heads.map((n) => (
                        <PersonTile key={n} name={n} role="Team head" />
                      ))}
                    </div>
                    <div className="tm-mem" id={`tmm${i}`} hidden={!isOpen}>
                      <ul className="tm-names">
                        {heads.map((n) => (
                          <li key={n} className="hd">
                            <b>{n}</b>
                          </li>
                        ))}
                        {others.map((n) => (
                          <li key={n}>{n}</li>
                        ))}
                      </ul>
                      {!others.length && <p className="tm-soon">The rest of this team will be added soon.</p>}
                    </div>
                    <button
                      type="button"
                      className="tm-more"
                      aria-expanded={isOpen}
                      aria-controls={`tmm${i}`}
                      onClick={() => setOpenTeams((prev) => ({ ...prev, [name]: !prev[name] }))}
                    >
                      <span className="tm-lbl">{isOpen ? 'Back to team heads' : 'All team members'}</span>
                      {others.length > 0 && <span className="tm-mc">{heads.length + others.length}</span>}
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        dangerouslySetInnerHTML={{ __html: IC.down }}
                      />
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </section>
    </>
  );
}
