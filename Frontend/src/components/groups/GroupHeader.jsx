import { useState } from 'react'
import { Link } from 'react-router'
import NameTag from '../NameTag.jsx'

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
    <header className="flex flex-wrap items-end justify-between gap-6">
      <div className="min-w-0">
        <Link to="/carts" className="underline">
          All my carts
        </Link>
        <h1 className="mt-2 font-display text-5xl leading-[1.05] wrap-anywhere sm:text-6xl">{group.name}</h1>
        <p className="mt-2">Walmart store {group.storeId}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {group.members.map((member) => (
            <li key={member.id}>
              <NameTag>
                {member.displayName}
                {member.role === 'owner' && ' (owner)'}
              </NameTag>
            </li>
          ))}
        </ul>
      </div>

      <div className="w-full bg-ink p-5 sm:w-auto">
        <p>
          Invite code ({group.members.length} of {group.maxMembers} people joined)
        </p>
        <div className="mt-1 flex items-center justify-between gap-6">
          <span className="font-display text-4xl tracking-wider text-basket">{group.inviteCode}</span>
          <button
            type="button"
            onClick={handleCopy}
            className="pill bg-white px-5 py-2 text-ink hover:bg-basket"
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
