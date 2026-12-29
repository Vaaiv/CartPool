import { useState } from 'react'
import GroupForm from './GroupForm.jsx'
import TextField from '../auth/TextField.jsx'

function MakeCartForm({ onCreate }) {
  const [name, setName] = useState('')
  const [storeId, setStoreId] = useState('')

  return (
    <GroupForm
      title="Make a cart"
      text="You get an invite code for up to 3 roommates."
      buttonText="Make cart"
      className="bg-basket"
      onSend={() => onCreate(name, storeId)}
    >
      <TextField
        id="cart-name"
        label="Cart name"
        placeholder="Flat 302"
        value={name}
        setValue={setName}
        maxLength={50}
        autoComplete="off"
      />
      <TextField
        id="store-id"
        label="Walmart store number"
        hint="Prices and stock come from this store. The number is on your store's page on walmart.com."
        placeholder="2627"
        value={storeId}
        setValue={setStoreId}
        maxLength={5}
        inputMode="numeric"
        pattern="[0-9]{1,5}"
        title="1 to 5 digits, like 2627"
        autoComplete="off"
      />
    </GroupForm>
  )
}

export default MakeCartForm
