// Builds the one reviewed pilot equivalence group from actual source. No art sharing.
const fs = require("node:fs");
const { sha } = require("./reading-policy.cjs");
const manifest = require("./pilot-upload-manifest.json");
const sharing = require("../ips1/sharing-candidates.json");
function loadEquivalence() {
  const party = manifest.entries.find(e=>e.title==="The party");
  const group = sharing.find(g=>g.id==="S02");
  if (!party || !group || !group.members.includes(party.passageId) || group.members.length!==2 ||
      group.status!=="blocked-pre-answer") throw Error("Party equivalence drift");
  const id = group.members.find(x=>x!==party.passageId);
  const [p,key,lang]=JSON.parse(id), b=JSON.parse(fs.readFileSync(p,"utf8"));
  const story=b.passages[key][lang];
  const textSha256=sha(story.text);
  if (textSha256!==group.textSha256[group.members.indexOf(id)]) throw Error("Alias text drift");
  const qs=(b.questions||[]).filter(q=>q.passage===key).map(q=>({file:p,q}));
  if (qs.length!==4) throw Error("Alias question count drift");
  return { [party.passageId]:{ family:"IPS-exposure-S02", aliases:[{id,textSha256,
    exactContentSha256:sha(JSON.stringify([story.title,story.text])),
    questionSetSha256:sha(JSON.stringify(qs)),questionIds:qs.map(x=>x.q.id)}]} };
}
module.exports={loadEquivalence};
