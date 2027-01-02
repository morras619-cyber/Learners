/**
 * The database for everything a CHILD sees or does, on the website and the phone: the same
 * database, without the content no child may be given (curriculum/held-content.ts). Children's
 * pages, actions and phone routes use `getLearnerDb()`, never `getDb()`; a test guards that
 * (learner-db.test.ts). Parents and admins keep the full view.
 */
import { withoutHeld } from "@/curriculum/held-content";
import { getDb, type Db } from "./client";

const views = new WeakMap<Db, Db>();

export function getLearnerDb(): Db {
  const db = getDb();
  let view = views.get(db);
  if (!view) views.set(db, (view = withoutHeld(db)));
  return view;
}
