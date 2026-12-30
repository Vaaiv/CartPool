import { useState } from 'react'
import WalmartWarning from './WalmartWarning.jsx'
import { buildWalmartLink } from '../../services/walmartLink.js'

// In case the Walmart tab was closed or did not load.
// It sends everything, so it shows the warning first.
function SendAgain({ items }) {
  const [isWarningOpen, setIsWarningOpen] = useState(false)

  function handleContinue() {
    setIsWarningOpen(false)
    window.open(buildWalmartLink(items.filter((item) => !item.isMissing)), '_blank', 'noreferrer')
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsWarningOpen(true)}
        className="text-brand underline"
      >
        Send all items to Walmart again
      </button>
      {isWarningOpen && (
        <WalmartWarning isAgain onContinue={handleContinue} onClose={() => setIsWarningOpen(false)} />
      )}
    </>
  )
}

export default SendAgain
