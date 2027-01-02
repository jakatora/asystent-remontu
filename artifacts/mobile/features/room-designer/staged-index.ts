// Shared between synchronous calculations and the visible search. Each call to
// next() builds a small batch. No query, pasted link or project is stored here.
export function stagedIndex<T>(start: () => Generator<void, T>) {
  let complete: { value: T } | undefined;
  let pending: Generator<void, T> | undefined;
  function step() {
    if (complete) return true;
    try {
      pending ??= start();
      const result = pending.next();
      if (result.done) {
        complete = { value: result.value };
        pending = undefined;
      }
      return result.done === true;
    } catch (error) {
      pending = undefined;
      throw error;
    }
  }
  return {
    step,
    ready: () => !!complete,
    read() {
      while (!complete) step();
      return complete.value;
    },
  };
}

type Stage = Pick<ReturnType<typeof stagedIndex>, 'step' | 'ready'>;

// Release the JS thread between batches for typing and scrolling. Stopping a
// screen's timer preserves the work for the next search without leaving a job.
export function prepareIndexes(stages: readonly Stage[], done: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  const resume = () => {
    const until = performance.now() + 8;
    for (const stage of stages) {
      while (!stage.ready()) {
        stage.step();
        if (performance.now() >= until) {
          timer = setTimeout(resume, 0);
          return;
        }
      }
    }
    done();
  };
  timer = setTimeout(resume, 0);
  return () => clearTimeout(timer);
}
