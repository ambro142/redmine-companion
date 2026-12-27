const test = require('node:test');
const assert = require('node:assert/strict');
const Metadata = require('../src/main/redmineMetadata');

test('project pagination continues when the server returns fewer rows than requested', async () => {
  const all = Array.from({ length: 60 }, (_, i) => ({ id: i + 1, name: `Project ${i + 1}` }));
  const calls = [];
  const http = { get: async (_url, options) => {
    const offset = options.params.offset;
    calls.push(offset);
    // Simulate a Redmine/proxy page cap of 25 even though limit=100 was requested.
    return { data: { projects: all.slice(offset, offset + 25), total_count: all.length } };
  }};
  const projects = await Metadata.getProjects(http);
  assert.equal(projects.length, 60);
  assert.deepEqual(calls, [0, 25, 50]);
});

test('project members include direct users and users inside project groups, excluding locked accounts', async () => {
  const calls = [];
  const http = { get: async (url, options = {}) => {
    calls.push(url);
    if (url === '/projects/7/memberships.json') return { data: { total_count: 3, memberships: [
      { user: { id: 1, name: 'Alice', status: 1 } },
      { user: { id: 2, name: 'Locked', status: 3 } },
      { user: { id: 5, name: 'Registered', status: 2 } },
      { group: { id: 9, name: 'Developers' } }
    ] } };
    if (url === '/groups/9/users.json') return { data: { total_count: 2, users: [
      { id: 3, name: 'Bob', status: 1 }, { id: 4, name: 'Locked in group', status: 3 }
    ] } };
    throw new Error(`Unexpected endpoint ${url}`);
  }};
  const members = await Metadata.getProjectMembers(http, 7);
  assert.deepEqual(members.map(x => `${x.kind}:${x.name}`), [
    'user:Alice', 'user:Bob', 'group:Developers'
  ]);
  assert.ok(calls.includes('/groups/9/users.json'));
});

test('trackers are loaded from the selected project only', async () => {
  const http = { get: async (url, options) => {
    assert.equal(url, '/projects/12.json');
    assert.equal(options.params.include, 'trackers');
    return { data: { project: { trackers: [
      { id: 3, name: 'Bug' }, { id: 5, name: 'Feature' }
    ] } } };
  }};
  const trackers = await Metadata.getProjectTrackers(http, 12);
  assert.deepEqual(trackers, [{ id: 3, name: 'Bug' }, { id: 5, name: 'Feature' }]);
});

test('project time activities are preferred, global enumeration is fallback', async () => {
  const http = { get: async (url, options) => {
    if (url === '/projects/12.json') {
      assert.equal(options.params.include, 'time_entry_activities');
      return { data: { project: { time_entry_activities: [{ id: 8, name: 'Development' }] } } };
    }
    throw new Error(`Unexpected endpoint ${url}`);
  }};
  assert.deepEqual(await Metadata.getTimeActivities(http, 12), [{ id: 8, name: 'Development' }]);
});
