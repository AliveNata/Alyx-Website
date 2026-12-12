import { useEffect, useState } from 'react'

// True only after `active` has stayed true for `ms`. Loading lines use it so a
// fast response never flashes "Loading" for a frame.
export function useDelayedFlag(active, ms = 300) {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    if (!active) { setShown(false); return }
    const t = setTimeout(() => setShown(true), ms)
    return () => clearTimeout(t)
  }, [active, ms])
  return shown
}
