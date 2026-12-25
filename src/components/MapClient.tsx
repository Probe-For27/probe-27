'use client';

import { useState } from 'react';
import { HOSTELS, VENUE_MAP_URLS } from '@/lib/probe-data';

export interface CampusLocation {
  name: string;
  cat: 'adm' | 'edu' | 'mkt' | 'hlt' | 'host' | 'rec';
  desc: string;
  /** Paste the Google Maps Share -> Embed a map URL (`https://www.google.com/maps/embed?pb=...`) */
  embedUrl: string;
  /** Optional direct Google Maps link for the "Open in Maps" button */
  mapsLink?: string;
}

/** Default map shown before a specific place is selected. Replace with your preferred campus embed URL if needed. */
const DEFAULT_CAMPUS_EMBED_URL = 'https://www.google.com/maps?q=NIT+Tiruchirappalli&output=embed';

const hostelEmbed = (name: string) =>
  [...HOSTELS.boys, ...HOSTELS.girls].find((h) => h.name === name)?.embedUrl || '';

const hostelLink = (name: string) => {
  const link = [...HOSTELS.boys, ...HOSTELS.girls].find((h) => h.name === name)?.mapsLink || '';
  return link && !link.includes('/maps/embed') ? link : '';
};

/**
 * Campus locations shown on /map.
 * Add or update each location's `embedUrl` with its Google Maps embed link.
 * 
 */


export const CAMPUS_LOCATIONS: CampusLocation[] = [
  // Admin
  { name: 'Main Gate', cat: 'adm', desc: 'Entry and exit with a security desk', embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.709341844709!2d78.81073327540959!3d10.756869489390272!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8d48c8059d85%3A0x1a868fb4a5a73a10!2sNITT%20Main%20Gate!5e0!3m2!1sen!2sin!4v1798190432712!5m2!1sen!2sin" },
  // { name: 'PR Desk', cat: 'adm', desc: 'Visitor and event enquiries', embedUrl: '' },
  { name: 'Admin Block', cat: 'adm', desc: 'Administrative offices', embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d244.98021153354847!2d78.81366895918939!3d10.758866499900819!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8d4bcef90fc3%3A0xd5bea6378546c46a!2sOffice%20Of%20The%20Deans%20NIT%20TRICHY!5e0!3m2!1sen!2sin!4v1798190601970!5m2!1sen!2sin" },

  // Academic & Venues (already wired from probe-data.ts)
  {
    name: 'EEE Auditorium',
    cat: 'edu',
    desc: 'Talks and guest lectures venue',
    embedUrl: VENUE_MAP_URLS['EEE Auditorium'] || '',
  },
  {
    name: 'Orion Lecture Hall Complex',
    cat: 'edu',
    desc: 'Lecture halls (G1, G2, G3, G7, G9)',
    embedUrl: VENUE_MAP_URLS['Orion G7'] || '',
  },
  {
    name: 'Golden Jubilee Convention Hall (GJCH)',
    cat: 'edu',
    desc: 'Conferences, guest lectures and ceremonies',
    embedUrl: VENUE_MAP_URLS['GJCH Hall 1'] || '',
  },
  {
    name: 'Third I',
    cat: 'edu',
    desc: 'Lotus Lab, Violet Lab and workshops venue',
    embedUrl: VENUE_MAP_URLS['Third I'] || '',
  },
  { name: 'Dept of ECE (SJB)', cat: 'edu', desc: 'Classes and labs. PROBE is hosted here', embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d459.9949473160116!2d78.8164787929961!3d10.761060320616206!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8d4749957a4b%3A0xfc796e03e3a25f39!2sDepartment%20of%20Electronics%20and%20Communication%20Engineering!5e0!3m2!1sen!2sin!4v1798191190470!5m2!1sen!2sin" },
  { name: 'Barn Hall', cat: 'edu', desc: 'Gatherings and events', embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1012.9352076354788!2d78.81309619829311!3d10.759701536661332!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8d629caf2fbb%3A0x165282096ce1668f!2sBarn%20Hall!5e0!3m2!1sen!2sin!4v1798191243167!5m2!1sen!2sin" },

  // Market & services
  { name: 'Food Stalls', cat: 'mkt', desc: 'Snacks, meals and chai', embedUrl: 'https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d1044.0047401129866!2d78.81315937300249!3d10.758855756801836!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sin!4v1798190694871!5m2!1sen!2sin' },
  { name: '2K Market', cat: 'mkt', desc: 'Shops and eateries', embedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d276.48569084674006!2d78.81908185120228!3d10.761027134446723!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8dd4b55820c9%3A0x2110d32406abaaa!2s2K%20Market!5e0!3m2!1sen!2sin!4v1798190739519!5m2!1sen!2sin' },
  { name: 'SBI ATM', cat: 'mkt', desc: 'Cash machine', embedUrl: 'https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d244.97865627547296!2d78.81895177946215!3d10.760780602180892!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sin!4v1798190794772!5m2!1sen!2sin' },
  { name: 'SBI Bank & ATM', cat: 'mkt', desc: 'Bank branch and ATM', embedUrl: 'https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d244.97865627547296!2d78.81895177946215!3d10.760780602180892!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sin!4v1798190794772!5m2!1sen!2sin' },

  // Health
  { name: 'Hospital', cat: 'hlt', desc: 'Campus hospital', embedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1292.5947086518006!2d78.81866215824755!3d10.762164729979563!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8d46e4b3652b%3A0x6c57ee566378d2d7!2sNITT%20Hospital!5e0!3m2!1sen!2sin!4v1798190845402!5m2!1sen!2sin' },

  // Hostels (already wired from probe-data.ts)
  {
    name: 'Aquamarine A Hostel',
    cat: 'host',
    desc: 'Boys hostel',
    embedUrl: hostelEmbed('Aquamarine A'),
    mapsLink: hostelLink('Aquamarine A'),
  },
  { name: 'Aquamarine B Hostel', cat: 'host', desc: 'Boys hostel', embedUrl: hostelEmbed('Aquamarine A'), },
  { name: 'Beryl Hostel', cat: 'host', desc: 'Student hostel', embedUrl: '' },
  {
    name: 'Zircon A Hostel',
    cat: 'host',
    desc: 'Boys hostel',
    embedUrl: hostelEmbed('Zircon A'),
    mapsLink: hostelLink('Zircon A'),
  },
  {
    name: 'Zircon B Hostel',
    cat: 'host',
    desc: 'Boys hostel',
    embedUrl: hostelEmbed('Zircon B'),
    mapsLink: hostelLink('Zircon B'),
  },
  {
    name: 'Zircon C Hostel',
    cat: 'host',
    desc: 'Boys hostel',
    embedUrl: hostelEmbed('Zircon C'),
    mapsLink: hostelLink('Zircon C'),
  },
  {
    name: 'Opal Hostel',
    cat: 'host',
    desc: 'Girls hostel (Opal A, B, E, F)',
    embedUrl: hostelEmbed('Opal A'),
    mapsLink: hostelLink('Opal A'),
  },

  // Recreation & landmarks
  { name: 'NSO Ground', cat: 'rec', desc: 'Sports ground', embedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d540.1793282189487!2d78.8142212958284!3d10.757482509069643!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8d3f9a54233d%3A0x4742f0b9fc8c7006!2sNSO%20Ground%2C%20NITT!5e0!3m2!1sen!2sin!4v1798190917451!5m2!1sen!2sin' },
  { name: 'Opal Park', cat: 'rec', desc: 'Park for walks and jogging', embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1067.518866859367!2d78.81968488808818!3d10.759423741441545!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8d0045688ae7%3A0xfe67b05bbabc866c!2sChildren's%20Park%20NIT!5e0!3m2!1sen!2sin!4v1798190964533!5m2!1sen!2sin" },
  { name: 'Tunnel', cat: 'rec', desc: 'Pedestrian underpass between blocks', embedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d410.81417222782034!2d78.81872849479572!3d10.758274237131063!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baa8d0045688ae7%3A0xfe67b05bbabc866c!2sChildren's%20Park%20NIT!5e0!3m2!1sen!2sin!4v1798191079604!5m2!1sen!2sin" },
];

const CATS: [string, string, string][] = [
  ['all', 'All places', '#ffffff'],
  ['adm', 'Admin', '#5b6aa8'],
  ['edu', 'Academic', '#3253dc'],
  ['mkt', 'Market & services', '#e07b39'],
  ['hlt', 'Health', '#e0476b'],
  ['host', 'Hostels', '#7c5cdc'],
  ['rec', 'Pond, ground, park & tunnel', '#1f9d8a'],
];
const CC = Object.fromEntries(CATS.map((c) => [c[0], c[2]]));
const CN = Object.fromEntries(CATS.map((c) => [c[0], c[1]]));

const MAP_CSS = `
.mchips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}
.mchips button{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--line);background:none;color:var(--white);border-radius:99px;padding:7px 14px;font:600 14px Figtree,sans-serif;cursor:pointer;transition:background .2s,border-color .2s}
.mchips button:hover{border-color:var(--q2)}
.mchips button.on{background:var(--q);border-color:var(--q)}
.mchips i{width:9px;height:9px;border-radius:50%;background:var(--pc,#fff)}
.mapwrap{display:grid;grid-template-columns:minmax(0,1.75fr) minmax(270px,1fr);gap:16px;align-items:start}
.mapcard,.lg{border:1px solid var(--line);border-radius:26px;background:var(--ink)}
.mapcard{padding:14px;position:relative;overflow:hidden}
.sv{position:relative;border-radius:16px;overflow:hidden;background:rgba(5,11,36,.75);height:min(74vh,640px);min-height:380px;display:grid;place-items:center}
.sv iframe{display:block;width:100%;height:100%;border:0}
.sv-empty{padding:36px 24px;text-align:center;color:#aeb7d6;max-width:420px}
.sv-empty h4{margin:0 0 8px;color:#fff;font:700 20px Syne,sans-serif}
.sv-empty p{margin:0 0 18px;font-size:14.5px;line-height:1.5}
.info{display:flex;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;gap:12px 16px;margin:14px 4px 2px;font:500 15px Figtree,sans-serif}
.info-main{min-width:0;flex:1}
.info-top{display:flex;align-items:center;flex-wrap:wrap;gap:8px 10px;margin-bottom:4px}
.info h4{font:700 20px Syne,sans-serif;margin:0;letter-spacing:-.01em}
.bd{display:inline-block;padding:3px 10px;border-radius:99px;font:600 12.5px Figtree,sans-serif;color:#fff;background:var(--pc,var(--q))}
.info .m2{color:var(--mute);font-size:14.5px;line-height:1.45}
.info-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.lg{padding:12px;max-height:min(78vh,740px);overflow:auto}
.lg h3{font-size:22px;margin:8px 10px 10px}
.lg ol{list-style:none;padding:0;margin:0;display:grid;gap:2px}
.lg li.hide{display:none}
.lg button{display:flex;align-items:center;gap:10px;width:100%;text-align:left;background:none;border:0;color:var(--white);padding:10px 12px;border-radius:12px;font:500 14.5px/1.3 Figtree,sans-serif;cursor:pointer;transition:background .2s}
.lg button:hover,.lg button.on{background:rgba(50,83,220,.3)}
.lg button i{flex:none;width:9px;height:9px;border-radius:50%;background:var(--pc,#fff)}
.lg button span{flex:1;min-width:0}
.lg button small{flex:none;font:600 11px/1 Figtree,sans-serif;color:#8ea4ff;padding:4px 8px;border:1px solid rgba(111,139,255,.35);border-radius:99px}
@media(max-width:900px){.mapwrap{grid-template-columns:1fr}.lg{max-height:none}.sv{height:min(62vh,460px);min-height:320px}}
`;

function buildMapsSearchUrl(loc: CampusLocation): string {
  if (loc.mapsLink) return loc.mapsLink;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${loc.name.replace(/ \(.*\)/, '')} NIT Tiruchirappalli`
  )}`;
}

export function MapClient() {
  const [filt, setFilt] = useState('all');
  const [selectedName, setSelectedName] = useState<string | null>(null);

  const selected = selectedName
    ? CAMPUS_LOCATIONS.find((l) => l.name === selectedName) || null
    : null;

  const activeEmbedUrl = selected ? selected.embedUrl.trim() : DEFAULT_CAMPUS_EMBED_URL;
  const externalLink = selected
    ? buildMapsSearchUrl(selected)
    : 'https://www.google.com/maps/search/?api=1&query=NIT+Tiruchirappalli';

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: MAP_CSS }} />
      <h1 className="sr">Campus map</h1>
      <section className="pg">
        <div className="wrap">
          <h2 className="rv">Campus Map</h2>
          <p className="sub rv">
            Pick a place from the list to view its exact Google Maps location right here.
          </p>
          <div className="mchips rv" id="chips">
            {CATS.map(([k, l, col]) => (
              <button
                key={k}
                type="button"
                className={filt === k ? 'on' : ''}
                onClick={() => setFilt(k)}
              >
                <i style={{ '--pc': col } as React.CSSProperties} />
                {l}
              </button>
            ))}
          </div>
          <div className="mapwrap rv">
            <div className="mapcard" id="mc">
              <div className="sv" id="sv">
                {activeEmbedUrl ? (
                  <iframe
                    key={activeEmbedUrl}
                    src={activeEmbedUrl}
                    title={selected ? `Map for ${selected.name}` : 'NIT Tiruchirappalli Campus Map'}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                ) : (
                  <div className="sv-empty">
                    <h4>{selected?.name}</h4>
                    <p>
                      Embed link hasn&apos;t been added for this location yet. You can open it directly in Google Maps for now.
                    </p>
                    <a
                      className="btn sm"
                      href={externalLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Open in Google Maps ↗
                    </a>
                  </div>
                )}
              </div>

              <div className="info" id="info" aria-live="polite">
                <div className="info-main">
                  {selected ? (
                    <>
                      <div className="info-top">
                        <h4>{selected.name}</h4>
                        <span
                          className="bd"
                          style={{ '--pc': CC[selected.cat] } as React.CSSProperties}
                        >
                          {CN[selected.cat]}
                        </span>
                      </div>
                      <div className="m2">{selected.desc}</div>
                    </>
                  ) : (
                    <>
                      <div className="info-top">
                        <h4>NIT Tiruchirappalli Campus</h4>
                      </div>
                      <div className="m2">Select any location from the list to zoom directly to it.</div>
                    </>
                  )}
                </div>
                <div className="info-actions">
                  {selected && (
                    <button
                      type="button"
                      className="btn sm ghost"
                      onClick={() => setSelectedName(null)}
                    >
                      Full campus
                    </button>
                  )}
                  {/* <a
                    className="btn sm"
                    href={externalLink}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Open in Maps ↗
                  </a> */}
                </div>
              </div>
            </div>

            <div className="lg">
              <h3>Places</h3>
              <ol id="lg">
                {CAMPUS_LOCATIONS.map((loc) => {
                  const hide = filt !== 'all' && loc.cat !== filt;
                  const active = selectedName === loc.name;
                  return (
                    <li key={loc.name} className={hide ? 'hide' : undefined}>
                      <button
                        type="button"
                        className={active ? 'on' : ''}
                        style={{ '--pc': CC[loc.cat] } as React.CSSProperties}
                        onClick={() => setSelectedName(loc.name)}
                      >
                        <i aria-hidden="true" />
                        <span>{loc.name}</span>
                        {loc.embedUrl.trim() && <small>Pin</small>}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
