const LINKS = [["overview", "Overview"], ["activities", "Activities"], ["quizzes", "Quizzes"], ["projects", "Projects"], ["portfolio", "Portfolio"], ["case-studies", "Case studies"]];

export default function Rail() {
  return (
    <nav aria-label="Sections" className="fixed z-20 bottom-0 inset-x-0 md:inset-y-0 md:right-auto md:w-16 bg-pine border-t md:border-t-0 md:border-r border-bone/20">
      <ul className="flex md:flex-col h-full justify-around md:justify-center md:gap-10 px-2 py-3 md:py-0">
        {LINKS.map(([id, label]) => (
          <li key={id}>
            <a href={`#${id}`} className="block font-display text-xs md:text-sm md:[writing-mode:vertical-rl] md:rotate-180 whitespace-nowrap py-1 hover:text-amber focus-visible:text-amber transition-colors">{label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
