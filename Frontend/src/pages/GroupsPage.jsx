import { useNavigate } from 'react-router'
import CartTile from '../components/groups/CartTile.jsx'
import JoinCartForm from '../components/groups/JoinCartForm.jsx'
import MakeCartForm from '../components/groups/MakeCartForm.jsx'
import ActiveCarts from '../components/orders/ActiveCarts.jsx'
import { usePolledData } from '../hooks/usePolledData.js'
import { createGroup, joinGroup } from '../services/groupService.js'

// The first page after logging in: open a cart, make one or join one.
function GroupsPage() {
  // Checked again every 10 seconds, so an active cart shows up by itself.
  const { data, errorMessage } = usePolledData('/api/groups')
  const groups = data ? data.groups : []
  const navigate = useNavigate()

  async function handleCreate(name, storeId) {
    const group = await createGroup(name, storeId)
    navigate('/carts/' + group.id)
  }

  async function handleJoin(inviteCode) {
    const group = await joinGroup(inviteCode)
    navigate('/carts/' + group.id)
  }

  let groupArea
  if (!data) {
    groupArea = errorMessage === '' ? <p>Loading...</p> : <p role="alert">{errorMessage}</p>
  } else if (groups.length === 0) {
    groupArea = <p className="text-muted">You have no carts yet. Make one, or join a roommate's.</p>
  } else {
    groupArea = (
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {groups.map((group) => (
          <li key={group.id}>
            <CartTile group={group} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <main className="p-6 sm:p-10">
      <ActiveCarts groups={groups} />

      {/* On a big screen: your carts on the left, the two forms in the middle.
          On a phone they go under each other. */}
      <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[20rem_minmax(0,1fr)]">
        <section aria-labelledby="your-carts">
          <h1 id="your-carts" className="text-3xl font-bold tracking-tight">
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
