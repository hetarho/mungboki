/** Keeps the screen on until the returned function is called, where the browser can. */
export function keepScreenAwake(): () => void {
  const wakeLock = 'wakeLock' in navigator ? navigator.wakeLock : undefined
  if (!wakeLock) return () => {}

  let released = false
  let sentinel: WakeLockSentinel | undefined
  // The browser drops the lock whenever the page is hidden, so it is taken again on return.
  const acquire = async () => {
    if (document.visibilityState !== 'visible') return
    try {
      const acquired = await wakeLock.request('screen')
      if (released) await acquired.release()
      else sentinel = acquired
    } catch {
      // Refused, for example on low battery. The owner has been told to keep the screen on.
    }
  }
  const reacquire = () => void acquire()
  document.addEventListener('visibilitychange', reacquire)
  reacquire()

  return () => {
    released = true
    document.removeEventListener('visibilitychange', reacquire)
    void sentinel?.release()
  }
}
