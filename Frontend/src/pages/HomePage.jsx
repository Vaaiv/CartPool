import { Link } from 'react-router'
import BasketArt from '../components/landing/BasketArt.jsx'
import BillExample from '../components/landing/BillExample.jsx'
import SpeedLines from '../components/landing/SpeedLines.jsx'

const STEPS = [
  { title: 'Fill one cart', text: 'Everyone adds what they need. Each item keeps the name of who added it.' },
  { title: 'Reach $35 together', text: 'Small orders add up to free delivery, and a bar shows how close you are.' },
  { title: 'Split it fairly', text: 'Order on Walmart, then see what each person owes, tax included.' },
]

function StartButton({ isLoggedIn, text }) {
  return (
    <Link
      to={isLoggedIn ? '/carts' : '/signup'}
      className="inline-block rounded-full sm:self-start lg:self-end bg-white px-12 py-4 text-center text-lg font-semibold text-ink hover:bg-basket focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-basket"
    >
      {isLoggedIn ? 'Go to my carts' : text}
    </Link>
  )
}

function HomePage({ isLoggedIn }) {
  return (
    <main className="overflow-x-clip bg-ink text-white">
      {/* svh is the height you can really see on a phone, without the address bar. */}
      <section className="relative flex min-h-svh flex-col justify-between overflow-hidden bg-brand p-6 sm:p-10">
        <SpeedLines />
        <BasketArt className="motion-safe:animate-slide-in absolute top-14 left-1/2 w-[min(125%,56svh)] max-w-none -translate-x-1/2 lg:top-1/2 lg:right-[-5%] lg:left-auto lg:w-[min(68%,125vh)] lg:translate-x-0 lg:-translate-y-1/2" />
        {/* On small screens the headline can sit on the basket, so darken the bottom. */}
        <div className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-ink to-transparent lg:hidden" />

        <div className="relative flex items-center justify-between">
          <p className="font-display text-3xl">CartPool</p>
          {!isLoggedIn && (
            <Link
              to="/login"
              className="rounded-full bg-ink px-6 py-2 font-semibold hover:bg-white hover:text-ink"
            >
              Log in
            </Link>
          )}
        </div>

        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <h1 className="font-display text-6xl leading-[1.05] sm:text-7xl xl:text-8xl">
            One cart for
            <br />
            the whole
            <br />
            apartment
          </h1>
          <StartButton isLoggedIn={isLoggedIn} text="Start a cart" />
        </div>
      </section>

      <section className="bg-basket px-6 py-20 text-ink sm:px-10 lg:py-28">
        <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-5xl leading-[1.05] sm:text-6xl">
              Shop together.
              <br />
              Pay your part.
            </h2>
            <ol className="mt-10 space-y-7">
              {STEPS.map((step) => (
                <li key={step.title}>
                  <h3 className="font-display text-2xl">{step.title}</h3>
                  <p className="mt-1 max-w-md text-lg">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex justify-center">
            <BillExample />
          </div>
        </div>
      </section>

      <section className="px-6 py-20 sm:px-10 lg:py-28">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-10 lg:flex-row lg:items-end">
          <h2 className="font-display text-5xl leading-[1.05] sm:text-7xl">
            Out of milk?
            <br />
            So is your roommate.
          </h2>
          <StartButton isLoggedIn={isLoggedIn} text="Sign up" />
        </div>
      </section>

      <footer className="border-t border-white/20 px-6 py-8 text-sm text-white/75 sm:px-10">
        CartPool is a student project and is not connected to Walmart.
      </footer>
    </main>
  )
}

export default HomePage
