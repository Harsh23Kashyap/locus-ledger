import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { jointMass, marginal, omitted, members } from "../website/engine.mjs";
const index = JSON.parse(readFileSync("website/index.json")),
  inputs = JSON.parse(readFileSync("inputs/loci.json")),
  records = JSON.parse(readFileSync("results/first/records.json"));
assert.equal(index.loci.length, 144);
let checks = 0;
for (const meta of index.loci) {
  const body = readFileSync("website/" + meta.file);
  assert.equal(createHash("sha256").update(body).digest("hex"), meta.sha256);
  const value = JSON.parse(body);
  assert.deepEqual(value, { input: inputs[meta.id], record: records[meta.id] });
  for (const model of ["release", "paper"]) {
    const c = value.record,
      p = c[model + "_posterior"];
    for (let mask = 0; mask < 256; mask++) {
      let expected = 0;
      for (let j = 0; j < c.masks.length; j++)
        if (members(c.masks[j]).every((i) => mask & (1 << i))) expected += p[j];
      assert.ok(Math.abs(jointMass(c, mask, model) - expected) < 1e-12);
      const outside = omitted(c, mask, model).reduce((n, r) => n + r.mass, 0);
      assert.ok(Math.abs(expected + outside - 1) < 1e-12);
      checks++;
    }
    for (let i = 0; i < 8; i++)
      assert.ok(marginal(c, i, model) >= -1e-12 && marginal(c, i, model) <= 1 + 1e-12);
  }
}
console.log(
  JSON.stringify({
    state: "pass",
    caseProjections: 144,
    allSetModelChecks: checks,
  }),
);
