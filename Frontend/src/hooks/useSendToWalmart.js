import { sendNewItems } from '../services/checkService.js'
import { buildWalmartLink } from '../services/walmartLink.js'
import { useAction } from './useAction.js'

// Opens Walmart with the items that are not in the Walmart cart yet.
export function useSendToWalmart(groupId, orderId, onChange) {
  const { isBusy, errorMessage, setErrorMessage, run } = useAction()

  function send() {
    // Open the tab during the click itself. After waiting for the server,
    // the browser would block it as a pop-up.
    const newTab = window.open('', '_blank')
    if (!newTab) {
      setErrorMessage('Your browser blocked the new tab. Allow pop-ups and try again.')
      return
    }

    run(async () => {
      try {
        const items = await sendNewItems(groupId, orderId)
        newTab.location.href = buildWalmartLink(items)
      } catch (error) {
        newTab.close()
        throw error
      } finally {
        onChange()
      }
    })
  }

  return { isBusy, errorMessage, send }
}
