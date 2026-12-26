import type { IncomingMessage, ServerResponse } from 'node:http';
export type ApiHandler = (req: IncomingMessage, res: ServerResponse, peer?: unknown) => Promise<void>;
export declare function createApiHandler(ctx: unknown, { trustedHosts }: {
    trustedHosts: string[];
}): ApiHandler;
