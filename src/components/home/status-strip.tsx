export function StatusStrip() {
  return (
    <div className="flex min-h-11 items-center justify-center gap-3 px-4 py-3 text-label font-medium uppercase sm:gap-4 sm:px-5">
      <span aria-hidden="true" className="size-2 shrink-0 bg-primary" />
      {/* Wraps instead of truncating, so the whole warning stays readable on
          narrow screens; the slashes are decoration and drop out there. */}
      <span className="min-w-0 text-center text-balance">
        <span aria-hidden="true" className="hidden sm:inline">
          ///{" "}
        </span>
        Warning: This is an alpha build in development
        <span aria-hidden="true" className="hidden sm:inline">
          {" "}
          ///
        </span>
      </span>
      <span aria-hidden="true" className="size-2 shrink-0 bg-primary" />
    </div>
  );
}
