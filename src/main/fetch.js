// Постраничная загрузка из Redmine (за один запрос Redmine отдаёт не больше 100 записей).
// cap - сколько записей нужно всего. Минимум 25, по умолчанию 500; страница не больше cap,
// поэтому лимит 50 действительно запрашивает 50 записей, а не 100.
async function fetchAll(http, path, key, params, cap) {
  cap = Math.max(25, +cap || 500);
  const pageSize = Math.min(100, cap);
  let out = [], offset = 0, total = Infinity;
  while (offset < total && out.length < cap) {
    const r = await http.get(path, { params: Object.assign({ limit: pageSize, offset }, params) });
    const page = r.data[key] || [];
    out = out.concat(page);
    total = Number(r.data.total_count);
    if (!Number.isFinite(total) || !page.length) break;
    offset += page.length;
  }
  return out.slice(0, cap);
}

module.exports = { fetchAll };
