export function Header() {
  return (
    <header className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 shrink-0">
      <svg
        viewBox="0 0 32 32"
        className="h-7 w-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      >
        <circle cx="16" cy="16" r="14" className="text-zinc-500" />
        <line x1="10" y1="10" x2="22" y2="22" className="text-red-500" />
        <line x1="22" y1="10" x2="10" y2="22" className="text-red-500" />
      </svg>
      <span className="text-base font-semibold tracking-tight text-white">
        HamisX
      </span>
    </header>
  );
}
