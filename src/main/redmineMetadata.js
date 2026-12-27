'use strict';

const PAGE_SIZE = 100;
const MAX_PAGES = 1000;

async function getAllPages(http, endpoint, key, extraParams = {}) {
  const result = [];
  let offset = 0;
  let total = null;
  let pages = 0;

  while (pages++ < MAX_PAGES) {
    const response = await http.get(endpoint, {
      params: Object.assign({}, extraParams, { limit: PAGE_SIZE, offset })
    });
    const data = response && response.data || {};
    const rows = Array.isArray(data[key]) ? data[key] : [];
    if (Number.isFinite(Number(data.total_count))) total = Number(data.total_count);
    if (!rows.length) break;
    result.push(...rows);
    offset += rows.length;
    if (total !== null) {
      if (offset >= total) break;
    } else if (rows.length < PAGE_SIZE) {
      break;
    }
  }
  return result;
}

function isLocked(user) {
  if (!user) return true;
  const status = user.status;
  if (status === undefined || status === null || status === '') return false;
  const value = String(status).toLowerCase();
  // Redmine status: 1 = active, 2 = registered, 3 = locked. Only active accounts are assignable.
  return !(value === '1' || value === 'active');
}

async function getProjects(http) {
  const rows = await getAllPages(http, '/projects.json', 'projects', { status: 1 });
  const unique = new Map();
  rows.forEach(project => {
    if (project && Number(project.id) > 0 && project.name) {
      unique.set(Number(project.id), {
        id: Number(project.id), name: String(project.name),
        identifier: project.identifier || '', status: project.status
      });
    }
  });
  return [...unique.values()].sort((a, b) => a.name.localeCompare(b.name));
}

async function getGroupUsers(http, groupId) {
  try {
    return await getAllPages(http, `/groups/${groupId}/users.json`, 'users');
  } catch (_) {
    return [];
  }
}

async function getProjectMembers(http, projectId) {
  const pid = Number(projectId);
  if (!Number.isInteger(pid) || pid <= 0) return [];

  const memberships = await getAllPages(http, `/projects/${pid}/memberships.json`, 'memberships');
  const result = new Map();
  const groups = new Set();

  memberships.forEach(membership => {
    const user = membership && (membership.user || (membership.principal && String(membership.principal.type || '').toLowerCase() !== 'group' ? membership.principal : null));
    const group = membership && (membership.group || (membership.principal && String(membership.principal.type || '').toLowerCase() === 'group' ? membership.principal : null));
    if (user && Number(user.id) > 0 && !isLocked(user)) {
      result.set(`u:${user.id}`, { id: Number(user.id), name: user.name || [user.firstname, user.lastname].filter(Boolean).join(' '), kind: 'user' });
    }
    if (group && Number(group.id) > 0) {
      groups.add(Number(group.id));
      result.set(`g:${group.id}`, { id: Number(group.id), name: group.name || `Group ${group.id}`, kind: 'group' });
    }
  });

  // Redmine allows project membership through groups. Expand those groups too,
  // otherwise users belonging to a project group are missing from the assignee list.
  const groupIds = [...groups];
  const groupPages = await Promise.all(groupIds.map(id => getGroupUsers(http, id)));
  groupPages.flat().forEach(user => {
    if (!user || Number(user.id) <= 0 || isLocked(user)) return;
    result.set(`u:${user.id}`, {
      id: Number(user.id),
      name: user.name || [user.firstname, user.lastname].filter(Boolean).join(' '),
      kind: 'user'
    });
  });

  return [...result.values()].filter(x => x.name).sort((a, b) => a.name.localeCompare(b.name));
}

async function getProjectDetails(http, projectId, include) {
  const pid = Number(projectId);
  if (!Number.isInteger(pid) || pid <= 0) throw new Error('Invalid project id');
  const response = await http.get(`/projects/${pid}.json`, {
    params: { include: include || 'trackers' }
  });
  return response && response.data && response.data.project || {};
}

async function getProjectTrackers(http, projectId) {
  const project = await getProjectDetails(http, projectId, 'trackers');
  return Array.isArray(project.trackers) ? project.trackers
    .filter(x => x && Number(x.id) > 0)
    .map(x => ({ id: Number(x.id), name: String(x.name || '') }))
    .filter(x => x.name)
    .sort((a, b) => a.name.localeCompare(b.name)) : [];
}

async function getTimeActivities(http, projectId) {
  if (Number(projectId) > 0) {
    try {
      const project = await getProjectDetails(http, projectId, 'time_entry_activities');
      if (Array.isArray(project.time_entry_activities) && project.time_entry_activities.length) {
        return project.time_entry_activities
          .filter(x => x && Number(x.id) > 0)
          .map(x => ({ id: Number(x.id), name: String(x.name || '') }))
          .filter(x => x.name);
      }
    } catch (_) {}
  }
  const response = await http.get('/enumerations/time_entry_activities.json');
  return (response.data.time_entry_activities || [])
    .filter(x => x && Number(x.id) > 0)
    .map(x => ({ id: Number(x.id), name: String(x.name || '') }))
    .filter(x => x.name);
}

module.exports = { getAllPages, getProjects, getProjectMembers, getProjectTrackers, getTimeActivities, isLocked };
