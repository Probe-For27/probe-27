'use client';

import { useCallback, useEffect, useState } from 'react';
import type { WebhookEvent } from '@/lib/webhook-store';

export default function WebhookTestPage() {
  const [events, setEvents] = useState<WebhookEvent[]>([]);
  const [paused, setPaused] = useState(false);
  const [copied, setCopied] = useState(false);
  const [webhookUrl, setWebhookUrl] = useState('/api/webhook');
  const [error, setError] = useState('');

  useEffect(() => {
    setWebhookUrl(`${window.location.origin}/api/webhook`);
  }, []);

  const fetchLogs = useCallback(async () => {
    try {
      const res = await fetch('/api/webhook/logs', { cache: 'no-store' });
      const data = await res.json();
      if (data?.ok) {
        setEvents(data.events || []);
        setError('');
      }
    } catch {
      setError('Failed to fetch webhook logs.');
    }
  }, []);

  useEffect(() => {
    fetchLogs();
    if (paused) return;
    const id = setInterval(fetchLogs, 2000);
    return () => clearInterval(id);
  }, [fetchLogs, paused]);

  const handleClear = async () => {
    await fetch('/api/webhook/logs', { method: 'DELETE' });
    setEvents([]);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(webhookUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard failure
    }
  };

  return (
    <section className="pg" style={{ minHeight: '100vh', paddingTop: 120, paddingBottom: 80 }}>
      <div className="wrap" style={{ maxWidth: 1000 }}>
        <h2>Webhook Test Receiver</h2>
        <p className="sub" style={{ marginBottom: 24 }}>
          Send any HTTP request (POST, GET, PUT, PATCH, DELETE) to the endpoint below. Received payloads appear both here and in your server terminal.
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 12,
            padding: '14px 18px',
            borderRadius: 14,
            border: '1px solid var(--line, rgba(185,198,255,.2))',
            background: 'rgba(10,18,54,.75)',
            marginBottom: 24,
          }}
        >
          <code style={{ flex: 1, minWidth: 220, color: '#cfe0ff', fontSize: 14, wordBreak: 'break-all' }}>
            {webhookUrl}
          </code>
          <button type="button" className="btn sm" onClick={handleCopy}>
            {copied ? 'Copied!' : 'Copy URL'}
          </button>
          <button type="button" className="btn sm ghost" onClick={() => setPaused((p) => !p)}>
            {paused ? 'Resume' : 'Pause'}
          </button>
          <button type="button" className="btn sm ghost" onClick={fetchLogs}>
            Refresh
          </button>
          <button type="button" className="btn sm ghost" onClick={handleClear}>
            Clear ({events.length})
          </button>
        </div>

        {error && (
          <p style={{ color: '#ff9db0', marginBottom: 16 }} role="alert">
            {error}
          </p>
        )}

        {events.length === 0 ? (
          <div
            style={{
              padding: 36,
              borderRadius: 16,
              border: '1px dashed var(--line, rgba(185,198,255,.25))',
              textAlign: 'center',
              color: '#aeb7d6',
            }}
          >
            Waiting for webhook requests… ({paused ? 'paused' : 'auto-refreshing every 2s'})
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            {events.map((ev) => (
              <article
                key={ev.id}
                style={{
                  padding: 20,
                  borderRadius: 16,
                  border: '1px solid var(--line, rgba(185,198,255,.2))',
                  background: 'rgba(10,18,54,.82)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    marginBottom: 14,
                    paddingBottom: 10,
                    borderBottom: '1px solid rgba(185,198,255,.12)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span
                      style={{
                        padding: '3px 10px',
                        borderRadius: 999,
                        background: 'rgba(50,83,220,.3)',
                        border: '1px solid rgba(111,139,255,.45)',
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: 12,
                      }}
                    >
                      {ev.method}
                    </span>
                    <code style={{ color: '#dce6ff', fontSize: 13 }}>{ev.url}</code>
                  </div>
                  <span style={{ color: '#aeb7d6', fontSize: 12.5 }}>
                    {new Date(ev.receivedAt).toLocaleString()}
                  </span>
                </div>

                {Object.keys(ev.query).length > 0 && (
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ color: '#8ea2ff', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                      QUERY PARAMS
                    </div>
                    <pre
                      style={{
                        margin: 0,
                        padding: 12,
                        borderRadius: 10,
                        background: 'rgba(0,0,0,.35)',
                        color: '#e5edff',
                        fontSize: 12.5,
                        overflowX: 'auto',
                      }}
                    >
                      {JSON.stringify(ev.query, null, 2)}
                    </pre>
                  </div>
                )}

                <div style={{ marginBottom: 12 }}>
                  <div style={{ color: '#8ea2ff', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                    BODY
                  </div>
                  <pre
                    style={{
                      margin: 0,
                      padding: 12,
                      borderRadius: 10,
                      background: 'rgba(0,0,0,.35)',
                      color: '#b8ffda',
                      fontSize: 12.5,
                      overflowX: 'auto',
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                    }}
                  >
                    {ev.body !== null && ev.body !== ''
                      ? typeof ev.body === 'string'
                        ? ev.body
                        : JSON.stringify(ev.body, null, 2)
                      : '(empty body)'}
                  </pre>
                </div>

                <details>
                  <summary style={{ cursor: 'pointer', color: '#8ea2ff', fontSize: 12, fontWeight: 700 }}>
                    HEADERS ({Object.keys(ev.headers).length})
                  </summary>
                  <pre
                    style={{
                      margin: '8px 0 0',
                      padding: 12,
                      borderRadius: 10,
                      background: 'rgba(0,0,0,.35)',
                      color: '#cbd5f5',
                      fontSize: 12,
                      overflowX: 'auto',
                    }}
                  >
                    {JSON.stringify(ev.headers, null, 2)}
                  </pre>
                </details>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
