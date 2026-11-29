import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApp } from '../server';

const bundlePromise = createApp();

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const { app } = await bundlePromise;
  const expressHandler = app as unknown as (
    req: IncomingMessage,
    res: ServerResponse
  ) => void;
  expressHandler(req, res);
}
