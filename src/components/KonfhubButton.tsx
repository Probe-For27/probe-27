'use client';

import { useEffect, useRef } from 'react';

interface KonfhubButtonProps {
  buttonId: string;
  className?: string;
}

/**
 * Renders KonfHub's embeddable checkout button script:
 * `<script src="https://widget.konfhub.com/widget.js" button_id="..."></script>`
 * Injecting the <script> element via DOM API ensures it executes inside React/Next.js.
 */
export function KonfhubButton({ buttonId, className }: KonfhubButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !buttonId) return;

    container.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://widget.konfhub.com/widget.js';
    script.setAttribute('button_id', buttonId);
    container.appendChild(script);

    return () => {
      container.innerHTML = '';
    };
  }, [buttonId]);

  return <div ref={containerRef} className={className} />;
}
