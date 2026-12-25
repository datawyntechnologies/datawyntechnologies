import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApp } from '../server.js';

// Prevent stray rejections (e.g. Mongoose background ops) from crashing the
// function instance; route-level errors are already handled by Express.
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection in API function:', reason);
});

// Memoize the app across warm invocations, but reset on failure so a
// transient init error (e.g. MongoDB cold-start timeout) does not poison
// every subsequent request on this instance.
let bundlePromise: Promise<{ app: import('express').Express }> | null = null;

function getApp() {
  if (!bundlePromise) {
    bundlePromise = createApp().catch((err) => {
      bundlePromise = null;
      throw err;
    });
  }
  return bundlePromise;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  try {
    const { app } = await getApp();
    const expressHandler = app as unknown as (
      req: IncomingMessage,
      res: ServerResponse
    ) => void;
    expressHandler(req, res);
  } catch (err) {
    console.error('API handler error:', err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          error: 'Internal server error.',
          detail: err instanceof Error ? err.message : String(err),
        })
      );
    }
  }
}
