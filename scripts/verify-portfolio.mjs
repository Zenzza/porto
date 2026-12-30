import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  PROFILE,
  PROJECTS,
  getAdjacentProjects,
  getProjectBySlug,
} from "../data/portfolio.ts";

// 1. Validate projects, unique slugs and lookups
assert.equal(PROJECTS.length, 4, "Expected 4 portfolio projects");
const slugs = new Set();
for (const project of PROJECTS) {
  assert.ok(!slugs.has(project.slug), `Duplicate slug: ${project.slug}`);
  slugs.add(project.slug);
  assert.ok(project.word, `Missing strip word on ${project.slug}`);
  assert.ok(project.about.length > 1, `No description on ${project.slug}`);
  for (const lists of [project.lists, project.stack]) {
    assert.ok(lists.length > 0, `No case study text or tech stack on ${project.slug}`);
    assert.ok(lists.every((list) => list.items.length > 0));
  }
  for (const { href } of project.links) {
    const { protocol, hostname } = new URL(href);
    assert.equal(protocol, "https:");
    assert.ok(!/figma|github/.test(hostname), `Link to working files on ${project.slug}`);
  }
  assert.equal(getProjectBySlug(project.slug), project);
}

// 2. Validate circular adjacency
const last = PROJECTS.length - 1;
assert.equal(getAdjacentProjects(PROJECTS[0].slug).prev, PROJECTS[last]);
assert.equal(getAdjacentProjects(PROJECTS[0].slug).next, PROJECTS[1]);
assert.equal(getAdjacentProjects(PROJECTS[last].slug).next, PROJECTS[0]);
assert.equal(getAdjacentProjects("non-existent-slug"), null);

// 3. No placeholder links reach the page
assert.ok(
  !/your-handle|example\.com|\[SLOT/.test(JSON.stringify([PROFILE, PROJECTS])),
  "Placeholder link or slot found in data/portfolio.ts"
);

// 4. Verify zero em dashes across app, components, and data
const sourceRoots = ["app", "components", "data", "pages"];
function scanDir(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanDir(fullPath);
    } else if (/\.(ts|tsx|js|css)$/.test(entry.name)) {
      const content = fs.readFileSync(fullPath, "utf8");
      assert.ok(
        !content.includes("\u2014"),
        `Forbidden em dash found in ${fullPath}`
      );
    }
  }
}
for (const root of sourceRoots) {
  scanDir(root);
}

console.log("Portfolio verification passed: 4 projects, lookups, adjacency, no placeholders, zero em dashes.");
