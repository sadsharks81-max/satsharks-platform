import type { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/app-error";
import { isTrustedProxyRequest } from "../utils/client-ip";

// Use on authenticated/content routes. With PROXY_SECRET configured, protected data is available
// through the website's same-origin /api proxy only, not from the public API host directly.
export function requireTrustedProxy(req: Request, _res: Response, next: NextFunction): void {
  if (!isTrustedProxyRequest(req)) throw AppError.forbidden("Open this through the LUE SAT website");
  next();
}

// Student/admin responses can contain licensed questions or personal data. Do not let browsers,
// CDNs or shared proxies retain a reusable copy, and tell compliant crawlers not to index it.
export function privateResponse(_req: Request, res: Response, next: NextFunction): void {
  res.set({
    "Cache-Control": "private, no-store, max-age=0",
    Pragma: "no-cache",
    Expires: "0",
    "X-Robots-Tag": "noindex, nofollow, noarchive, nosnippet, noimageindex",
  });
  next();
}
