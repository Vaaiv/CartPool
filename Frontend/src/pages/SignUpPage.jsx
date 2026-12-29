import { useState } from 'react'
import { Link } from 'react-router'
import AuthLayout from '../components/auth/AuthLayout.jsx'
import TextField from '../components/auth/TextField.jsx'
import { signUp } from '../services/authService.js'

function SignUpPage({ setUser }) {
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSending, setIsSending] = useState(false)

  async function handleSignUp() {
    setIsSending(true)
    setErrorMessage('')

    try {
      // Once there is a user, App.jsx moves us to our carts.
      setUser(await signUp(displayName, email, password))
    } catch (error) {
      setErrorMessage(error.message)
      setIsSending(false)
    }
  }

  return (
    <AuthLayout
      title="Sign up"
      buttonText="Create account"
      errorMessage={errorMessage}
      isSending={isSending}
      onSubmit={handleSignUp}
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold underline">
            Log in
          </Link>
        </>
      }
    >
      <TextField
        id="name"
        label="Your name"
        hint="Your roommates will see this name."
        value={displayName}
        setValue={setDisplayName}
        maxLength={50}
        autoComplete="name"
      />
      <TextField
        id="email"
        label="Email"
        type="email"
        value={email}
        setValue={setEmail}
        autoComplete="email"
      />
      <TextField
        id="password"
        label="Password"
        hint="At least 8 characters."
        type="password"
        value={password}
        setValue={setPassword}
        minLength={8}
        maxLength={200}
        autoComplete="new-password"
      />
    </AuthLayout>
  )
}

export default SignUpPage
