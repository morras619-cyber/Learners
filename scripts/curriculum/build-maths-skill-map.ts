/**
 * Writes data/curriculum/skill-map/maths-skill-map.json from the existing curriculum, template,
 * diagnostic, learning-skill and difficulty files (MIF1). Refuses to write a map with problems.
 *
 *   npm run curriculum:build-maths-skill-map
 */
import { writeFileSync } from "node:fs";
import { buildMathsSkillMap, MAP_FILE, mapProblems } from "@/curriculum/maths-skill-map";

(async () => {
  const map = await buildMathsSkillMap();
  const problems = mapProblems(map);
  if (problems.length) {
    console.error(problems.join("\n"));
    process.exit(1);
  }
  writeFileSync(MAP_FILE, JSON.stringify(map, null, 1) + "\n");
  console.log(`Wrote ${MAP_FILE}:`, map.summary);
})();
