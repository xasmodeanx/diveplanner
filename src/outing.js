// Domain rules shared by the editor, invitation reader and tests. No browser state.
const Outing = (() => {
  'use strict';
  const fields = {
    altitude: ['Elevation', 'length', true],
    depth: ['Depth limit', 'length'],
    duration: ['Duration', 'time'],
    oxygen: ['Oxygen', 'mix'],
    start: ['Start', 'pressure'],
    turn: ['Turn', 'pressure'],
    reserve: ['Reserve', 'pressure'],
  };
  const units = { US: { length: 'ft', pressure: 'psi' }, SI: { length: 'm', pressure: 'bar' } };
  const goals = ['To discuss', 'Truck & trailer', 'East wall', 'Wildlife', 'Shore orientation'];
  const statuses = ['Invitation', 'Proposed plan', 'Changed', 'Canceled'];
  const scale = { ft: 0.3048, m: 1, psi: 0.06894757293168, bar: 1, min: 1, '%': 1 };
  const unit = (key, system) => ({ time: 'min', mix: '%' })[fields[key][1]] || units[system][fields[key][1]];
  const magnitude = (q) => Number(q[0]) * scale[q[1]];
  // Quantities retain the entered decimal string and its unit. Round only for display.
  function display(q, target) {
    if (!q) return '';
    if (q[1] === target) return q[0];
    const v = magnitude(q) / scale[target];
    return String(Number(v.toPrecision(14)));
  }
  function valid(key, q) {
    if (!Object.hasOwn(fields, key) || !Array.isArray(q) || q.length !== 2) return false;
    const [n, u] = q;
    return (
      typeof n === 'string' &&
      /^(?:\d{1,7}(?:\.\d{1,6})?|\.\d{1,6})$/.test(n) &&
      (Number(n) > 0 || fields[key][2] === true) &&
      (key !== 'oxygen' || Number(n) <= 100) &&
      (unit(key, 'US') === u || unit(key, 'SI') === u)
    );
  }
  function issue(profile) {
    const bad = Object.keys(profile).find((k) => !valid(k, profile[k]));
    if (bad !== undefined)
      return (
        (fields[bad]?.[0] || 'Value') +
        (bad === 'oxygen'
          ? ' must be above 0 and at most 100%.'
          : ' needs a valid decimal in the stated units.')
      );
    const keys = ['start', 'turn', 'reserve'].filter((k) => profile[k]);
    if (keys.some((key, i) => i && magnitude(profile[key]) >= magnitude(profile[keys[i - 1]])))
      return 'Check the pressures. Start must exceed turn, and turn must exceed reserve.';
    return '';
  }
  function rows(profile, system) {
    return Object.entries(fields)
      .filter(([k]) => profile[k])
      .map(([k, [label]]) => {
        const u = unit(k, system);
        const q = profile[k];
        const original = q[1] === u ? '' : ' (entered as ' + q.join(' ') + ')';
        return label + ' · ' + display(q, u) + ' ' + u + original;
      });
  }
  const plain = (s, max) =>
    typeof s === 'string' &&
    s.length <= max &&
    !/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/.test(s);
  const record = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
  function validDate(s) {
    return (
      typeof s === 'string' &&
      /^\d{4}-\d\d-\d\d$/.test(s) &&
      Number.isFinite(Date.parse(s)) &&
      new Date(s).toISOString().slice(0, 10) === s
    );
  }
  // Explicit construction keeps profile fields, free text and private notes apart.
  function edition(input) {
    const { code, date, issued, status, host, message, meet, goal, system, profile } = input;
    const cancel = status === 'Canceled';
    const result = {
      code,
      date,
      issued,
      status,
      host,
      message: cancel ? '' : message,
      meet: cancel ? '' : meet,
      goal: cancel ? goals[0] : goal,
      system,
      profile: cancel ? {} : profile,
    };
    if (
      typeof code !== 'string' ||
      !/^[A-Z0-9]{6}$/.test(code) ||
      !validDate(date) ||
      typeof issued !== 'string' ||
      !Number.isFinite(Date.parse(issued)) ||
      new Date(issued).toISOString() !== issued ||
      !statuses.includes(status) ||
      !plain(host, 40) ||
      !plain(message, 180) ||
      !plain(meet, 70) ||
      !goals.includes(goal) ||
      !Object.hasOwn(units, system) ||
      typeof system !== 'string' ||
      !record(profile) ||
      issue(profile)
    )
      throw Error('Check the date, invitation details and proposed values.');
    return result;
  }
  function encode(input) {
    const bytes = new TextEncoder().encode(JSON.stringify(edition(input)));
    return (
      '#jb1=' +
      btoa(String.fromCharCode(...bytes))
        .replaceAll('+', '-')
        .replaceAll('/', '_')
        .replace(/=+$/, '')
    );
  }
  function decode(hash) {
    if (typeof hash !== 'string' || hash.length > 2600 || !/^#jb1=[A-Za-z0-9_-]+$/.test(hash))
      throw Error('Unknown invitation');
    const bytes = Uint8Array.from(atob(hash.slice(5).replaceAll('-', '+').replaceAll('_', '/')), (c) =>
      c.charCodeAt(0),
    );
    const data = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    const clean = edition(data);
    if (encode(clean) !== hash) throw Error('Invalid edition');
    return clean;
  }
  function describe(e) {
    const lines = [
      e.status + ' · ' + e.date + ' · Mountain time',
      'Outing ' + e.code + ' · Issued ' + e.issued.slice(0, 19).replace('T', ' ') + ' UTC',
    ];
    if (e.host) lines.push('From ' + e.host + ' (sender supplied)');
    if (e.status === 'Canceled') lines.push('This outing is canceled.');
    if (e.message && e.status !== 'Canceled') lines.push(e.message);
    if (e.status !== 'Canceled') {
      lines.push(e.meet ? 'Meet · ' + e.meet : 'Meeting details to come', 'Objective · ' + e.goal);
      if (Object.keys(e.profile).length)
        lines.push('Proposed values only · no dive limits verified', ...rows(e.profile, e.system));
    }
    lines.push('Dated copy. Confirm changes with your guide in the original conversation.');
    return lines.join('\n');
  }
  return { fields, goals, statuses, unit, display, issue, rows, edition, encode, decode, describe };
})();
if (typeof module !== 'undefined') module.exports = Outing;
