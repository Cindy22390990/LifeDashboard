import { useEffect, useState } from 'react';

/**
 * 回傳延遲更新的 value：value 停止變動 delayMs 毫秒後才會更新。
 * 初始值立即採用；unmount 或 value 再變動時會清除尚未觸發的計時器。
 */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedValue(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}
