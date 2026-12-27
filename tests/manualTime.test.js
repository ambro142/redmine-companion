const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const window = { api: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/renderer/rc-core.js'), 'utf8'), { window });
const RC = window.RC;

test('manual time input uses hours and minutes rather than decimal fractions', () => {
  assert.equal(RC.parseTimeInput('1'), 60);
  assert.equal(RC.parseTimeInput('0:30'), 30);
  assert.equal(RC.parseTimeInput('1:30'), 90);
  assert.equal(RC.parseTimeInput('24:00'), 1440);
  assert.equal(RC.parseTimeInput('24:01'), null);
  assert.equal(RC.parseTimeInput('0'), null);
  assert.equal(RC.parseTimeInput('0.99'), null);
  assert.equal(RC.parseTimeInput('1:75'), null);
});

test('elapsed minutes are formatted as H:MM', () => {
  assert.equal(RC.formatTimeInput(30), '0:30');
  assert.equal(RC.formatTimeInput(60), '1:00');
  assert.equal(RC.formatTimeInput(95), '1:35');
});
