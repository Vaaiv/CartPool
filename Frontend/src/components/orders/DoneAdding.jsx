import PersonName from '../PersonName.jsx'
import { useAction } from '../../hooks/useAction.js'
import { setDone } from '../../services/orderService.js'
import { getPersonStatus, isLeftOut } from '../../utils/orderPeople.js'

// Shows who is done adding items, with a button to say it yourself.
// Without any items the same button means "Nothing for me, thanks".
function DoneAdding({ groupId, order, onChange }) {
  const { isBusy, errorMessage, run } = useAction()
  const me = order.people.find((person) => person.isMe)
  const amILeftOut = isLeftOut(me, order)

  let buttonText = "I'm done adding"
  if (amILeftOut) {
    buttonText = 'I want to add something'
  } else if (me.isDone) {
    buttonText = 'I want to add more'
  } else if (!me.hasItems && !order.isStarter) {
    buttonText = 'Nothing for me, thanks'
  }

  // While Walmart is open, only people with time left can still add.
  // Without items there is nothing left to say then.
  const hasButton = order.canAdd && !(order.isSent && amILeftOut)

  function handleClick() {
    run(async () => {
      try {
        await setDone(groupId, order.id, !me.isDone)
      } finally {
        onChange()
      }
    })
  }

  return (
    <section
      aria-label="Who is done adding"
      className="card mt-4 flex flex-wrap items-center justify-between gap-5 p-5 sm:px-6"
    >
      <ul className="flex flex-wrap gap-x-8 gap-y-3">
        {order.people.map((person) => (
          <li key={person.userId}>
            <PersonName
              name={person.name}
              note={getPersonStatus(person, order)}
              isMe={person.isDone && !isLeftOut(person, order)}
            />
          </li>
        ))}
      </ul>

      {amILeftOut && (
        <p className="w-full text-muted sm:order-last">
          You are not in this order, so you don't pay for anything.
        </p>
      )}

      {hasButton && (
        <div>
          <button
            type="button"
            disabled={isBusy}
            onClick={handleClick}
            className={'button ' + (me.isDone || !me.hasItems ? 'button-quiet' : 'button-main')}
          >
            {buttonText}
          </button>
          <p role="alert" className="mt-2 font-semibold text-red-700 empty:hidden">
            {errorMessage}
          </p>
        </div>
      )}
    </section>
  )
}

export default DoneAdding
