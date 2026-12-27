/** A held moment in the story that can be paused. It is never a deadline. */
export function createHold() {
  let current: { key: string; left: number; done: () => void } | null = null;
  let startedAt = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let paused = false;

  function run() {
    if (!current || paused) return;
    startedAt = Date.now();
    timer = setTimeout(() => {
      const finished = current;
      current = null;
      finished?.done();
    }, current.left);
  }

  return {
    /** Starting the same moment again leaves it running. */
    start(key: string, ms: number, done: () => void) {
      if (current?.key === key) return;
      clearTimeout(timer);
      current = { key, left: ms, done };
      run();
    },
    cancel() {
      clearTimeout(timer);
      current = null;
    },
    pause() {
      if (paused) return;
      paused = true;
      clearTimeout(timer);
      if (current) current.left -= Date.now() - startedAt;
    },
    resume() {
      if (!paused) return;
      paused = false;
      run();
    },
  };
}
