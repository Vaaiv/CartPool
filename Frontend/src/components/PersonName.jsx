// A person's name with their first letter in a circle.
// It shows whose items are whose.
function PersonName({ name, note, isMe = false }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2.5">
      <span
        aria-hidden="true"
        className={
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ' +
          (isMe ? 'bg-brand text-white' : 'bg-mint text-brand')
        }
      >
        {name.trim().charAt(0).toUpperCase()}
      </span>
      <span className="min-w-0 font-semibold wrap-anywhere">
        {name}
        {note && <span className="font-normal text-muted"> ({note})</span>}
      </span>
    </span>
  )
}

export default PersonName
