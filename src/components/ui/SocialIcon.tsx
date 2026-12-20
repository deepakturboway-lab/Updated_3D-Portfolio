import BrandIcon from "./BrandIcon";

export function MailIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4 7.5 7.1 5.3a1.5 1.5 0 0 0 1.8 0L20 7.5" />
    </svg>
  );
}

export function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6.6 3.5h2.2l1.3 4-1.8 1.4a12.4 12.4 0 0 0 6.8 6.8l1.4-1.8 4 1.3v2.2a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z" />
    </svg>
  );
}

type SocialProps = { id: string; className?: string };

/** Brand glyph for social ids; hand-drawn glyph for email. */
export default function SocialIcon({ id, className }: SocialProps) {
  if (id === "email") return <MailIcon className={className} />;
  if (id === "phone") return <PhoneIcon className={className} />;
  return <BrandIcon id={id} className={className} />;
}
