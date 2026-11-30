import "server-only";
import { refresh } from "next/cache";
import type { z } from "zod";
import { type ActionResult, runAction, toActionResult } from "@/server/action-result";
import type { AdminContext } from "@/server/context";
import { requireAdminOrThrow } from "@/server/policies/admin";

/**
 * Every admin Server Action goes through here:
 *   1. authenticate (server-side session check — never trust the UI)
 *   2. validate input with Zod
 *   3. run the use case with an explicit AdminContext
 *   4. return a typed, safe result (no raw error text)
 *   5. on success, refresh the page the admin is viewing — in the SAME response
 *      (one round trip; a client-side router.refresh() afterwards would render
 *      the page a second time). Pass `{ refresh: false }` for read-only lookups.
 */
export async function adminAction<S extends z.ZodType, T>(
  context: string,
  schema: S,
  input: unknown,
  fn: (ctx: AdminContext, data: z.infer<S>) => Promise<T>,
  opts: { refresh?: boolean } = {},
): Promise<ActionResult<T>> {
  try {
    const ctx = await requireAdminOrThrow();
    const result = await runAction(context, schema, input, (data) => fn(ctx, data));
    if (result.ok && opts.refresh !== false) refresh();
    return result;
  } catch (error) {
    return toActionResult(error, context);
  }
}
