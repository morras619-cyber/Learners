/**
 * The engine regression standard for the engines that are NOT the default (v4.4, v4.5; FD-0069).
 * Same assertions as the default engine (standard.ts). Runs in the `engine-regression` project
 * only (`npm run test:engines`), not part of `npm run ci`, until a version passes every assertion
 * and the founder approves it. Never loosen an assertion here: fix the engine (issue #51).
 */
import { DEFAULT_ENGINE, ENGINE_VERSIONS, engineStandardSuite } from "./standard";

for (const e of ENGINE_VERSIONS) if (e.version !== DEFAULT_ENGINE) engineStandardSuite(e.version);
