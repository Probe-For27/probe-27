'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';

interface CertData {
  name: string;
  college: string;
  certs: { item: string; type: 'workshop' | 'event'; released: boolean }[];
}

export function CertificateClient() {
  const { data: session, status } = useSession();
  const [data, setData] = useState<CertData | null>(null);
  const [msg, setMsg] = useState('Loading…');

  useEffect(() => {
    if (status === 'loading') return;
    if (status !== 'authenticated') {
      setMsg('');
      return;
    }
    const want = new URLSearchParams(window.location.search).get('item') || '';
    fetch('/api/certificates')
      .then((r) => r.json())
      .then((j) => {
        if (!j.ok) throw new Error(j.error || '');
        let list = (j.certs || []).filter((c: { released: boolean }) => c.released);
        if (want) list = list.filter((c: { item: string }) => c.item === want);
        if (!list.length) {
          setMsg(want ? 'This certificate is not available yet. It opens after the event is completed.' : 'No certificates are available yet.');
          return;
        }
        setMsg('');
        setData({ name: j.name, college: j.college, certs: list });
        document.title = `PROBE 2027 Certificate - ${j.name}`;
      })
      .catch((e) => setMsg(e.message || 'Could not load your certificate. Please try again.'));
  }, [status]);

  const printCert = () => {
    const ready = document.fonts ? document.fonts.ready : Promise.resolve();
    ready.then(() => setTimeout(() => window.print(), 200));
  };

  return (
    <>
      <link href="/styles/certificate.css" rel="stylesheet" />
      <style>{`
        body{min-height:100vh;padding:24px;color:#f4f6ff;font-family:'Figtree',sans-serif;background:#02051a}
        .tools{max-width:1123px;margin:0 auto 18px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
        .tools a,.tools button{padding:11px 22px;border-radius:99px;font:700 15px 'Figtree',sans-serif;text-decoration:none;cursor:pointer}
        .tools button{border:0;background:#3253dc;color:#fff}
        .tools a{border:1px solid rgba(185,198,255,.3);color:#b9c6ff}
        .tools p{color:#98a4d8;font-size:14px}
        #msg{max-width:1123px;margin:0 auto 18px;color:#b9c6ff}
        #msg a{color:#7de0ff}
        #sheet{display:grid;gap:24px;justify-items:center}
        @media print{.tools,#msg{display:none}body{padding:0}#sheet{display:block}}
      `}</style>
      <div className="tools">
        {data && (
          <button type="button" id="dl" onClick={printCert}>
            Download PDF
          </button>
        )}
        <Link href="/login">Back to my account</Link>
        <p>In the print window choose “Save as PDF”, set margins to None and turn on Background graphics.</p>
      </div>
      {status === 'unauthenticated' && (
        <div id="msg">
          Please <Link href="/login?next=%2Fcertificate">sign in</Link> to see your certificate.
        </div>
      )}
      {msg && <div id="msg">{msg}</div>}
      {data && (
        <div id="sheet">
          {data.certs.map((it) => {
            const k = Math.max(2.2, Math.min(3.8, 70 / Math.max(1, data.name.length)));
            return (
              <main key={it.item} className="cert">
                <div className="logo-l">
                  <img src="/images/nitt-logo.png" alt="" />
                </div>
                <div className="sponsor">
                  <small>TITLE SPONSOR</small>
                  <img src="/images/Qualcomm-Logo.png" alt="Qualcomm" />
                </div>
                <div className="logo-r">
                  <img src="/images/probe-logo.png" alt="PROBE" />
                </div>
                <div className="head">
                  <h1>CERTIFICATE</h1>
                  <h2>OF PARTICIPATION</h2>
                  <div className="presented">Proudly Presented To</div>
                </div>
                <div className="name">
                  <span style={{ '--k': k } as React.CSSProperties}>{data.name}</span>
                </div>
                {data.college && <div className="from">{data.college}</div>}
                <p className="stmt">
                  for participating in <b>{it.item}</b> {it.type}
                  <br />
                  at PROBE’27 held at NIT TRICHY during FEB 4–7, 2027.
                </p>
                <div className="sig a">
                  <div className="l" />
                  <span className="n">Boda Sathwik</span>
                  <b>CHAIRPERSON, ECEA</b>
                </div>
                <img className="y35" src="/images/35logo.png" alt="" />
                <div className="sig b">
                  <div className="l" />
                  <span className="n">Dr. R. Pandeeswari</span>
                  <b>HoD, Dept. of ECE</b>
                </div>
                <p className="auto">This is a computer generated certificate.</p>
              </main>
            );
          })}
        </div>
      )}
    </>
  );
}
