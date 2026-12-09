const repos = [
  {
    name: "VortexArena",
    desc: "The game itself, and every alpha build so far.",
  },
  {
    name: "VortexLauncher",
    desc: "Installs the game, checks it downloaded intact, and keeps it current.",
  },
  {
    name: "VortexMaps",
    desc: "Map sources, and the pipeline that compiles them.",
  },
  {
    name: "VortexData",
    desc: "Every texture, model and sound the game loads.",
  },
] as const;

export function RepoList() {
  return (
    // Same 33rem measure as the paragraphs above, so the block lines up with
    // the prose instead of running wider than it.
    <div className="mx-auto mt-[2.8rem] max-w-[33rem] border-t border-graphite pt-6">
      <h2 className="mb-[0.9rem] text-center text-[0.7rem] font-semibold tracking-[0.26em] text-steel uppercase">
        Repositories
      </h2>
      <ul className="grid gap-[0.3rem]">
        {repos.map((repo) => (
          <li key={repo.name}>
            <a
              href={`https://github.com/VortexFPS/${repo.name}`}
              rel="noopener"
              className="block rounded-[7px] border border-transparent px-[0.8rem] py-[0.6rem] transition-[background-color,border-color] duration-120 ease-[ease] hover:border-graphite hover:bg-carbon focus-visible:border-graphite focus-visible:bg-carbon focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ion-cyan"
            >
              <span className="block font-mono text-[0.86rem] font-semibold text-frost">
                {repo.name}
              </span>
              <span className="mt-[0.12rem] block text-[0.84rem] leading-[1.5] text-steel">
                {repo.desc}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
