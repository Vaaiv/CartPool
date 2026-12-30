import { useEffect, useState } from 'react'
import { getJson } from '../services/api.js'

const CHECK_EVERY_MS = 10 * 1000

// Loads data from our server now, and again every 10 seconds, so changes
// made by roommates show up. Call reload() to load it again straight away.
export function usePolledData(url) {
  const [data, setData] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let isCurrent = true

    async function load() {
      try {
        const newData = await getJson(url)
        // Skip an old answer that arrives after a reload.
        if (isCurrent) {
          setData(newData)
          setErrorMessage('')
        }
      } catch (error) {
        if (isCurrent) {
          setErrorMessage(error.message)
        }
      }
    }

    // Phones pause a page while you use another app. When you come back,
    // load straight away instead of showing an old cart for some seconds.
    function handleReturn() {
      if (document.visibilityState === 'visible') {
        load()
      }
    }

    load()
    const timer = setInterval(load, CHECK_EVERY_MS)
    document.addEventListener('visibilitychange', handleReturn)
    // The notification box changes the order too, and then tells us with this event.
    window.addEventListener('order-changed', load)
    return () => {
      isCurrent = false
      clearInterval(timer)
      document.removeEventListener('visibilitychange', handleReturn)
      window.removeEventListener('order-changed', load)
    }
  }, [url, reloadCount])

  function reload() {
    // Using the newest count makes two reloads right after each other both work.
    setReloadCount((count) => count + 1)
  }

  return { data, errorMessage, reload }
}
