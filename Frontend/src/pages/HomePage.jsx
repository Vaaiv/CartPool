import { Link } from 'react-router'
import CartExample from '../components/landing/CartExample.jsx'
import Logo from '../components/Logo.jsx'

const STEPS = [
  { title: 'Fill one cart', text: 'Everyone adds what they need. Each item keeps the name of who added it.' },
  { title: 'Reach $35 together', text: 'Small orders add up to free delivery, and a bar shows how close you are.' },
  { title: 'Split it fairly', text: 'Order on Walmart, then see what each person owes, tax included.' },
]

// Only things the app really does. Update these if the app changes.
const FACTS = [
  {
    title: 'You pay on Walmart, not here',
    text: 'CartPool never asks for your card or your Walmart password. It fills your Walmart cart, and you check out there.',
  },
  {
    title: 'Everyone sees the same cart',
    text: 'Each item shows who added it, and only that person can change or remove it.',
  },
  {
    title: 'One person places the order',
    text: 'Only the roommate who started the cart can order or cancel it, so it is always clear who is ordering.',
  },
]

function HomePage({ isLoggedIn }) {
  const startLink = isLoggedIn ? '/carts' : '/signup'

  return (
    <main>
      {/* The top: what CartPool is, next to an example of it */}
      <section className="bg-brand px-6 pb-16 text-white sm:px-10 lg:pb-24">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center justify-between py-5">
            <Logo />
            {!isLoggedIn && (
              <Link to="/login" className="button border-white/60 hover:bg-white/15">
                Log in
              </Link>
            )}
          </div>

          <div className="mt-10 grid items-center gap-12 lg:mt-16 lg:grid-cols-2">
            <div>
              <h1 className="text-4xl leading-[1.1] font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                One grocery cart for the whole apartment
              </h1>
              <p className="mt-5 max-w-lg text-lg text-white/90">
                Shop Walmart together, reach free delivery, and see exactly what each roommate owes.
              </p>
              <Link to={startLink} className="button mt-8 bg-white px-7 py-3 text-lg text-brand hover:bg-mint">
                {isLoggedIn ? 'Go to my carts' : 'Start a cart'}
              </Link>
            </div>
            <div className="flex lg:justify-end">
              <CartExample />
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-16 sm:px-10 lg:py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">How it works</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title} className="border-t-2 border-brand pt-5">
                <h3 className="text-xl font-bold">
                  {index + 1}. {step.title}
                </h3>
                <p className="mt-2 text-lg text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y border-line bg-white px-6 py-16 sm:px-10 lg:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_2fr]">
          <h2 className="text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">
            Clear about money, from start to finish
          </h2>
          <dl className="divide-y divide-line">
            {FACTS.map((fact) => (
              <div key={fact.title} className="py-6 first:pt-0 last:pb-0">
                <dt className="text-xl font-bold">{fact.title}</dt>
                <dd className="mt-2 max-w-2xl text-lg text-muted">{fact.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <footer className="px-6 py-8 text-sm text-muted sm:px-10">
        <p className="mx-auto max-w-6xl">
          CartPool is a student project and is not connected to Walmart.
        </p>
      </footer>
    </main>
  )
}

export default HomePage
