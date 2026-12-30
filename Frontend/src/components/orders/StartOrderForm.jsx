import { useState } from 'react'
import GroupForm from '../groups/GroupForm.jsx'
import TextField from '../auth/TextField.jsx'

// Shown when there is no active cart.
function StartOrderForm({ onStart }) {
  const [name, setName] = useState('')

  return (
    <div className="mt-8 max-w-xl">
      <GroupForm
        title="Start a new cart"
        text="Your roommates get a notification to add their items."
        buttonText="Start and notify everyone"
        className="bg-basket"
        onSend={() => onStart(name)}
      >
        <TextField
          id="order-name"
          label="Name for this cart"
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
