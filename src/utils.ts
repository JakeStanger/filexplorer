import { Request } from 'express';
import { Config } from './config.js';
import path from 'path';
import { promises as fs, Stats } from 'fs';
import { Buffer } from 'buffer';

/**
 * Resolves request path into a path on disk inside the served directory.
 * Returns null when the path is malformed or leaves that directory.
 * Decode first: `..%2f` is not a dot-segment until it is decoded.
 * @param req
 * @param config
 */
export function getSystemPath(req: Request, config: Config): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(req.path);
  } catch {
    return null;
  }

  const relReqPath = decoded
    .substring(config.baseUrl.length)
    .replace(/^[/\\]+/, '');
  if (relReqPath.includes('\0')) return null;

  const root = path.resolve(config.serveDirectory);
  const resolved = path.resolve(root, relReqPath);
  if (resolved !== root && !resolved.startsWith(root + path.sep)) return null;
  return resolved;
}

/**
 * Gets fs stats for a path, or `null` if it does not exist.
 * @param path
 */
export async function stat(path: string): Promise<Stats | null> {
  return await fs.stat(path).catch(() => null);
}

/**
 * Reads a requested file as utf-8 string.
 *
 * Returns null if the path is not a file
 * @param req
 * @param config
 */
export async function readFile(
  req: Request,
  config: Config
): Promise<Buffer | null> {
  const systemPath = getSystemPath(req, config);
  if (!systemPath) return null;
  return await readFileFromPath(systemPath);
}

export async function readFileFromPath(
  systemPath: string
): Promise<Buffer | null> {
  const isFile = await stat(systemPath).then((stat) => stat?.isFile());
  if (!isFile) return null;

  return await fs.readFile(systemPath);
}

export function getHighlightTheme(config?: {highlightTheme?: string, highlightThemeDark?: string}) {
  return {
    dark: config?.highlightThemeDark || 'dark',
    light: config?.highlightTheme || 'default'
  }
}
