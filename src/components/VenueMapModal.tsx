'use client';

import { useEffect, useRef } from 'react';

export interface VenueMapTarget {
  title: string;
  venue: string;
  url: string;
  /** Optional direct Google Maps link for the "Open in Maps" button */
  mapsLink?: string;
}

interface VenueMapModalProps {
  target: VenueMapTarget | null;
  onClose: () => void;
}

export function VenueMapModal({ target, onClose }: VenueMapModalProps) {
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

  const mapsSearchUrl =
    target.mapsLink ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${target.venue.split(' - ')[0]} NIT Tiruchirappalli`
    )}`;

  return (
    <dialog
      ref={dlgRef}
      className="wel reg-dlg"
      aria-labelledby="venueMapDlgT"
      onClick={(e) => {
        if (e.target === dlgRef.current) handleClose();
      }}
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
    >
      <button className="wel-x" type="button" aria-label="Close map" onClick={handleClose}>
        &times;
      </button>
      <h2 id="venueMapDlgT">{target.venue}</h2>
      {/* <div className="reg-dlg-bar">
        <span>{target.title}</span>
        <a
          className="btn sm ghost reg-dlg-ext"
          href={mapsSearchUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open in Maps
          <svg className="ar" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
        </a>
      </div> */}
      <div className="reg-dlg-body">
        {target.url ? (
          <iframe
            src={target.url}
            title={`Map for ${target.venue}`}
            width="600"
            height="450"
            style={{ border: 0, width: '100%', height: 420 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <div className="map-empty">
            Map embed link will be added soon. Use <strong>Open in Maps</strong> above to view directions.
          </div>
        )}
      </div>
    </dialog>
  );
}
