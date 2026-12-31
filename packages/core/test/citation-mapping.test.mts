import assert from "node:assert/strict";
import { sourcesOf } from "../src/bizchat/client.ts";

const ref = (id: string, url: string, cited = true) => ({
  citationRefId: id, targetLink: url, isCitedInResponse: cited,
  displayData: { type: "text/json", renderType: "CITATION",
    content: JSON.stringify({ Title: "Official source", providerDisplayName: "Publisher" }) },
});
const sources = sourcesOf({
  sourceAttributions: [{ providerDisplayName: "Legacy title", seeMoreUrl: "https://example.org/legacy" }],
  references: {
    "1-aaaa": ref("turn2search34", "https://example.org/statute"),
    "2-bbbb": ref("turn1view19", "https://example.org/statute"),
    "uncite-cccc": ref("turn2search99", "https://example.org/uncited", false),
    "3-dddd": ref("turn1view20", "javascript:alert(1)"),
    "4-eeee": ref("turn1view21", "https://person:secret@example.org/"),
    "5-ffff": ref("turn1view22", "https://example.org/valid"),
    "6-gggg": ref("turn1view22", "https://example.org/conflicting"),
  },
});
assert.deepEqual(sources, [
  { url: "https://example.org/legacy", title: "Legacy title" },
  { url: "https://example.org/statute", title: "Official source", citationId: "turn2search34" },
  { url: "https://example.org/statute", title: "Official source", citationId: "turn1view19" },
  { url: "https://example.org/valid", title: "Official source", citationId: "turn1view22" },
  { url: "https://example.org/conflicting", title: "Official source", citationId: "turn1view22" },
]);
assert.deepEqual(sourcesOf({references: {"1-a": null, "2-b": { citationRefId: "turn1view1", targetLink: "https://example.org/", isCitedInResponse: true, displayData: { content: "not json" } }}}),[
  {citationId:"turn1view1", url:"https://example.org/", title:"https://example.org/"},
]);
assert.deepEqual(sourcesOf({sourceAttributions:[{
  providerDisplayName:"Legacy",seeMoreUrl:"https://example.org/legacy",isCitedInResponse:"True",
  referenceMetadata: JSON.stringify({ citationRefId:"turn1search20" }),
}]}), [{title:"Legacy",url:"https://example.org/legacy",citationId:"turn1search20"}]);
const oversized = Object.fromEntries(Array.from({length:513}, (_,i) =>
  [String(i), ref("turn1view1", "https://example.org/" + i)]));
assert.deepEqual(sourcesOf({references: oversized}), []);
assert.deepEqual(sourcesOf({sourceAttributions:Array.from({length:257},()=>({
  providerDisplayName:"Legacy",seeMoreUrl:"https://example.org/legacy",
}))}), []);
console.log("citation mapping: exact IDs, uncited exclusion, unsafe URL rejection, conflicts and overflow preserved");
