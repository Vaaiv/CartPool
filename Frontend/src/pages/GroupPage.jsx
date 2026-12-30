import { useState } from 'react'
import { Link, useParams } from 'react-router'
import CartPage from './CartPage.jsx'
import PageMessage from '../components/PageMessage.jsx'
import { usePolledData } from '../hooks/usePolledData.js'
import { addItem, changeItem, removeItem } from '../services/itemService.js'
import { cancelOrder, startOrder } from '../services/orderService.js'

// The number in the address decides which cart we show: /carts/5 gives groupId "5".
// The key makes React start fresh when we go straight from one cart to another.
function GroupPage() {
  const { groupId } = useParams()
  return <GroupContent key={groupId} groupId={groupId} />
}

// Loads one cart and passes it to CartPage, together with everything
// a user can do with it.
function GroupContent({ groupId }) {
  const { data, errorMessage, reload } = usePolledData(
    '/api/groups/' + encodeURIComponent(groupId),
  )
  const [itemError, setItemError] = useState('')

  // Once the cart is on the screen, a failed check doesn't hide it.
  if (!data && errorMessage !== '') {
    return (
      <PageMessage>
        <p role="alert">{errorMessage}</p>
        <Link to="/carts" className="mt-4 inline-block underline">
          All my carts
        </Link>
      </PageMessage>
    )
  }

  if (!data) {
    return <PageMessage>Loading...</PageMessage>
  }

  const group = data.group
  const order = group.order

  async function handleStartOrder(name) {
    await startOrder(group.id, name)
    reload()
  }

  async function handleCancelOrder() {
    await cancelOrder(group.id, order.id)
    reload()
  }

  // The server saves the change first. Then we load the cart again,
  // so the page always shows what is really in the database.
  async function saveItemChange(sendChange) {
    setItemError('')
    try {
      await sendChange()
    } catch (error) {
      setItemError(error.message)
    }
    reload()
  }

  return (
    <CartPage
      group={group}
      itemError={itemError}
      addToCart={(product) => saveItemChange(() => addItem(group.id, order.id, product))}
      changeQuantity={(itemId, change) =>
        saveItemChange(() => changeItem(group.id, order.id, itemId, change))
      }
      removeFromCart={(itemId) =>
        saveItemChange(() => removeItem(group.id, order.id, itemId))
      }
      onStartOrder={handleStartOrder}
      onCancelOrder={handleCancelOrder}
      onChange={reload}
    />
  )
}

export default GroupPage
