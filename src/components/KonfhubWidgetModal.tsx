'use client';

import { useEffect, useRef } from 'react';
import { extractIframeSrc, prefillKonfhubWidget, type KonfhubPrefill } from '@/lib/konfhub';

export interface KonfhubWidgetTarget {
  title: string;
  /** Raw or already-prefilled KonfHub <iframe> HTML snippet */
  html: string;
  /** Optional text shown beside the open-in-new-tab action */
  note?: string;
  /** Optional prefill details injected into the iframe src */
  prefill?: KonfhubPrefill;
}

interface KonfhubWidgetModalProps {
  target: KonfhubWidgetTarget | null;
  onClose: () => void;
}

export function KonfhubWidgetModal({ target, onClose }: KonfhubWidgetModalProps) {
  const dlgRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dlgRef.current;
    if (!d || !target) return;
    if (!d.open) d.showModal();
    requestAnimationFrame(() => d.classList.add('on'));
  }, [target]);

  const handleClose = () => {
    const d = dlgRef.current;
    if (d) {
      d.classList.remove('on');
      setTimeout(() => {
        if (d.open) d.close();
        onClose();
      }, 250);
    } else {
      onClose();
    }
  };

  if (!target) return null;

  const html = target.prefill ? prefillKonfhubWidget(target.html, target.prefill) : target.html;
  const directUrl = extractIframeSrc(html);

  return (
    <dialog
      ref={dlgRef}
      className="wel reg-dlg"
      aria-labelledby="konfhubRegDlgT"
      onClick={(e) => {
        if (e.target === dlgRef.current) handleClose();
      }}
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
    >
      <button className="wel-x" type="button" aria-label="Close registration" onClick={handleClose}>
        &times;
      </button>
      <h2 id="konfhubRegDlgT">Register · {target.title}</h2>
      <div className="reg-dlg-bar">
        <span>{target.note || 'Slow connection?'}</span>
        {directUrl && (
          <a
            className="btn sm ghost reg-dlg-ext"
            href={directUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleClose}
          >
            Open in new tab
            <svg className="ar" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 17 17 7M8 7h9v9" />
            </svg>
          </a>
        )}
      </div>
      <div className="reg-dlg-body" dangerouslySetInnerHTML={{ __html: html }} />
    </dialog>
  );
}
