import { useEffect, useState } from 'react';

/** True once `delayMs` has passed since mount. Used to reassure the user on slow requests. */
export function useSlowNetworkNotice(delayMs) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs]);
  return slow;
}
