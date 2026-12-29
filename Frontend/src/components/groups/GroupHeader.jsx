import { useState } from 'react'
import { Link } from 'react-router'

// The top of the cart page: the cart's name, its members and the invite code.
function GroupHeader({ group }) {
  const [copyMessage, setCopyMessage] = useState('')

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(group.inviteCode)
      setCopyMessage('Copied!')
    } catch {
      setCopyMessage('Could not copy. Please select the code instead.')
    }
  }

  return (
    <header className="flex flex-wrap items-end justify-between gap-6 bg-brand p-6 text-white">
      <div className="min-w-0">
        <Link to="/carts" className="underline">
          All my carts
        </Link>
        <h1 className="mt-2 font-display text-5xl leading-[1.05] wrap-anywhere">{group.name}</h1>
        <p className="mt-1">Walmart store {group.storeId}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {group.members.map((member) => (
            <li key={member.id} className="rounded-full bg-ink px-4 py-1 font-semibold wrap-anywhere">
              {member.displayName}
              {member.role === 'owner' && ' (owner)'}
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-basket p-4 text-ink">
        <p className="font-semibold">
          Invite code ({group.members.length} of {group.maxMembers} people joined)
        </p>
        <div className="mt-1 flex items-center gap-4">
          <span className="font-display text-4xl tracking-wider">{group.inviteCode}</span>
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-full bg-ink px-5 py-2 font-semibold text-white"
          >
            Copy
          </button>
        </div>
        <p role="status" className="text-sm">
          {copyMessage}
        </p>
      </div>
    </header>
  )
}

export default GroupHeader
