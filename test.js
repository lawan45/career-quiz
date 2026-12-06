process.env.MAIL_DRY_RUN = "true"; process.env.ADMIN_TOKEN = "t";
const assert = require("assert");
const { score, validAnswers } = require("./content");
const r = score([3,3,3,3,3,3,3,3,3,3,1,1,1,1,0]);
assert.deepStrictEqual(r.top, ["protect", "analyse"]); assert.strictEqual(r.pair, "analyse+protect");
assert.ok(!validAnswers([1,2,3])); assert.ok(!validAnswers(new Array(15).fill(5))); assert.ok(validAnswers(new Array(15).fill(0)));
console.log("scoring tests passed");
