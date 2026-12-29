import { useState } from 'react'
import GroupForm from './GroupForm.jsx'
import TextField from '../auth/TextField.jsx'

function JoinCartForm({ onJoin }) {
  const [inviteCode, setInviteCode] = useState('')

  return (
    <GroupForm
      title="Join a cart"
      text="Ask the roommate who made the cart for its code."
      buttonText="Join cart"
      className="bg-white"
      onSend={() => onJoin(inviteCode)}
    >
      <TextField
        id="invite-code"
        label="Invite code"
        placeholder="K7P4XM"
        value={inviteCode}
        setValue={setInviteCode}
        autoComplete="off"
        autoCapitalize="characters"
      />
    </GroupForm>
  )
}

export default JoinCartForm
