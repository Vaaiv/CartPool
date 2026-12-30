import { useEffect, useState } from 'react'

// The server sends the seconds every time the cart is loaded.
// A new key makes the countdown start again from that number.
function TimeLeft({ secondsLeft }) {
  return <Countdown key={secondsLeft} secondsLeft={secondsLeft} />
}

function Countdown({ secondsLeft }) {
  const [endsAt] = useState(() => Date.now() + secondsLeft * 1000)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  const seconds = Math.max(0, Math.round((endsAt - now) / 1000))
  if (seconds === 0) {
    return <span className="font-bold">Time is up</span>
  }
  return (
    <span className="font-bold tabular-nums">
      {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')} left
    </span>
  )
}

export default TimeLeft
