// A paper tag with a person's name, like the tags on the landing page basket.
// It shows whose items are whose.
function NameTag({ children, className = 'bg-white text-ink' }) {
  return (
    <span
      className={
        'inline-flex items-center gap-2 py-1 pr-4 pl-4 font-display text-xl wrap-anywhere ' +
        '[clip-path:polygon(14px_0,100%_0,100%_100%,14px_100%,0_50%)] ' +
        className
      }
    >
      {/* The hole in the tag */}
      <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-brand" />
      <span className="min-w-0">{children}</span>
    </span>
  )
}

export default NameTag
