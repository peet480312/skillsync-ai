// ==================================================
// SkillSync AI 2.0 - Automated Career Matching Tests
// Run: node test-career-matching.cjs
// ==================================================

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

// Load existing TypeScript files without modifying them
function loadTs(relativePath) {
  const filename = path.join(__dirname, relativePath);
  const source = fs.readFileSync(filename, "utf8");

  const result = ts.transpileModule(source, {
    fileName: filename,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
    reportDiagnostics: true,
  });

  const errors = (result.diagnostics || []).filter(
    (d) => d.category === ts.DiagnosticCategory.Error
  );

  assert.equal(
    errors.length,
    0,
    `Transpile errors in ${relativePath}: ${errors
      .map((d) =>
        ts.flattenDiagnosticMessageText(d.messageText, "\n")
      )
      .join("; ")}`
  );

  const mod = { exports: {} };

  new Function(
    "module",
    "exports",
    "require",
    "__filename",
    "__dirname",
    result.outputText
  )(
    mod,
    mod.exports,
    require,
    filename,
    path.dirname(filename)
  );

  return mod.exports;
}

// ==================================================
// Test counters
// ==================================================

let checks = 0;
let failed = 0;
let subsets = 0;

function test(label, fn) {
  checks++;

  try {
    fn();
  } catch (error) {
    failed++;
    console.error(`FAIL: ${label}\n  ${error.message}`);
  }
}

// ==================================================
// Import actual project files
// ==================================================

const { careerRoles, availableSkills } = loadTs(
  "data/careerRoles.ts"
);

const {
  calculateWeightedMatch,
  getMatchStatus,
  getPriorityLabel,
} = loadTs("lib/matchSkills.ts");

const catalog = new Set(availableSkills);

const unknown = "__SKILLSYNC_UNKNOWN_TEST_SKILL__";

const validPriorities = new Set([
  "critical",
  "important",
  "supporting",
]);

console.log("\n========================================");
console.log(" SkillSync AI 2.0");
console.log(" Automated Career Matching Tests");
console.log("========================================\n");

// ==================================================
// Dataset validation
// ==================================================

test("Career count = 27", () => {
  assert.equal(careerRoles.length, 27);
});

test("Available skill count = 168", () => {
  assert.equal(availableSkills.length, 168);
});

test("Unique career IDs", () => {
  assert.equal(
    new Set(careerRoles.map((r) => r.id)).size,
    careerRoles.length
  );
});

test("Unique career titles", () => {
  assert.equal(
    new Set(careerRoles.map((r) => r.title)).size,
    careerRoles.length
  );
});

test("Unique valid catalog names", () => {
  assert.equal(catalog.size, availableSkills.length);

  assert.ok(
    availableSkills.every(
      (s) =>
        typeof s === "string" &&
        s.trim() === s &&
        s.length > 0
    )
  );

  assert.ok(!catalog.has(unknown));
});

// ==================================================
// Test every career role
// ==================================================

for (const role of careerRoles) {
  const before = failed;
  const skills = role.requiredSkills;
  const names = skills.map((s) => s.name);

  // Validate career metadata
  test(`${role.title}: valid role metadata`, () => {
    assert.ok(
      [role.id, role.title, role.description].every(
        (s) =>
          typeof s === "string" &&
          s.trim().length > 0
      )
    );

    assert.ok(skills.length > 0);
  });

  // Validate weights and priorities
  test(`${role.title}: weights and priorities`, () => {
    assert.ok(
      skills.every(
        (s) =>
          Number.isFinite(s.weight) &&
          s.weight > 0 &&
          validPriorities.has(s.priority)
      )
    );

    assert.equal(
      skills.reduce((sum, s) => sum + s.weight, 0),
      100
    );
  });

  // Check duplicate skills
  test(`${role.title}: unique required skills`, () => {
    assert.equal(
      new Set(names).size,
      names.length
    );

    assert.ok(
      names.every((s) => catalog.has(s))
    );
  });

  // Verify weighted matching results
  function verify(
    selected,
    expectedMatched,
    expectedMissing
  ) {
    const expectedWeight = expectedMatched.reduce(
      (sum, s) => sum + s.weight,
      0
    );

    const actual = calculateWeightedMatch(
      role,
      selected
    );

    assert.equal(actual.totalWeight, 100);

    assert.equal(
      actual.matchedWeight,
      expectedWeight
    );

    assert.equal(
      actual.percentage,
      expectedWeight
    );

    assert.ok(
      actual.percentage >= 0 &&
      actual.percentage <= 100
    );

    assert.deepEqual(
      actual.matchedSkills,
      expectedMatched
    );

    assert.deepEqual(
      actual.missingSkills,
      expectedMissing
    );
  }

  // Unknown skill should produce 0%
  test(`${role.title}: unknown skill only`, () => {
    verify([unknown], [], skills);
  });

  // Duplicate skills must not increase the score
  test(`${role.title}: duplicate selections`, () => {
    verify(
      [...names, ...names, unknown],
      skills,
      []
    );
  });

  // Selecting every available skill must not exceed 100%
  test(`${role.title}: all available skills`, () => {
    verify(
      availableSkills,
      skills,
      []
    );
  });

  // Exhaustively test every combination of required skills
  function walk(index, matched, missing) {
    if (index === skills.length) {
      subsets++;

      test(
        `${role.title}: subset ${
          matched.map((s) => s.name).join(", ") ||
          "(empty)"
        }`,
        () => {
          verify(
            matched.map((s) => s.name),
            matched,
            missing
          );
        }
      );

      return;
    }

    walk(
      index + 1,
      [...matched, skills[index]],
      missing
    );

    walk(
      index + 1,
      matched,
      [...missing, skills[index]]
    );
  }

  walk(0, [], []);

  const totalWeight = skills.reduce(
    (sum, s) => sum + s.weight,
    0
  );

  console.log(
    `${failed === before ? "PASS" : "FAIL"} | ` +
    `${role.title} | ` +
    `${skills.length} skills | ` +
    `${totalWeight} points`
  );
}

// ==================================================
// Match status boundary testing
// ==================================================

const statusCases = [
  [0, "More Skills Needed"],
  [39, "More Skills Needed"],
  [40, "Developing Match"],
  [59, "Developing Match"],
  [60, "Good Match"],
  [84, "Good Match"],
  [85, "Strong Match"],
  [100, "Strong Match"],
];

for (const [score, label] of statusCases) {
  test(`Match status at ${score}%`, () => {
    assert.equal(
      getMatchStatus(score),
      label
    );
  });
}

// ==================================================
// Skill priority testing
// ==================================================

const priorityCases = [
  ["critical", "Critical"],
  ["important", "Important"],
  ["supporting", "Supporting"],
];

for (const [priority, label] of priorityCases) {
  test(`Priority: ${priority}`, () => {
    assert.equal(
      getPriorityLabel(priority),
      label
    );
  });
}

// ==================================================
// Division by zero protection
// ==================================================

test("Empty role: zero denominator", () => {
  const emptyRole = {
    id: "test-empty",
    title: "Test",
    description: "Test",
    requiredSkills: [],
  };

  assert.deepEqual(
    calculateWeightedMatch(emptyRole, ["Python"]),
    {
      percentage: 0,
      totalWeight: 0,
      matchedWeight: 0,
      matchedSkills: [],
      missingSkills: [],
    }
  );
});

// ==================================================
// Final test summary
// ==================================================

console.log("\n========== TEST SUMMARY ==========");

console.log(`Career roles: ${careerRoles.length}`);
console.log(`Available skills: ${availableSkills.length}`);
console.log(`Skill combinations tested: ${subsets}`);
console.log(`Total checks: ${checks}`);
console.log(`Passed: ${checks - failed}`);
console.log(`Failed: ${failed}`);

console.log("==================================");

if (failed === 0) {
  console.log("ALL TESTS PASSED");
} else {
  console.log("TESTS FAILED");
}

console.log("==================================\n");

process.exitCode = failed ? 1 : 0;