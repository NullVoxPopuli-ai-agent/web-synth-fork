import { buffersOf } from "./buffers.ts";
import { type JobName, type Jobs, run } from "./sound-jobs.ts";

export interface Request {
  name: JobName;
  ask: Jobs[JobName]["ask"];
}

export type Answer = { result: unknown } | { problem: string };

const reply = (answer: Answer, transfer: Transferable[] = []) =>
  self.postMessage(answer, { transfer });

self.onmessage = async ({ data: { name, ask } }: MessageEvent<Request>) => {
  try {
    const result = await run(name, ask);

    reply({ result }, buffersOf(result));
  } catch (error) {
    reply({ problem: error instanceof Error ? error.message : String(error) });
  }
};
