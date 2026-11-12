type IconeProps = {
  className?: string;
};

export function IconePlus({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M10 3v14M3 10h14" strokeLinecap="round" />
    </svg>
  );
}

export function IconeBusca({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="8.8" cy="8.8" r="5.3" />
      <path d="M16.5 16.5l-3.6-3.6" strokeLinecap="round" />
    </svg>
  );
}

export function IconeLapis({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path
        d="M12.9 3.6a1.7 1.7 0 0 1 2.4 0l1.1 1.1a1.7 1.7 0 0 1 0 2.4L6.5 16.9l-3.8.9.9-3.8Z"
        strokeLinejoin="round"
      />
      <path d="M11.3 5.2 15 8.9" strokeLinecap="round" />
    </svg>
  );
}

export function IconeLixeira({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 6h12M8 6V4.5h4V6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5.5 6 6.2 16a1 1 0 0 0 1 .9h5.6a1 1 0 0 0 1-1L14.5 6" strokeLinejoin="round" />
      <path d="M8.3 9v5M11.7 9v5" strokeLinecap="round" />
    </svg>
  );
}

export function IconeFechar({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M5 5l10 10M15 5 5 15" strokeLinecap="round" />
    </svg>
  );
}

export function IconeAlerta({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M10 2.5 18 16.5H2Z" strokeLinejoin="round" />
      <path d="M10 8v3.4" strokeLinecap="round" />
      <circle cx="10" cy="14" r="0.15" fill="currentColor" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function IconeSetaEsquerda({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12.5 4.5 6 10l6.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconeSetaDireita({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M7.5 4.5 14 10l-6.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconeChevronBaixo({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4.5 7.5 10 13l5.5-5.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconePlay({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor">
      <path d="M7 4.8v10.4a.8.8 0 0 0 1.22.68l8.2-5.2a.8.8 0 0 0 0-1.36l-8.2-5.2A.8.8 0 0 0 7 4.8Z" />
    </svg>
  );
}

export function IconeVideo({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="2.5" y="4.5" width="10" height="11" rx="1.4" />
      <path d="M12.5 8.2 17 5.6v8.8l-4.5-2.6Z" strokeLinejoin="round" />
    </svg>
  );
}

export function IconeTag({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path
        d="M10.6 2.8H4.6a1.8 1.8 0 0 0-1.8 1.8v6l8.4 8.4a1.4 1.4 0 0 0 2 0l5.6-5.6a1.4 1.4 0 0 0 0-2Z"
        strokeLinejoin="round"
      />
      <circle cx="7.1" cy="7.1" r="1.1" />
    </svg>
  );
}

export function IconeTendencia({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M2.5 14.5 8 9l3.2 3.2 6.3-6.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13.8 5.5h3.7v3.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconeNuvemUpload({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path
        d="M6 15.5h8a3 3 0 0 0 .6-5.94 4 4 0 0 0-7.66-1.7A3.3 3.3 0 0 0 6 15.5Z"
        strokeLinejoin="round"
      />
      <path d="M10 12.5v-5M7.8 9.4 10 7.2l2.2 2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function IconeArquivo({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6 2.5h5.5L15 6v11.5a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1Z" strokeLinejoin="round" />
      <path d="M11.2 2.5V6H15" strokeLinejoin="round" />
    </svg>
  );
}

export function IconeOlho({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M1.8 10S4.8 4.2 10 4.2 18.2 10 18.2 10 15.2 15.8 10 15.8 1.8 10 1.8 10Z" strokeLinejoin="round" />
      <circle cx="10" cy="10" r="2.6" />
    </svg>
  );
}

export function IconeUsuarios({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="7.2" cy="6.5" r="2.3" />
      <path d="M2.8 16c0-2.5 2-4 4.4-4s4.4 1.5 4.4 4" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M12.6 3.3a2.3 2.3 0 0 1 0 4.4M14.6 16c0-2.2-1.6-3.6-3.6-3.95"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconeInfo({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="10" cy="10" r="7.6" />
      <path d="M10 9.2v4.6" strokeLinecap="round" />
      <circle cx="10" cy="6.4" r="0.15" fill="currentColor" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function IconePontos({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="10" cy="10" r="7.2" />
      <circle cx="10" cy="10" r="2.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconeEstrela({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor">
      <path d="M10 2.2l2.4 5 5.4.7-3.9 3.8.9 5.4L10 14.5l-4.8 2.6.9-5.4-3.9-3.8 5.4-.7Z" />
    </svg>
  );
}

export function IconeMedalha({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M7 2.5 4.5 8.2 8 9.6 10 5Z" strokeLinejoin="round" />
      <path d="M13 2.5 15.5 8.2 12 9.6 10 5Z" strokeLinejoin="round" />
      <circle cx="10" cy="13" r="4.3" />
      <path d="M10 10.8v4.4M8.1 13h3.8" strokeLinecap="round" />
    </svg>
  );
}

export function IconeTrofeu({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M6.5 3h7v4.2a3.5 3.5 0 0 1-7 0Z" strokeLinejoin="round" />
      <path d="M6.5 4.2h-2a2 2 0 0 0 2 3.6M13.5 4.2h2a2 2 0 0 1-2 3.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10 10.7v2.6M7.2 17h5.6M8.3 13.3h3.4a1.3 1.3 0 0 1 1.3 1.3v.6H7v-.6a1.3 1.3 0 0 1 1.3-1.3Z" strokeLinejoin="round" />
    </svg>
  );
}

export function IconeOlhoFechado({ className }: IconeProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path
        d="M8.2 4.4A7.6 7.6 0 0 1 10 4.2c5.2 0 8.2 5.8 8.2 5.8a14 14 0 0 1-2.3 3M5.6 5.6C3.1 7.2 1.8 10 1.8 10s3 5.8 8.2 5.8c1.6 0 3-.5 4.2-1.3M8.2 8.2a2.6 2.6 0 0 0 3.6 3.6M2.5 2.5l15 15"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
