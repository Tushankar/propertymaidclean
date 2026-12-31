/**
 * Saves changes one at a time, shortly after typing stops.
 * A newer change to the same thing replaces the one still waiting.
 */
type Task = () => Promise<boolean>;

export function createSaveQueue(delay = 600) {
  const waiting = new Map<string, { task: Task; timer: ReturnType<typeof setTimeout> }>();
  let chain: Promise<void> = Promise.resolve();
  let running = 0;
  let failures = 0;

  function start(key: string) {
    const item = waiting.get(key);
    if (!item) return;
    clearTimeout(item.timer);
    waiting.delete(key);
    running += 1;
    chain = chain.then(async () => {
      try {
        if (!(await item.task())) failures += 1;
      } catch {
        failures += 1;
      }
      running -= 1;
    });
  }

  return {
    push(key: string, task: Task) {
      clearTimeout(waiting.get(key)?.timer);
      waiting.set(key, { task, timer: setTimeout(() => start(key), delay) });
    },
    /** Saves everything now. False if any of it failed. */
    async flush(): Promise<boolean> {
      const before = failures;
      [...waiting.keys()].forEach(start);
      await chain;
      return failures === before;
    },
    idle: () => waiting.size === 0 && running === 0,
  };
}
