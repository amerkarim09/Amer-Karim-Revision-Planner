(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.PlanLib = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  function fin(x) { return typeof x === 'number' && isFinite(x); }
  function r2(v) { return Math.round(v * 100) / 100; }

  // How much work each subject carries: its own weight times the number of chapters.
  function load(subject) {
    var w = fin(subject.weight) && subject.weight > 0 ? subject.weight : 1;
    var c = fin(subject.chapters) && subject.chapters > 0 ? subject.chapters : 1;
    return w * c;
  }

  // Spread the available hours over the subjects, keeping the last stretch of days free for revision.
  function plan(subjects, days, hoursPerDay, revisionShare) {
    if (!subjects || !subjects.length) return { ok: false, reason: 'أضف مادة واحدة على الأقل.' };
    if (!fin(days) || days < 1) return { ok: false, reason: 'الامتحان يجب أن يكون بعد يوم واحد على الأقل.' };
    if (!fin(hoursPerDay) || hoursPerDay <= 0 || hoursPerDay > 16) return { ok: false, reason: 'ساعات اليوم يجب أن تكون بين 0 و 16.' };
    var share = fin(revisionShare) ? revisionShare : 0.2;
    if (share < 0 || share >= 0.9) return { ok: false, reason: 'نسبة المراجعة يجب أن تكون بين 0 و 0.9.' };
    var names = {}, i;
    for (i = 0; i < subjects.length; i++) {
      var s = subjects[i];
      if (!s || typeof s.name !== 'string' || !s.name.trim()) return { ok: false, reason: 'المادة ' + (i + 1) + ' تحتاج إلى اسم.' };
      if (names[s.name.trim()]) return { ok: false, reason: 'هناك مادتان بنفس الاسم: ' + s.name.trim() + '.' };
      names[s.name.trim()] = 1;
    }
    var totalDays = Math.floor(days);
    var revisionDays = Math.round(totalDays * share);
    var studyDays = totalDays - revisionDays;
    if (studyDays < 1) return { ok: false, reason: 'بهذا العدد القليل من الأيام لا يبقى وقت بعد أيام المراجعة.' };
    var totalHours = studyDays * hoursPerDay;
    var loads = subjects.map(load), sum = loads.reduce(function (a, b) { return a + b; }, 0);

    // largest-remainder allocation so the hours add up exactly
    var exact = loads.map(function (l) { return totalHours * l / sum; });
    var alloc = exact.map(function (v) { return Math.floor(v); });
    var left = Math.round(totalHours - alloc.reduce(function (a, b) { return a + b; }, 0));
    var order = exact.map(function (v, idx) { return { idx: idx, frac: v - Math.floor(v) }; })
      .sort(function (a, b) { return b.frac - a.frac || a.idx - b.idx; });
    for (i = 0; i < left; i++) alloc[order[i % order.length].idx] += 1;

    // lay the hours out day by day, largest subjects first, without repeating a subject in one day when possible
    var queue = subjects.map(function (s, idx) { return { name: s.name.trim(), hours: alloc[idx], load: loads[idx] }; })
      .sort(function (a, b) { return b.load - a.load || a.name.localeCompare(b.name); });
    var daysOut = [], remaining = queue.map(function (q) { return q.hours; });
    for (var d = 1; d <= studyDays; d++) {
      var budget = hoursPerDay, blocks = [], lastIdx = -1;
      while (budget > 0.0001) {
        var pick = -1;
        for (i = 0; i < queue.length; i++) {
          if (remaining[i] <= 0.0001) continue;
          if (i === lastIdx && queue.filter(function (q, k) { return remaining[k] > 0.0001; }).length > 1) continue;
          if (pick < 0 || remaining[i] > remaining[pick]) pick = i;
        }
        if (pick < 0) break;
        var take = Math.min(budget, remaining[pick]);
        blocks.push({ subject: queue[pick].name, hours: r2(take) });
        remaining[pick] = r2(remaining[pick] - take);
        budget = r2(budget - take);
        lastIdx = pick;
      }
      daysOut.push({ day: d, blocks: blocks, total: r2(blocks.reduce(function (a, b) { return a + b.hours; }, 0)) });
    }
    var revision = [];
    for (var rd = studyDays + 1; rd <= totalDays; rd++) revision.push({ day: rd, hours: hoursPerDay });
    var summary = subjects.map(function (s, idx) {
      var hours = alloc[idx];
      return { name: s.name.trim(), hours: hours, share: r2(hours / totalHours), days: daysOut.filter(function (dd) { return dd.blocks.some(function (b) { return b.subject === s.name.trim(); }); }).length };
    }).sort(function (a, b) { return b.hours - a.hours || a.name.localeCompare(b.name); });
    return { ok: true, studyDays: studyDays, revisionDays: revisionDays, totalHours: totalHours, days: daysOut, revision: revision, summary: summary };
  }

  return { plan: plan, load: load };
});