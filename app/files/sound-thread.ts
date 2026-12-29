import SoundWorker from "./sound-worker.ts?worker";

import type { JobName, Jobs } from "./sound-jobs.ts";
import type { Answer, Request } from "./sound-worker.ts";

interface Waiting {
  request: Request;
  signal: AbortSignal | undefined;
  resolve: (result: unknown) => void;
  reject: (reason: unknown) => void;
}

let worker: Worker | undefined;
let current: Waiting | undefined;
let queue: Waiting[] = [];

function finish(settle: (job: Waiting) => void) {
  const job = current;

  current = undefined;
  if (job) settle(job);
  next();
}

function start() {
  const started = new SoundWorker();

  started.onmessage = ({ data }: MessageEvent<Answer>) =>
    finish(({ resolve, reject }) => {
      if ("result" in data) resolve(data.result);
      else reject(new Error(data.problem));
    });

  started.onerror = ({ message }) => {
    // the next job tries it with a new one
    started.terminate();
    worker = undefined;
    finish(({ reject }) => reject(new Error(message || "The thread for sounds stopped")));
  };

  return started;
}

/** One at a time, so that a job that nobody waits for anymore never starts */
function next() {
  while (!current) {
    const job = queue.shift();

    if (!job) return;

    if (job.signal?.aborted) {
      job.reject(job.signal.reason);
      continue;
    }

    current = job;
    worker ??= start();
    // what is asked for is a copy, because the page can still need it
    worker.postMessage(job.request);
  }
}

/** Runs a job on a thread of its own, so that the page does not wait for it */
export function onSoundThread<Name extends JobName>(
  name: Name,
  ask: Jobs[Name]["ask"],
  signal?: AbortSignal,
) {
  return new Promise<Jobs[Name]["answer"]>((resolve, reject) => {
    queue = [
      ...queue,
      {
        request: { name, ask },
        signal,
        resolve: (result) => resolve(result as Jobs[Name]["answer"]),
        reject,
      },
    ];
    next();
  });
}
