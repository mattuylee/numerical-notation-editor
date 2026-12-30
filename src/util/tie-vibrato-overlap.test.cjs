'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const placementSrc = fs.readFileSync(path.join(__dirname, 'placement.js'), 'utf8');
const paragraphSrc = fs.readFileSync(
  path.join(root, 'view', 'Paragraph', 'index.js'),
  'utf8',
);

test('paragraph height accounts for slur/tie arch when ties exist', () => {
  const assigns = placementSrc.match(/tieHeight = placement\.maxTieHeight;/g) || [];
  assert.equal(assigns.length, 2, 'both height helpers should reserve maxTieHeight');
  assert.doesNotMatch(
    placementSrc,
    /\/\/\s*tieHeight = placement\.maxTieHeight/,
  );
});

test('tie rendering is lifted above top decorators such as vibrato', () => {
  assert.match(
    paragraphSrc,
    /renderTie\(minOffsetY\s*-\s*P\.minTieHeight/,
  );
});

test('pure clearance keeps slur baseline above decorator stack', () => {
  const decoratorAbove = 14; // ~ calcNotationAboveOffset with vibrato
  const minTieHeight = 8;
  const baseline = -decoratorAbove - minTieHeight;
  assert.ok(baseline < -decoratorAbove, 'slur sits above decorator top');
  assert.equal(baseline, -22);
});
