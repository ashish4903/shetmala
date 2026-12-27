/** Original illustrations: the logo mark and one picture per produce category. */

export function LogoMark({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <circle cx="24" cy="24" r="24" fill="#1f5130" />
      <path d="M11 27h26l-3 11a3 3 0 0 1-3 2H17a3 3 0 0 1-3-2z" fill="#e8a33d" />
      <path d="M11 27h26" stroke="#fff7e6" strokeWidth="2" strokeLinecap="round" />
      <path d="M24 26c0-8 4-14 11-15-1 8-5 13-11 15z" fill="#7cc46b" />
      <path d="M24 26c-1-6-4-10-10-11 0 6 4 10 10 11z" fill="#a8dc8f" />
      <circle cx="19" cy="24" r="3.4" fill="#d9442b" />
    </svg>
  );
}

const ART = {
  leafy: (
    <>
      <path d="M60 104V58" stroke="#2f6b3a" strokeWidth="4" strokeLinecap="round" />
      <path d="M60 70C40 66 28 50 30 28c18 2 30 16 30 42z" fill="#5fae55" />
      <path d="M60 64c18-4 30-20 28-42-18 2-30 18-28 42z" fill="#7cc46b" />
      <path d="M60 80c-6-18 0-40 0-58 8 16 10 40 0 58z" fill="#3f8f45" />
      <path d="M44 100h32" stroke="#b5651d" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  vegetables: (
    <>
      <path
        d="M52 30c6-8 18-8 22 0"
        stroke="#3f8f45"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M44 36h40l-4 10H48z" fill="#5fae55" />
      <path d="M48 44c-10 20-8 46 16 56 22-6 26-34 16-56z" fill="#6b3d8f" />
      <path
        d="M58 54c-4 12-2 26 6 34"
        stroke="#9a6cc0"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  roots: (
    <>
      <path d="M60 18c-2 10-2 16 0 24 2-8 2-14 0-24z" fill="#5fae55" />
      <path d="M60 40c-24 6-32 30-20 48 8 12 32 12 40 0 12-18 4-42-20-48z" fill="#c76a3a" />
      <path
        d="M60 44c-8 10-10 30 0 46M60 44c8 10 10 30 0 46"
        stroke="#e8a07a"
        strokeWidth="3"
        fill="none"
      />
      <path d="M54 96l6 8 6-8" stroke="#8a4a2a" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
  fruits: (
    <>
      <path d="M62 30c4-8 12-12 20-10-2 8-10 12-20 10z" fill="#5fae55" />
      <path
        d="M60 32c-22 0-34 22-28 44 6 22 32 30 48 16 14-14 10-42-6-54-4-4-9-6-14-6z"
        fill="#f2b233"
      />
      <path
        d="M48 52c-4 10-2 22 6 30"
        stroke="#fbd77a"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M60 32v-8" stroke="#6b4a2a" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
};

const BG = { leafy: '#e3f1da', vegetables: '#efe6f5', roots: '#f8e6da', fruits: '#fdf1d2' };

export function ProduceArt({ category, size = 96 }) {
  return (
    <svg
      className="produce-art"
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="60" cy="62" r="56" fill={BG[category] || '#eee'} />
      {ART[category] || ART.leafy}
    </svg>
  );
}
