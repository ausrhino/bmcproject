import { readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";

/**
 * The one source scanner every design guard reads through.
 *
 * The guards in `design-rules`, `design-tokens`, `shell`, `colour-rule` and the
 * rest used to carry eight near-identical copies of a recursive tree walk and a
 * ninth `walk()` in the image guard. Each one re-implemented the same shallow
 * walk, the same line split and the same "file:line: text" formatting, so a
 * fix to one never reached the others. This module owns that walk and the
 * offender list; a guard only chooses what to scan and what to match.
 *
 * The `include` glob speaks the two forms the guards need: a leading `**\/`
 * and a trailing `/<name>` both match any depth, so `**\/*.ts` and
 * `app/**\/page.tsx` reach the files a regex-on-basename walk reached before.
 * A bare basename (`page.tsx`) also matches at any depth. A brace group
 * (`**\/*.{ts,tsx}`) expands into the same globs joined by `|`.
 */

/** One line of a scanned file, with the file named relative to the scan root. */
export type SourceLine = {
  /** The file's path relative to `root`, slash-separated, e.g. `lib/motion.ts`. */
  file: string;
  /** The absolute path the line came from, for a caller that needs to read more. */
  path: string;
  /** The 1-based line number. */
  line: number;
  /** The line, untrimmed. */
  text: string;
  /** `file:line: trimmed text`, ready to put in an assertion message. */
  where: string;
};

export type ScanOptions = {
  /** The directory to walk, absolute or relative to the process cwd. */
  root: string;
  /**
   * A glob over the file's path relative to `root`. `**\/*.ts` keeps every
   * TypeScript module; `app/**\/page.tsx` keeps only the route pages.
   */
  include?: string;
  /**
   * Globs over the same relative path, applied after `include`. A matched file
   * is dropped from the scan.
   */
  exclude?: ReadonlyArray<string>;
};

/** One glob alternative, with its brace group already expanded away. */
function globAlternative(glob: string): RegExp {
  const segments = glob.split("/");
  const parts: string[] = [];
  segments.forEach((segment, index) => {
    const last = index === segments.length - 1;
    if (segment === "**") {
      // A `**` segment spans zero or more directories, so it owns its slash.
      parts.push("(?:.*/)?");
      return;
    }
    parts.push(
      segment
        .split("*")
        .map((part) => part.replace(/[|\\{}()[\]^$+?.]/g, "\\$&"))
        .join("[^/]*"),
    );
    if (!last) parts.push("/");
  });

  let source = parts.join("");
  // A bare basename (`page.tsx`) reaches any depth, the way a regex on the
  // basename always has; a deeper pattern (`app/page.tsx`) stays anchored.
  if (segments.length === 1) source = `(?:.*/)?${source}`;
  return new RegExp(`^${source}$`);
}

/** The glob a guard passed to `include` or `exclude`, compiled once. */
function globToRegExp(glob: string): RegExp {
  // `foo.{ts,tsx}` stands for both `foo.ts` and `foo.tsx`.
  const brace = glob.match(/^(.*)\{([^}]+)\}(.*)$/);
  if (!brace) return globAlternative(glob);

  const alternatives = brace[2]
    .split(",")
    .map((option) => globAlternative(`${brace[1]}${option}${brace[3]}`).source);
  return new RegExp(alternatives.join("|"));
}

/** Every file under `root`, with its path relative to `root`, slash-separated. */
function walk(root: string): Array<{ relative: string; absolute: string }> {
  const found: Array<{ relative: string; absolute: string }> = [];
  const visit = (directory: string) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const absolute = join(directory, entry.name);
      if (entry.isDirectory()) visit(absolute);
      else {
        found.push({
          relative: relative(root, absolute).replace(/\\/g, "/"),
          absolute,
        });
      }
    }
  };
  visit(root);
  return found.sort((a, b) => a.relative.localeCompare(b.relative));
}

/**
 * Walks `root` and returns every matching line in a stable order (files by
 * path, then by line), so two guards over the same tree agree on the order.
 */
export function scan({ root, include = "**/*", exclude = [] }: ScanOptions): SourceLine[] {
  const included = globToRegExp(include);
  const excluded = exclude.map(globToRegExp);

  return walk(root)
    .filter(({ relative: file }) => included.test(file))
    .filter(({ relative: file }) => !excluded.some((pattern) => pattern.test(file)))
    .flatMap(({ relative: file, absolute }) =>
      readFileSync(absolute, "utf8")
        .split(/\r?\n/)
        .map((text, index) => ({
          file,
          path: absolute,
          line: index + 1,
          text,
          where: `${file}:${index + 1}: ${text.trim()}`,
        })),
    );
}

/**
 * The lines that match `pattern` and whose file is not in `allowed`.
 *
 * `allowed` names files relative to the scan root, e.g.
 * `["components/ui/link.tsx"]`; the rule holds everywhere else. Pass a global
 * pattern only when the caller wants every match on a line; the default reads
 * "does this line offend", which is what every guard asks.
 */
export function offenders(
  lines: readonly SourceLine[],
  pattern: RegExp,
  allowed: readonly string[] = [],
): SourceLine[] {
  const permitted = new Set(allowed);
  // `.test()` advances `lastIndex` on a global or sticky pattern, and the
  // array iterator resets it on every read, so a reused `/x/g` would match the
  // same line over and over. Test through a stateless clone instead.
  const test = new RegExp(pattern.source, pattern.flags.replace(/[gy]/g, ""));
  return lines.filter(
    (line) => !permitted.has(line.file) && test.test(line.text),
  );
}

/** An object literal, split at its top-level members. */
function topLevelMembers(body: string): string[] {
  const members: string[] = [];
  let depth = 0;
  let quote: string | null = null;
  let current = "";
  for (let index = 0; index < body.length; index += 1) {
    const char = body[index];
    if (quote) {
      current += char;
      if (char === "\\") {
        current += body[index + 1] ?? "";
        index += 1;
      } else if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'" || char === "`") quote = char;
    else if (char === "{" || char === "[" || char === "(") depth += 1;
    else if (char === "}" || char === "]" || char === ")") depth -= 1;
    if (char === "," && depth === 0) {
      members.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  if (current.trim()) members.push(current);
  return members;
}

/**
 * A `const` object literal the source exports, parsed into its plain values.
 *
 * A `.tsx` component cannot be imported by `node --test` (there is no JSX
 * loader), so a variant table a test must assert is read by its exported name
 * and parsed here. The parse is formatting-independent: keys, quotes, spacing
 * and comment style may all change without moving a value. Each member's value
 * is taken from its first string or identifier token, so a nested object inside
 * a member cannot be mistaken for one. A template literal is kept as its raw
 * text, not evaluated.
 */
export function exportedRecord(
  source: string | null,
  name: string,
): Record<string, string> | null {
  if (!source) return null;
  const declaration = new RegExp(
    `\\b(?:const|let|var)\\s+${name}\\b(?:\\s*:\\s*[^=>]+)?\\s*=\\s*\\{`,
  ).exec(source);
  if (!declaration) return null;

  // Walk braces from the opening one so nested strings cannot end the object.
  const start = declaration.index + declaration[0].length;
  let depth = 1;
  let quote: string | null = null;
  let end = start;
  for (; end < source.length && depth > 0; end += 1) {
    const char = source[end];
    if (quote) {
      if (char === "\\") end += 1;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'" || char === "`") quote = char;
    else if (char === "{") depth += 1;
    else if (char === "}") depth -= 1;
  }

  const record: Record<string, string> = {};
  for (const member of topLevelMembers(source.slice(start, end - 1))) {
    const parsed = member
      .trim()
      .match(
        /^(?:"([^"]+)"|'([^']+)'|([A-Za-z_$][\w$]*))\s*:\s*(?:"([^"]*)"|'([^']*)'|`([^`]*)`|([A-Za-z_$][\w$]*))/,
      );
    if (!parsed) continue;
    const key = parsed[1] ?? parsed[2] ?? parsed[3];
    record[key] = (parsed[4] ?? parsed[5] ?? parsed[6] ?? parsed[7]).trim();
  }
  return record;
}

/**
 * The text of a file inside the scan root, or `null` when the file is absent.
 *
 * A guard that reads one file on purpose (the stylesheet, a single primitive)
 * goes through this rather than a bare `readFileSync`, so the test tree keeps
 * one reader. It is deliberately outside `scan`: a whole-file assertion is not
 * a line scan.
 */
export function readSource(root: string, file: string): string | null {
  try {
    return readFileSync(resolve(root, file), "utf8");
  } catch {
    return null;
  }
}
