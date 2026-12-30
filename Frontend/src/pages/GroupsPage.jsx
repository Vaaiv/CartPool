import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import CartTile from '../components/groups/CartTile.jsx'
import JoinCartForm from '../components/groups/JoinCartForm.jsx'
import MakeCartForm from '../components/groups/MakeCartForm.jsx'
import { createGroup, getGroups, joinGroup } from '../services/groupService.js'

// The first page after logging in: open a cart, make one or join one.
function GroupsPage() {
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

  async function handleCreate(name, storeId) {
    const group = await createGroup(name, storeId)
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
      <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-1">
        {groups.map((group) => (
          <li key={group.id}>
            <CartTile group={group} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <main className="min-h-svh bg-brand p-6 text-white sm:p-10">
      {/* On a big screen: your carts on the left, the two forms in the middle.
          On a phone they go under each other. */}
      <div className="mx-auto grid max-w-7xl items-start gap-12 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <section aria-labelledby="your-carts">
          <h1 id="your-carts" className="font-display text-5xl leading-[1.05]">
            Your carts
          </h1>
          <div className="mt-6">{groupArea}</div>
        </section>

        <div className="grid items-start gap-6 md:grid-cols-2">
          <MakeCartForm onCreate={handleCreate} />
          <JoinCartForm onJoin={handleJoin} />
        </div>
      </div>
    </main>
  )
}

export default GroupsPage
