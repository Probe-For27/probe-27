'use client';

import { useEffect, useRef, useState } from 'react';

const LM: [string, string, string, string?, number?, string?][] = [
  ['Main Gate', 'adm', 'Entry and exit with a security desk', 'l', 1],
  ['PR Desk', 'adm', 'Visitor and event enquiries', 'l'],
  ['Admin Block', 'adm', 'Administrative offices', 'l'],
  ['EEE Auditorium', 'edu', 'Talks and events venue', 'r', 1],
  ['Barn Hall', 'edu', 'Gatherings and events', 'l'],
  ['Food Stalls', 'mkt', 'Snacks, meals and chai', 'l'],
  ['SBI ATM', 'mkt', 'Cash machine', 'r'],
  ['Orion Lecture Hall Complex', 'edu', 'Lecture halls', 'r'],
  ['Golden Jubilee Conference Hall (GJCH)', 'edu', 'Conferences and ceremonies', 'r'],
  ['Third I', 'edu', 'Campus landmark', 'r'],
  ['Dept of ECE (SJB)', 'edu', 'Classes and labs. PROBE is hosted here', 'l', 1],
  ['2K Market', 'mkt', 'Shops and eateries', 'r', 1],
  ['SBI Bank & ATM', 'mkt', 'Bank branch and ATM', 'r'],
  ['Hospital', 'hlt', 'Campus hospital', 'r', 1],
  ['Beryl Hostel', 'host', 'Student hostel', 'l'],
  ['Zircon A Hostel', 'host', 'Student hostel', 'r'],
  ['Zircon B Hostel', 'host', 'Student hostel', 'r'],
  ['Zircon C Hostel', 'host', 'Student hostel', 'l'],
  ['Aquamarine A Hostel', 'host', 'Student hostel', 'r', 1],
  ['Aquamarine B Hostel', 'host', 'Student hostel', 'r'],
  ['Opal Hostel', 'host', 'Student hostel', 'r', 1],
  ['Pond', 'rec', 'Campus pond', 'r', 1, 'P'],
  ['NSO Ground', 'rec', 'Sports ground', 'r', 1, 'G'],
  ['Opal Park', 'rec', 'Park for walks and jogging', 'r', 1, 'O'],
  ['Tunnel', 'rec', 'Pedestrian underpass between blocks', 'r', 0, 'T'],
];

const FIX: Record<string, [number, number]> = {
  'Main Gate': [78.813324, 10.757309],
  'PR Desk': [78.813018, 10.757841],
  'Admin Block': [78.813279, 10.759569],
  'EEE Auditorium': [78.814721, 10.762582],
  'Barn Hall': [78.813246, 10.760261],
  'Food Stalls': [78.813744, 10.76307],
  'SBI ATM': [78.814128, 10.761084],
  'Orion Lecture Hall Complex': [78.814264, 10.758688],
  'Golden Jubilee Conference Hall (GJCH)': [78.814458, 10.759751],
  'Third I': [78.814972, 10.758642],
  'Dept of ECE (SJB)': [78.814807, 10.75929],
  '2K Market': [78.808348, 10.765407],
  'SBI Bank & ATM': [78.795118, 10.763796],
  Hospital: [78.821829, 10.75343],
  'Beryl Hostel': [78.817486, 10.762628],
  'Zircon A Hostel': [78.817519, 10.765969],
  'Zircon B Hostel': [78.818014, 10.766705],
  'Zircon C Hostel': [78.816832, 10.766657],
  'Aquamarine A Hostel': [78.813658, 10.762845],
};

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
.mapcard{--land:#eaf1fd;--ground:#dbe7fb;--campus:#eef4fe;--road:#ffffff;--roadc:#bfd0f3;--major:#7c9cf0;--water:#8cc4f6;--park:#c4e5ee;--bld:#b6c8f1;--bldl:#8aa3e4;--label:#14307c;--accent:#2f56e0}
.mchips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}
.mchips button{display:inline-flex;align-items:center;gap:8px;border:1px solid var(--line);background:none;color:var(--white);border-radius:99px;padding:7px 14px;font:600 14px Figtree,sans-serif;cursor:pointer;transition:background .2s,border-color .2s}
.mchips button:hover{border-color:var(--q2)}
.mchips button.on{background:var(--q);border-color:var(--q)}
.mchips i{width:9px;height:9px;border-radius:50%;background:var(--pc,#fff)}
.mapwrap{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(260px,1fr);gap:16px;align-items:start}
.mapcard,.lg{border:1px solid var(--line);border-radius:26px;background:var(--ink)}
.mapcard{padding:14px;position:relative;overflow:hidden}
.sv{position:relative;border-radius:16px;overflow:hidden;background:var(--ground);height:min(78vh,720px);min-height:420px}
.maplibregl-ctrl-attrib{font:11px Figtree,sans-serif}
.pin{position:relative;width:28px;height:36px;cursor:pointer;outline:0;transition:opacity .25s}
.pin.dim{opacity:.15;pointer-events:none}
.pin svg{display:block;overflow:visible;filter:drop-shadow(0 2px 2px rgba(20,30,80,.35));transition:transform .2s;transform-origin:50% 100%}
.pin path{fill:var(--pc);stroke:#fff;stroke-width:1.6}
.pin text{font:700 11px Figtree,sans-serif;fill:#fff;text-anchor:middle;pointer-events:none}
.pin:hover svg,.pin:focus-visible svg,.pin.on svg{transform:scale(1.3)}
.pin.on path{stroke:var(--accent);stroke-width:2.2}
.pin .lb{position:absolute;top:4px;white-space:nowrap;font:600 12px Figtree,sans-serif;color:var(--label);text-shadow:0 0 3px #f8f9fe,0 0 3px #f8f9fe,0 0 3px #f8f9fe,0 0 3px #f8f9fe;pointer-events:none;opacity:0;transition:opacity .2s}
.pin.r .lb{left:32px}.pin.l .lb{right:32px}
.pin.always .lb,.pin:hover .lb,.pin:focus-visible .lb,.pin.on .lb{opacity:1}
.pin:hover,.pin.on{z-index:5}
.info{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;align-items:center;margin:12px 4px 0;min-height:70px;font:500 15px Figtree,sans-serif}
.info b{display:inline-grid;place-items:center;min-width:34px;height:34px;padding:0 8px;border-radius:99px;background:var(--pc,var(--q));font:700 14px Syne,sans-serif}
.info h4{font:700 20px Syne,sans-serif;margin:0 0 4px;letter-spacing:-.01em}
.bd{display:inline-block;padding:3px 10px;border-radius:99px;font:600 13px Figtree,sans-serif;color:#fff;background:var(--pc,var(--q))}
.info .m2{grid-column:1/-1;color:var(--mute);font-size:14.5px;line-height:1.45}
.keys{display:flex;flex-wrap:wrap;gap:8px 18px;margin:12px 4px 2px;font-size:14px;color:var(--mute)}
.keys i{display:inline-block;width:18px;height:10px;margin-right:7px;border-radius:3px;vertical-align:middle}
.lg{padding:12px;max-height:640px;overflow:auto}
.lg h3{font-size:22px;margin:8px 10px 10px}
.lg ol{list-style:none;padding:0;display:grid;gap:2px}.lg li.hide{display:none}
.lg button{display:flex;align-items:center;gap:12px;width:100%;text-align:left;background:none;border:0;color:var(--white);padding:9px 10px;border-radius:12px;font:500 15px/1.3 Figtree,sans-serif;cursor:pointer;transition:background .2s}
.lg button:hover,.lg button.on{background:rgba(50,83,220,.3)}
.lg button b{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--pc);color:#fff;font:700 13px Syne,sans-serif}
.lg button span{flex:1}
@media(max-width:900px){.mapwrap{grid-template-columns:1fr}.lg{max-height:none}}
`;

export function MapClient() {
  const [filt, setFilt] = useState('all');
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const mapObjRef = useRef<{ easeTo: (o: unknown) => void } | null>(null);
  const markersRef = useRef<{ el: HTMLElement; c: string; ll: [number, number] | null }[]>([]);

  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js';
    script.async = true;
    script.onload = () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const ml = (window as any).maplibregl;
      if (!ml) return;
      const mc = document.getElementById('mc');
      if (!mc) return;
      const P = (n: string) => getComputedStyle(mc).getPropertyValue('--' + n).trim();
      const inn = (l: string[]) => ['in', ['get', 'class'], ['literal', l]];
      const W = (a: number, b: number) => ['interpolate', ['exponential', 1.5], ['zoom'], 14, a, 20, b];
      const MAJOR = ['motorway', 'trunk', 'primary', 'secondary'];
      const MINOR = ['tertiary', 'minor', 'service', 'busway', 'unclassified'];
      const style = {
        version: 8,
        sources: { o: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } },
        layers: [
          { id: 'bg', type: 'background', paint: { 'background-color': P('ground') } },
          { id: 'campus', type: 'fill', source: 'o', 'source-layer': 'landuse', filter: inn(['school', 'university', 'college']), paint: { 'fill-color': P('campus') } },
          { id: 'grass', type: 'fill', source: 'o', 'source-layer': 'landcover', filter: inn(['grass', 'wood']), paint: { 'fill-color': P('park'), 'fill-opacity': 0.55 } },
          { id: 'park', type: 'fill', source: 'o', 'source-layer': 'park', paint: { 'fill-color': P('park'), 'fill-opacity': 0.8 } },
          { id: 'pitch', type: 'fill', source: 'o', 'source-layer': 'landuse', filter: inn(['pitch', 'stadium']), paint: { 'fill-color': P('park') } },
          { id: 'water', type: 'fill', source: 'o', 'source-layer': 'water', paint: { 'fill-color': P('water') } },
          { id: 'wway', type: 'line', source: 'o', 'source-layer': 'waterway', paint: { 'line-color': P('water'), 'line-width': W(1, 4) } },
          { id: 'rc', type: 'line', source: 'o', 'source-layer': 'transportation', filter: inn([...MAJOR, ...MINOR]), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': P('roadc'), 'line-width': W(3, 16) } },
          { id: 'rp', type: 'line', source: 'o', 'source-layer': 'transportation', filter: inn(['path', 'track', 'pedestrian']), layout: { 'line-cap': 'round' }, paint: { 'line-color': P('roadc'), 'line-width': W(0.8, 2.4), 'line-dasharray': [2, 1.5] } },
          { id: 'rm', type: 'line', source: 'o', 'source-layer': 'transportation', filter: inn(MINOR), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': P('road'), 'line-width': W(2, 13) } },
          { id: 'rj', type: 'line', source: 'o', 'source-layer': 'transportation', filter: inn(MAJOR), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': P('major'), 'line-width': W(2.6, 15) } },
          { id: 'bf', type: 'fill', source: 'o', 'source-layer': 'building', minzoom: 14, paint: { 'fill-color': P('bld') } },
          { id: 'bl', type: 'line', source: 'o', 'source-layer': 'building', minzoom: 15, paint: { 'line-color': P('bldl'), 'line-width': 0.9 } },
        ],
      };

      const map = new ml.Map({
        container: 'sv',
        style,
        center: [78.8165, 10.7627],
        zoom: 16,
        minZoom: 14.5,
        maxZoom: 19.5,
        maxBounds: [[78.79, 10.74], [78.84, 10.78]],
        dragRotate: false,
        pitchWithRotate: false,
        attributionControl: { compact: true },
      });
      map.touchZoomRotate.disableRotation();
      map.addControl(new ml.NavigationControl({ showCompass: false }), 'top-right');
      mapObjRef.current = map;

      const bb = new ml.LngLatBounds();
      let count = 0;
      markersRef.current = LM.map((a, i) => {
        const lab = a[5] || String(i + 1);
        const el = document.createElement('div');
        el.className = `pin ${a[3] || 'r'}${a[4] ? ' always' : ''}`;
        el.tabIndex = 0;
        el.setAttribute('role', 'button');
        el.setAttribute('aria-label', `${lab} ${a[0]}`);
        el.style.setProperty('--pc', CC[a[1]]);
        el.innerHTML = `<svg viewBox="0 0 28 36" width="28" height="36"><path d="M14 35C12 29 3 24 3 13a11 11 0 1 1 22 0c0 11-9 16-11 22z"/><text x="14" y="17">${lab}</text></svg><span class="lb">${a[0].replace(/ \(.*/, '')}</span>`;
        el.addEventListener('click', (ev) => {
          ev.stopPropagation();
          setSelectedIdx(i);
        });
        const ll = FIX[a[0]] || null;
        if (ll) {
          new ml.Marker({ element: el, anchor: 'bottom' }).setLngLat(ll).addTo(map);
          bb.extend(ll);
          count++;
        }
        return { el, c: a[1], ll };
      });
      if (count > 1) map.fitBounds(bb, { padding: 60, maxZoom: 17, duration: 0 });
    };
    document.body.appendChild(script);
    return () => {
      script.remove();
      link.remove();
    };
  }, []);

  useEffect(() => {
    markersRef.current.forEach((m, i) => {
      m.el.classList.toggle('dim', filt !== 'all' && m.c !== filt);
      m.el.classList.toggle('on', selectedIdx === i);
    });
  }, [filt, selectedIdx]);

  const selItem = selectedIdx !== null ? LM[selectedIdx] : null;
  const selLab = selItem ? selItem[5] || String(selectedIdx! + 1) : '';

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: MAP_CSS }} />
      <h1 className="sr">Campus map</h1>
      <section className="pg">
        <div className="wrap">
          <h2 className="rv">Campus Map</h2>
          <p className="sub rv">A map of the campus. Tap a marker or pick a place from the list to see what it is.</p>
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
              <div className="sv" id="sv" />
              <div className="info" id="info" aria-live="polite">
                {selItem ? (
                  <>
                    <b style={{ '--pc': CC[selItem[1]] } as React.CSSProperties}>{selLab}</b>
                    <div>
                      <h4>{selItem[0]}</h4>
                      <span className="bd" style={{ '--pc': CC[selItem[1]] } as React.CSSProperties}>
                        {CN[selItem[1]]}
                      </span>
                    </div>
                    {selItem[2] && <div className="m2">{selItem[2]}</div>}
                  </>
                ) : (
                  <div className="m2">Select a place to see details.</div>
                )}
              </div>
              <div className="keys">
                <span>
                  <i style={{ background: '#8cc4f6' }} />
                  Water
                </span>
                <span>
                  <i style={{ background: '#c4e5ee' }} />
                  Grounds and parks
                </span>
                <span>
                  <i style={{ background: '#b6c8f1' }} />
                  Buildings
                </span>
                <span>
                  <i style={{ background: '#7c9cf0' }} />
                  Main roads
                </span>
              </div>
            </div>
            <div className="lg">
              <h3>Legend</h3>
              <ol id="lg">
                {LM.map((a, i) => {
                  const lab = a[5] || String(i + 1);
                  const hide = filt !== 'all' && a[1] !== filt;
                  return (
                    <li key={a[0]} className={hide ? 'hide' : undefined}>
                      <button
                        type="button"
                        className={selectedIdx === i ? 'on' : ''}
                        style={{ '--pc': CC[a[1]] } as React.CSSProperties}
                        onClick={() => {
                          setSelectedIdx(i);
                          const ll = FIX[a[0]];
                          if (ll && mapObjRef.current) {
                            mapObjRef.current.easeTo({ center: ll, zoom: 17, duration: 700 });
                          }
                        }}
                      >
                        <b>{lab}</b>
                        <span>{a[0]}</span>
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
