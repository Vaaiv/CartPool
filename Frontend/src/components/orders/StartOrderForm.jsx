import { useState } from 'react'
import GroupForm from '../groups/GroupForm.jsx'
import TextField from '../auth/TextField.jsx'

// Shown when the cart has no open order.
function StartOrderForm({ onStart }) {
  const [name, setName] = useState('')

  return (
    <div className="mt-8 max-w-xl">
      <GroupForm
        title="Start an order"
        text="Everyone in this cart gets a notification to add their items."
        buttonText="Start and notify everyone"
        className="bg-basket"
        onSend={() => onStart(name)}
      >
        <TextField
          id="order-name"
          label="Order name"
          placeholder="Weekend groceries"
          value={name}
          setValue={setName}
          maxLength={50}
          autoComplete="off"
        />
      </GroupForm>
    </div>
  )
}

export default StartOrderForm
