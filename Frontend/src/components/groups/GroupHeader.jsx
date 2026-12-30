import { useState } from 'react'
import { Link } from 'react-router'
import PersonName from '../PersonName.jsx'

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
        <Link to="/carts" className="text-brand underline">
          All my carts
        </Link>
        <h1 className="mt-2 text-3xl leading-tight font-bold tracking-tight wrap-anywhere sm:text-4xl">{group.name}</h1>
        <p className="mt-1 text-muted">Walmart store {group.storeId}</p>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
          {group.members.map((member) => (
            <li key={member.id}>
              <PersonName
                name={member.displayName}
                note={member.role === 'owner' ? 'owner' : ''}
              />
            </li>
          ))}
        </ul>
      </div>

      <div className="card w-full p-5 sm:w-auto">
        <p className="text-sm text-muted">
          Invite code ({group.members.length} of {group.maxMembers} people joined)
        </p>
        <div className="mt-1 flex items-center justify-between gap-6">
          <span className="text-2xl font-bold tracking-widest">{group.inviteCode}</span>
          <button
            type="button"
            onClick={handleCopy}
            className="button button-quiet"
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
