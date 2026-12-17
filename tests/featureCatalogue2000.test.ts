import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FEATURE_CATALOGUE_2000,
  getFeatureCatalogueSummary,
} from '../src/data/featureCatalogue.ts';

test('2,000-Feature Specification Catalogue contains exactly 2,000 unique, fully populated specifications', () => {
  assert.equal(FEATURE_CATALOGUE_2000.length, 2000);

  const summary = getFeatureCatalogueSummary();
  assert.equal(Object.keys(summary.byCategory).length, 20);
  for (const [cat, stats] of Object.entries(summary.byCategory)) {
    assert.equal(stats.total, 100, `Expected 100 features in ${cat}, got ${stats.total}`);
  }

  const ids = new Set<string>();
  const names = new Set<string>();
  for (const spec of FEATURE_CATALOGUE_2000) {
    assert.ok(spec.id && !ids.has(spec.id), `Duplicate ID: ${spec.id}`);
    assert.ok(spec.name && !names.has(spec.name), `Duplicate feature name: ${spec.name}`);
    ids.add(spec.id);
    names.add(spec.name);
    assert.ok(spec.description.length > 15);
    assert.ok(spec.learnerBenefit.length > 10);
    assert.ok(spec.userAccess.length > 5);
    assert.ok(spec.backendApi.length > 5);
    assert.ok(spec.testPlan.length > 10);
  }

  // Must keep honest separation between VERIFIED, IMPLEMENTED, BLOCKED, and NOT STARTED
  assert.ok(summary.byStatus.VERIFIED > 500, 'Expected verified working features');
  assert.ok(summary.byStatus.BLOCKED >= 30, 'Expected blocked paid/unconfigured external API specs');
  assert.ok(summary.byStatus['NOT STARTED'] > 100, 'Expected planned future roadmap specs');
  console.log('2,000-Feature Catalogue Summary:', JSON.stringify(summary.byStatus));
});
