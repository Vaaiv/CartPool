import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import OneFieldForm from '../components/groups/OneFieldForm.jsx'
import LogOutButton from '../components/LogOutButton.jsx'
import { createGroup, getGroups, joinGroup } from '../services/groupService.js'

// The first page after logging in: open a cart, make one or join one.
function GroupsPage({ userName, onLogOut }) {
  const [groups, setGroups] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    async function loadGroups() {
      try {
        setGroups(await getGroups())
      } catch (error) {
        setErrorMessage(error.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadGroups()
  }, [])

  async function handleCreate(name) {
    const group = await createGroup(name)
    navigate('/carts/' + group.id)
  }

  async function handleJoin(inviteCode) {
    const group = await joinGroup(inviteCode)
    navigate('/carts/' + group.id)
  }

  let groupArea
  if (isLoading) {
    groupArea = <p>Loading...</p>
  } else if (errorMessage !== '') {
    groupArea = <p role="alert">{errorMessage}</p>
  } else if (groups.length === 0) {
    groupArea = <p className="text-lg">You have no carts yet. Make one, or join a roommate's.</p>
  } else {
    groupArea = (
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((group) => (
          <li key={group.id}>
            <Link
              to={'/carts/' + group.id}
              className="block h-full bg-ink p-6 hover:bg-white hover:text-ink focus-visible:outline-4 focus-visible:outline-basket"
            >
              <span className="block font-display text-3xl wrap-anywhere">{group.name}</span>
              <span className="mt-2 block">
                {group.memberCount} {group.memberCount === 1 ? 'person' : 'people'}
                {group.role === 'owner' && ', you are the owner'}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <main className="min-h-svh bg-brand p-6 text-white sm:p-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link to="/" className="font-display text-3xl">
            CartPool
          </Link>
          <p className="flex flex-wrap items-center gap-4">
            {userName}
            <LogOutButton onLogOut={onLogOut} />
          </p>
        </div>

        <h1 className="mt-12 font-display text-6xl leading-[1.05]">Your carts</h1>
        <div className="mt-6">{groupArea}</div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <OneFieldForm
            title="Make a cart"
            text="You get an invite code to send to your roommates."
            buttonText="Make cart"
            className="bg-basket"
            onSend={handleCreate}
            id="cart-name"
            label="Cart name"
            placeholder="Flat 302"
            maxLength={50}
            autoComplete="off"
          />
          <OneFieldForm
            title="Join a cart"
            text="Ask the roommate who made the cart for its code."
            buttonText="Join cart"
            className="bg-white"
            onSend={handleJoin}
            id="invite-code"
            label="Invite code"
            placeholder="K7P4XM"
            autoComplete="off"
            autoCapitalize="characters"
          />
        </div>
      </div>
    </main>
  )
}

export default GroupsPage
