import { useState } from 'react'
import { Link } from 'react-router'
import AuthLayout from '../components/auth/AuthLayout.jsx'
import TextField from '../components/auth/TextField.jsx'
import { logIn } from '../services/authService.js'

function LoginPage({ setUser }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSending, setIsSending] = useState(false)

  async function handleLogIn() {
    setIsSending(true)
    setErrorMessage('')

    try {
      // Once there is a user, App.jsx moves us to our carts.
      setUser(await logIn(email, password))
    } catch (error) {
      setErrorMessage(error.message)
      setIsSending(false)
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      buttonText="Log in"
      errorMessage={errorMessage}
      isSending={isSending}
      onSubmit={handleLogIn}
      footer={
        <>
          New here?{' '}
          <Link to="/signup" className="font-semibold underline">
            Sign up
          </Link>
        </>
      }
    >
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
        type="password"
        value={password}
        setValue={setPassword}
        autoComplete="current-password"
      />
    </AuthLayout>
  )
}

export default LoginPage
