'use client';

import { AVATARS, avatarIndexForEmail } from '@/lib/probe-data';

export function Avatar({
  email,
  index,
  size = '',
}: {
  email?: string;
  index?: number | null;
  size?: '' | 'lg';
}) {
  const i = typeof index === 'number' && AVATARS[index] ? index : avatarIndexForEmail(email || '');
  const av = AVATARS[i];
  return (
    <span
      className={`av${size ? ' ' + size : ''}`}
      style={{ background: `linear-gradient(135deg,${av.c[0]},${av.c[1]})` }}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        stroke="#fff"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: av.p }}
      />
    </span>
  );
}
