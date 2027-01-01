import { PassThrough } from "node:stream";
import { StrictMode } from "react";
import { renderToPipeableStream } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { App } from "./App.tsx";

/** One page as finished HTML. Only the build uses this: see build/site-files.ts. */
export function renderPage(path: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const { pipe } = renderToPipeableStream(
      <StrictMode>
        <StaticRouter location={path}>
          <App />
        </StaticRouter>
      </StrictMode>,
      {
        onError: reject,
        onAllReady() {
          const output = new PassThrough();
          const pieces: Buffer[] = [];
          output.on("data", (piece: Buffer) => pieces.push(piece));
          output.on("end", () => resolve(Buffer.concat(pieces).toString("utf8")));
          pipe(output);
        },
      },
    );
  });
}
