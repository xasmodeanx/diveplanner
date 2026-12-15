// The outing and the worksheet can run before the first graphics request.
(() => {
  'use strict';
  if (typeof shapes === 'undefined' || typeof Outing === 'undefined' || typeof Site === 'undefined') return;
  const $ = (id) => document.getElementById(id);
  const all = (sel) => Array.from(document.querySelectorAll(sel));
  const click = (id, fn) => $(id).addEventListener('click', fn);
  const show = (id, visible) => ($(id).hidden = !visible);
  function el(tag, text, parent, cls = '') {
    const node = document.createElement(tag);
    node.className = cls;
    node.textContent = text;
    parent.append(node);
    return node;
  }
  function icon(node, key) {
    // Only statically bundled paths enter the SVG.
    node.innerHTML = '<svg class="glyph" aria-hidden="true" viewBox="0 0 24 24">' + shapes[key] + '</svg>';
  }
  all('[data-i]').forEach((n) => icon(n, n.dataset.i));
  click('theme', () => {
    const root = document.documentElement;
    const light = root.dataset.theme === 'night';
    root.dataset.theme = light ? 'day' : 'night';
    const button = $('theme');
    icon(button, light ? 'Moon' : 'Sun');
    button.title = light ? 'Use dark theme' : 'Use light theme';
    button.setAttribute('aria-label', button.title);
  });
  function fill(id, options) {
    options.forEach((v) => $(id).add(new Option(v, v)));
  }
  function check(parent, key, label, checked = false) {
    const row = el('label', '', $(parent), 'check');
    const box = el('input', '', row);
    box.type = 'checkbox';
    box.id = key;
    box.checked = checked;
    row.append(label);
    return box;
  }
  function report(text) {
    if (document.body.classList.contains('full')) expand(false);
    $('status').firstElementChild.textContent = text;
    show('status', true);
  }
  $('status').querySelector('button').onclick = () => show('status', false);
  let dirty = false,
    group = null,
    scene = null,
    independent = false;
  let system = 'US',
    profile = {},
    selected = -1;
  function changed() {
    dirty = true;
  }
  window.addEventListener('beforeunload', (event) => {
    if (dirty) {
      event.preventDefault();
      event.returnValue = true;
    }
  });
  document.addEventListener('input', (e) => {
    if (e.target.closest('#plan,#brief,#composer')) changed();
  });
  function top() {
    document.querySelector('aside').scrollTop = 0;
    window.scrollTo(0, 0);
  }
  function mode(tab) {
    if (document.body.classList.contains('full')) expand(false);
    document.body.dataset.mode = tab;
    for (const id of ['explore', 'plan', 'brief']) show(id, tab === id);
    all('nav button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab === tab));
    if (tab === 'brief') briefing();
    if (tab !== 'explore') pause();
    top();
  }
  all('button[data-tab]').forEach((b) => (b.onclick = () => mode(b.dataset.tab)));
  document.querySelector('nav').onkeydown = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const buttons = all('nav button');
    const b = buttons[(buttons.indexOf(e.target) + (e.key === 'ArrowRight' ? 1 : 2)) % 3];
    b.click();
    b.focus();
  };
  function modal(title) {
    pause();
    const box = $('modal');
    $('title').textContent = title;
    $('modal-status').textContent = '';
    $('content').replaceChildren();
    show('composer', false);
    show('edition-view', false);
    show('manual', false);
    if (!box.open) box.showModal();
    box.scrollTop = 0;
    return $('content');
  }
  click('close', () => $('modal').close());
  function help() {
    const dest = modal('At the lake');
    el(
      'p',
      'Juniper Breaks · Picnic Road, Lake Pueblo State Park, Colorado. Confirm your meeting spot, park access, gear, fees and conditions with the person leading your outing.',
      dest,
    );
    for (const [text, href] of [
      ['Park access & passes', 'https://cpw.state.co.us/state-parks/lake-pueblo-state-park'],
      ['Colorado water activities & diving rules', 'https://cpw.state.co.us/activities/water-activities'],
      [
        'USGS aerial imagery',
        'https://imagery.nationalmap.gov/arcgis/rest/services/USGSNAIPPlus/ImageServer',
      ],
      ['2023 Pueblo Reservoir survey', 'https://data.usbr.gov/catalog/4596/item/133939'],
      ['USGS reservoir gauge', 'https://waterdata.usgs.gov/monitoring-location/USGS-07099350/'],
      ['Colorado Springs dive center', 'https://www.diventures.com/locations/colorado-springs/'],
      ['DAN emergency resources', 'https://dan.org/health-medicine/medical-services/emergency-assistance/'],
    ]) {
      const a = el('a', text + ' ↗', dest);
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    el('h3', 'About the illustration', dest);
    el(
      'p',
      'The Bureau of Reclamation mapped the lakebed on a five-foot grid. The opening waterline uses a historical USGS reading. Move Lake elevation in View options to watch the inlet change shape. The lines mark ten feet of elevation.',
      dest,
    );
    el(
      'p',
      'Drag to orbit. Pinch or scroll to zoom. Choose a place for a closer look. The swim shows relative depth over a sample journey, independent of your plan.',
      dest,
    );
    el(
      'p',
      'The wreck is a reconstruction based on local dives. Hiding it restores the survey terrain beneath it. The exact position, trailer shape and orientation remain uncertain. The road and bays follow USGS aerial imagery. Visible trails are partial. The compass points to geographic north on this model. Wildlife, visibility and lighting are illustrative.',
      dest,
    );
    el('h3', 'Taking it with you', dest);
    el(
      'p',
      'Open an invitation and save the text copy before leaving coverage. The link itself needs the site to load. Your personal notes are separate. Save them from Briefing.',
      dest,
    );
  }
  click('help', help);
  click('resources', help);

  // Plan edits update exactly one source quantity. A unit change redraws only.
  fill('goal', Outing.goals);
  fill('edition', Outing.statuses);
  const inputs = {};
  for (const [key, [name]] of Object.entries(Outing.fields)) {
    const label = el('label', '', $('numbers'));
    const caption = el('span', name, label);
    const input = el('input', '', label);
    input.id = key;
    input.inputMode = 'decimal';
    input.placeholder = '—';
    input.autocomplete = 'off';
    input.addEventListener('input', () => {
      const raw = input.value.trim();
      if (raw) profile[key] = [raw, Outing.unit(key, system)];
      else delete profile[key];
      validate();
    });
    inputs[key] = { caption, input, name };
  }
  function validate() {
    const message = Outing.issue(profile);
    $('issue').textContent = message;
    show('issue', !!message);
    return message;
  }
  function goalLink() {
    show('findGoal', $('goal').selectedIndex > 0);
  }
  $('goal').addEventListener('change', goalLink);
  click('findGoal', () => explore([0, 4, 2, 3, 1][$('goal').selectedIndex]));
  function drawPlan() {
    goalLink();
    $('units').value = system;
    for (const [key, { caption, input, name }] of Object.entries(inputs)) {
      const unit = Outing.unit(key, system);
      caption.textContent = name + ' (' + unit + ')';
      input.value = Outing.display(profile[key], unit);
    }
    validate();
  }
  $('units').onchange = () => {
    if (validate()) {
      $('units').value = system;
      return;
    }
    system = $('units').value;
    drawPlan();
  };
  drawPlan();
  [
    'Confirm meeting details and park access',
    'Review conditions with the guide',
    'Arrange gear, rentals and fills',
    'Discuss dive flag and emergency roles',
    'Check cleaning and travel arrangements',
  ].forEach((s, i) => check('kit', 'kit' + i, s));
  click('reset', () => {
    if (
      !confirm(
        'Clear this personal profile, objective and packing checklist? Your notes and invitation will stay.',
      )
    )
      return;
    profile = {};
    $('goal').selectedIndex = 0;
    all('#kit input').forEach((n) => (n.checked = false));
    drawPlan();
  });
  function briefing() {
    const suspended = group?.status === 'Canceled' && !independent;
    const state = suspended ? 'Canceled' : $('outcome').value;
    $('outcome').parentElement.hidden = suspended;
    const canceled = state === 'Canceled';
    const prep = state === 'Preparing' || state === 'Changed';
    const team = $('sweep').value;
    const goal = $('goal').value;
    const copy = $('spoken');
    copy.replaceChildren();
    $('brief-context').replaceChildren();
    if (group)
      el(
        'div',
        'Received · ' +
          group.code +
          ' · ' +
          group.status +
          ' · ' +
          group.date +
          (suspended
            ? '. Check the cancellation with the group.'
            : '. This rehearsal uses your personal draft.'),
        $('brief-context'),
        group.status === 'Canceled' ? 'notice' : 'paper',
      );
    if (group?.status === 'Canceled') {
      const change = el(
        'button',
        suspended ? 'Rehearse a separate personal dive' : 'Return to cancellation',
        $('brief-context'),
        'outline wide',
      );
      change.onclick = () => {
        independent = !independent;
        briefing();
      };
    }
    show('sweep-label', prep);
    const say = el('article', '', copy);
    el('small', 'Opening words', say);
    const intro = canceled
      ? '“Our outing is canceled. Let’s make sure everyone has the update.”'
      : state === 'Returned'
        ? '“What surprised you? Let’s compare what each of us actually saw with the plan.”'
        : state === 'Ended early'
          ? '“We finished early. Let’s talk about what changed and how everyone is doing.”'
          : state === 'Changed'
            ? '“Our plan has changed. Let’s walk through the differences together before we decide what comes next.”'
            : '“Welcome to Juniper Breaks! Let’s find the inlet together and take a look beneath the bluff.”';
    el('p', intro, say);
    if (prep) {
      const suggestion = [
        'Which part of the site would you most like to see?',
        'Let’s look for the wheels and the folded trailer in the model. What else would you enjoy if we miss the truck?',
        'Trace the bluff with me. Can you see how the wall continues below the water?',
        'Have a look among the rocks. Which animals would you like to spot?',
        'Let’s pick out the parking area and the V-shaped inlet on the model.',
      ][$('goal').selectedIndex];
      el('p', '“' + suggestion + '”', say);
      const problem = validate();
      el('h3', 'Your proposal', copy);
      el(
        'div',
        problem || ['Objective · ' + goal, ...Outing.rows(profile, system)].join('\n'),
        copy,
        problem ? 'notice' : 'paper',
      );
      el('p', 'Confirm the actual limits, conditions and gas plan with your team.', copy);
    }
    const prompts = (title, lines) => {
      el('h3', title, copy);
      const ul = el('ul', '', copy);
      lines.forEach((t) => el('li', t, ul));
    };
    if (prep) {
      prompts('Before entering', [
        'Introduce the group. Ask about goals, experience, comfort, gear and buddy assignments.',
        team === 'No sweep'
          ? 'Who will account for the back of the group without a sweep?'
          : team === 'With a sweep'
            ? 'Who accepts the sweep role and how will you communicate?'
            : 'Decide whether anyone will act as sweep.',
        'Compare the entry, exit and alternatives with conditions here. Discuss visibility, temperature, boat traffic, lines and other hazards.',
        'Confirm the dive flag arrangement, signals, recalls and lost buddy plan. Include light signals if applicable.',
        'Review emergency roles, communications, equipment locations, oxygen, first aid, access and backup arrangements.',
      ]);
      prompts('Rehearse the swim', [
        'How will you check in on comfort, spacing and gas? What would change or end the plan?',
        'Which landmarks can you point out? What if the group never sees the pickup?',
      ]);
    }
    prompts(
      canceled ? 'Follow up' : 'Back on shore',
      canceled
        ? [
            'Reach every participant through your usual channel. Do not assume a link was read.',
            'Keep any future outing separate from this cancellation.',
          ]
        : [
            'Account for the group. Invite each diver to describe their own experience.',
            'Compare actual time, depth and sightings individually. Review logs, cleanup, next steps and travel plans.',
          ],
    );
  }
  $('sweep').onchange = $('outcome').onchange = briefing;
  function download(name, text) {
    const a = document.createElement('a');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    a.download = name + '.txt';
    a.href = url;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  click('saveNotes', () => {
    const suspended = group?.status === 'Canceled' && !independent;
    const text = [
      'Juniper Breaks · Private worksheet',
      new Date().toISOString(),
      suspended ? 'Received outing ' + group.code + ' canceled.' : $('outcome').value,
      ...(suspended || $('outcome').value === 'Canceled'
        ? []
        : [
            'Personal proposal only · no dive limits verified',
            $('goal').value,
            validate() || Outing.rows(profile, system).join('\n'),
            ...all('#kit input').map((n) => (n.checked ? '[x] ' : '[ ] ') + n.parentElement.textContent),
          ]),
      ...all('#notes textarea').map((n) => n.parentElement.firstChild.textContent + '\n' + n.value),
    ];
    download('juniper-private-worksheet', text.join('\n\n'));
  });

  // Outgoing and incoming copies never share the draft object.

  function identifier() {
    return Array.from(crypto.getRandomValues(new Uint8Array(3)), (n) => n.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();
  }
  $('code').textContent = identifier();
  function compose() {
    modal('Invite your group');
    show('composer', true);
    const cancel = $('edition').value === 'Canceled';
    show('proposal', !cancel);
    show('meeting', !cancel);
    $('message').parentElement.hidden = cancel;
    $('personal-label').textContent = cancel ? 'Include display name' : 'Include a name and welcome';

    show('personal', $('personalize').checked);
  }
  click('share', compose);
  $('edition').onchange = compose;
  $('personalize').onchange = () => show('personal', $('personalize').checked);
  click('newCode', () => {
    if (!confirm('Start another outing? This clears the invitation form. Your personal plan will stay.'))
      return;
    $('code').textContent = identifier();
    for (const k of ['date', 'host', 'message', 'meet']) $(k).value = '';
    $('edition').selectedIndex = 0;
    $('include').checked = $('personalize').checked = false;
    compose();
  });
  function viewEdition(e, editing = false) {
    modal(editing ? 'Preview invitation' : 'Your invitation');
    show('edition-view', true);
    $('edition-text').textContent = Outing.describe(e);
    $('copyAdvice').textContent = editing
      ? 'Send a fresh link for changes or cancellation. Older copies won’t update.'
      : 'Save a copy before leaving coverage. The sender’s name and details are unverified.';
    show('editInvite', editing);
    show('revise', !editing);
    $('copyLink').hidden = location.protocol === 'file:';
    if (location.protocol === 'file:') $('copyAdvice').textContent += ' In a local file, use the text copy.';
    const link = location.origin + location.pathname + Outing.encode(e);
    $('copyLink').onclick = async () => {
      try {
        await navigator.clipboard.writeText(link);
        $('modal-status').textContent = 'Link copied. Send it through your usual group channel.';
      } catch {
        show('manual', true);
        $('url').value = link;
        $('url').select();
        $('modal-status').textContent = 'Automatic copy failed. Copy the selected link manually.';
      }
    };
    $('saveEdition').onclick = () =>
      download(
        'juniper-' + e.code + '-' + e.status,
        'Juniper Breaks · Lake Pueblo\n' +
          Outing.describe(e) +
          '\n\nSite illustration only. Confirm navigation, limits and briefing with your team.',
      );
  }
  click('editInvite', compose);
  click('preview', () => {
    const opt = $('personalize').checked;
    const status = $('edition').value;
    const include = $('include').checked && status !== 'Canceled';
    try {
      if (!$('date').value || !$('date').validity.valid) throw Error('Choose an outing date.');
      if (include && validate()) throw Error($('issue').textContent);
      const outgoing = Outing.edition({
        code: $('code').textContent,
        date: $('date').value,
        issued: new Date().toISOString(),
        status,
        host: opt ? $('host').value.trim() : '',
        message: opt && status !== 'Canceled' ? $('message').value.trim() : '',
        meet: $('meet').value.trim(),
        goal: include ? $('goal').value : Outing.goals[0],
        system: include ? system : 'US',
        profile: include ? structuredClone(profile) : {},
      });
      viewEdition(outgoing, true);
    } catch (error) {
      $('modal-status').textContent = error.message;
    }
  });
  click('revise', () => {
    if (
      !group ||
      !confirm(
        'For the organizer. Replace the invitation form with this outing’s date and code? Re-enter any message and select any proposal separately.',
      )
    )
      return;
    $('date').value = group.date;
    $('code').textContent = group.code;
    $('edition').value = 'Changed';
    $('meet').value = group.meet;
    $('personalize').checked = $('include').checked = false;
    $('host').value = $('message').value = '';
    compose();
  });
  click('received', () => viewEdition(group));
  click('readGroup', () => viewEdition(group));
  click('copyGroup', () => {
    if (!group || group.status === 'Canceled') return;
    if (!confirm('Replace your personal objective and profile with this proposal? Notes will stay.')) return;
    system = group.system;
    profile = structuredClone(group.profile);
    $('goal').value = group.goal;
    drawPlan();
    changed();
  });
  function receive(e) {
    group = e;
    independent = false;
    $('received').textContent = e.status + ' · ' + e.date + ' · ' + e.code + '  /  View dated copy';
    $('received').classList.toggle('canceled', e.status === 'Canceled');
    show('received', true);
    show('group-tools', true);
    show(
      'copyGroup',
      e.status !== 'Canceled' && (e.goal !== Outing.goals[0] || !!Object.keys(e.profile).length),
    );
    if (document.body.dataset.mode === 'brief') briefing();
  }
  function incoming() {
    const raw = location.hash;
    const legacy = Array.from(new URLSearchParams(location.search).keys()).some((k) =>
      /^(first|last|email|id|sweep|alt|gas|depth|time|start|turn|res|pool|hdg|units|night|pro)$/i.test(k),
    );
    if (!raw && !legacy) return;
    show('status', false);
    try {
      history.replaceState(null, '', location.pathname + (legacy ? '' : location.search));
    } catch {}
    if ($('welcome').open) show('link-error', false);
    let next;
    try {
      if (legacy) throw Error();
      next = Outing.decode(raw);
    } catch {
      const message =
        'This link is incomplete or unsupported. Nothing was imported. Ask the sender for a new invitation.';
      if ($('welcome').open) {
        $('link-error').textContent = message;
        show('link-error', true);
      } else if ($('modal').open) $('modal-status').textContent = message;
      else report(message);
      return;
    }
    if (document.body.classList.contains('full')) expand(false);
    if ($('welcome').open && !group) {
      receive(next);
      const panel = $('arrival');
      panel.replaceChildren();
      el('small', next.status + ' · ' + next.date + ' MT', panel);
      if (next.host) el('strong', 'From ' + next.host, panel);
      el(
        'p',
        next.status === 'Canceled'
          ? 'This outing is canceled.'
          : next.message || 'Join us at Juniper Breaks.',
        panel,
      );
      if (next.meet) el('div', 'Meet · ' + next.meet, panel);
      if (next.goal !== Outing.goals[0]) el('div', 'Objective · ' + next.goal, panel);
      const more = el('details', '', panel);
      el(
        'summary',
        Object.keys(next.profile).length ? 'View proposed values & edition' : 'View edition details',
        more,
      );
      el('div', Outing.describe(next), more, 'fine');
      el('div', 'Dated copy · Confirm updates with your guide.', panel, 'fine');
      $('arrival').className = next.status === 'Canceled' ? 'notice' : 'paper';
      show('arrival', true);
      show('hello', false);
      $('welcome').scrollTop = 0;
    } else {
      const old = group ? '\n\nAlready open\n' + Outing.describe(group) : '';
      if (
        confirm(
          'View this dated copy instead? Your personal draft stays unchanged.\n\n' +
            Outing.describe(next) +
            old,
        )
      ) {
        receive(next);
        if (welcome.open) welcome.close();
        viewEdition(next);
      }
    }
  }
  document.body.classList.add('interactive');
  const welcome = $('welcome');
  welcome.close();
  welcome.showModal();
  click('enter', () =>
    setTimeout(() => document.querySelector('nav button').focus({ preventScroll: true }), 0),
  );
  window.addEventListener('hashchange', incoming);
  mode('explore');
  incoming();
  welcome.scrollTop = 0;
  // A single rehearsal cursor drives chart, phase label, camera and buddy positions.
  const mobile = matchMedia('(max-width:800px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let t = 0,
    playing = false,
    diver = false,
    night = false,
    clarity = 0,
    frame,
    prior;
  const flags = {};
  const pins = [];
  const pool = $('pool');
  Object.assign(pool, { min: Site.level.min, max: Site.level.max, step: 0.01, value: Site.level.reference });
  function changePool(value) {
    pool.value = value;
    const elevation = pool.valueAsNumber;
    const label = elevation.toFixed(2) + ' ft';
    $('pool-value').textContent = label;
    pool.setAttribute('aria-valuetext', label + ' NGVD 29');
    $('pool-badge').textContent = 'Simulated · ' + label;
    show('pool-badge', elevation !== Site.level.reference);
    // This strip depicts the camera only. It never reads worksheet quantities.
    const trace = Array.from({ length: 201 }, (_, i) => {
      const depth = elevation - Site.level.origin - Site.position(i / 200, elevation)[1];
      return [i * 2.5, 3 + depth * 0.65].join(',');
    }).join(' L');
    $('profile').setAttribute('d', 'M0,0 L' + trace + ' L500,0');
    scene?.level(elevation);
  }
  pool.oninput = () => changePool(pool.valueAsNumber);
  click('pool-reset', () => changePool(Site.level.reference));
  changePool(Site.level.reference);
  function draw() {
    $('progress').value = Math.round(t * 1000);
    const chapter = Site.chapter(t);
    $('chapter').textContent = chapter;
    $('progress').setAttribute('aria-valuetext', chapter + ' · ' + Math.round(t * 100) + '%');
    $('cursor').setAttribute('x1', 1 + 498 * t);
    $('cursor').setAttribute('x2', 1 + 498 * t);
    scene?.seek(t);
  }
  function pause() {
    playing = false;
    cancelAnimationFrame(frame);
    icon($('play'), 'Play');
    $('play').setAttribute('aria-label', t === 1 ? 'Replay swim' : 'Play swim');
  }
  function tick(now) {
    if (!playing) return;
    t = Math.min(1, t + Math.min(now - prior, 120) / 60000);
    prior = now;
    draw();
    if (t === 1) pause();
    else frame = requestAnimationFrame(tick);
  }
  click('play', () => {
    if (playing) return pause();
    if (t >= 1) t = 0;
    if (!diver) scene.overview();
    playing = true;
    prior = performance.now();
    icon($('play'), 'Pause');
    $('play').setAttribute('aria-label', 'Pause swim');
    frame = requestAnimationFrame(tick);
  });
  all('#seekmarks button').forEach(
    (b) =>
      (b.onclick = () => {
        pause();
        t = Number(b.dataset.position) / 1000;
        if (!diver) scene.overview();
        draw();
      }),
  );
  $('progress').oninput = () => {
    pause();
    t = Number($('progress').value) / 1000;
    draw();
  };
  function perspective(first) {
    diver = first;
    $('perspective').lastElementChild.textContent = first ? 'Site view' : 'Diver view';
    icon($('perspective').firstElementChild, first ? 'Map' : 'Eye');
    scene?.perspective(first);
    if (!first) scene?.overview();
    draw();
  }
  click('perspective', () => perspective(!diver));
  function explore(index) {
    pause();
    if (diver) perspective(false);
    selected = index;
    if (document.body.dataset.mode !== 'explore') mode('explore');
    show('story', index >= 0);
    show('places', index < 0);
    document.querySelector('.hero').hidden = index >= 0;
    pins.forEach((p, i) => p.classList.toggle('active', i === index));
    if (index >= 0) {
      const [name, title, description] = Site.stops[index];
      $('step').textContent = index + 1 + ' / ' + Site.stops.length + '  ·  ' + name;
      $('place').textContent = title;
      $('storytext').textContent = description;
      $('next').textContent = index === Site.stops.length - 1 ? 'Debrief' : 'Next stop →';
      $('previous').disabled = index === 0;
      show('jump', index > 0 && index < 5 && !!scene);
      scene?.focus(index);
    } else scene?.overview();
    top();
  }
  Site.stops.forEach(([name, title, , , symbol], i) => {
    function place(parent) {
      const b = el('button', '', $(parent));
      b.onclick = () => explore(i);
      icon(el('span', '', b, 'medal'), symbol);
      return b;
    }
    const b = place('stops');
    const label = el('div', name, b);
    el('em', title, label);
    icon(el('span', '', b), 'ChevronRight');
    if (i === Site.stops.length - 1) return;
    const pin = place('pins');
    pin.firstChild.className = '';
    pin.firstChild.dataset.i = symbol;
    pin.append(name);
    pins.push(pin);
  });
  click('walk', () => explore(0));
  click('back', () => explore(-1));
  click('jump', () => {
    pause();
    t = [0, 0, 0.23, 0.31, 0.535][selected];
    perspective(true);
    top();
  });
  click('next', () => {
    if (selected !== Site.stops.length - 1) return explore(selected + 1);
    const body = modal('Back on shore');
    el(
      'p',
      'Who saw something unexpected? What changed from the original plan? Start with each person’s own account.',
      body,
    );
    el('p', 'Compare observations with the preview and note questions for your next visit.', body);
    el('button', 'Open debrief notes', body, 'primary wide').onclick = () => {
      $('modal').close();
      mode('brief');
      $('after').focus();
    };
  });
  click('previous', () => explore(selected - 1));
  click('overview', () => {
    pause();
    if (document.body.dataset.mode === 'explore') explore(-1);
    else perspective(false);
  });
  click('north', () => {
    pause();
    if (document.body.dataset.mode === 'explore') explore(-1);
    else perspective(false);
    scene.northUp();
  });
  click('night', () => {
    night = !night;
    scene.lighting(night);
    $('night').setAttribute('aria-pressed', night);
    icon($('night'), night ? 'Sun' : 'Moon');
  });
  click('water', () => {
    clarity = (clarity + 1) % 3;
    $('water').lastElementChild.textContent = ['Clear water', 'Lake water', 'Cutaway'][clarity];
    scene.water(clarity);
  });
  click('closer', () => scene.zoom(0.8));
  click('farther', () => scene.zoom(1.25));
  function expand(full) {
    document.body.classList.toggle('full', full);
    const btn = $('expand');
    icon(btn, full ? 'Minimize2' : 'Maximize2');
    btn.title = full ? 'Exit expanded view' : 'Expand view';
    btn.setAttribute('aria-label', btn.title);
    top();
  }
  click('expand', () => expand(!document.body.classList.contains('full')));
  function options(active) {
    show('options', active);
    scene?.layers();
    $('layers').setAttribute('aria-expanded', active);
  }
  click('layers', () => options($('options').hidden));
  document.addEventListener('click', (e) => {
    if (!$('options').hidden && !e.target.closest('.top-right')) options(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!$('options').hidden) {
        options(false);
        $('layers').focus({ preventScroll: true });
      } else if (document.body.classList.contains('full')) expand(false);
    }
  });
  for (const [k, name] of Object.entries({
    wreck: 'Wreck reconstruction',
    labels: 'Landmarks',
    route: 'Swim path',
    buddies: 'Buddy pair',
    contours: 'Contours',
    trees: 'Trees',
    boats: 'Boats',
    animals: 'Wildlife',
    motion: 'Ambient motion',
  })) {
    flags[k] = k !== 'motion' || !reduced.matches;
    const input = check('options', 'layer-' + k, name, flags[k]);
    input.onchange = () => {
      flags[k] = input.checked;
      scene?.layers();
    };
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  mobile.addEventListener('change', () => {
    if (document.body.dataset.mode !== 'explore') pause();
  });
  draw();
  function unavailable() {
    pause();
    expand(false);
    document.body.classList.remove('ready');
    scene = null;
    show('jump', false);
    $('scene-status').textContent = '3D is unavailable. Explore the stops below or continue with your plan.';
    $('map').replaceChildren();
  }
  function script(path) {
    return new Promise((resolve, reject) => {
      const tag = document.createElement('script');
      tag.src = path;
      tag.onload = resolve;
      tag.onerror = reject;
      document.head.append(tag);
    });
  }
  async function start() {
    const timer = setTimeout(
      () => ($('scene-status').textContent = 'Still loading the scene. Your guide and plan are available.'),
      8000,
    );
    try {
      if (typeof THREE === 'undefined') await script('vendor/three.min.js');
      if (!THREE.OrbitControls) await script('vendor/OrbitControls.js');
      // Factories have no evaluation-time dependencies. Local file origins
      // block module imports, so load the same sources as classic scripts.
      const modules = JSON.parse($('scene-modules').textContent);
      if (typeof createScene === 'undefined') {
        await Promise.all(
          modules.map((name) =>
            location.protocol === 'file:' ? script('src/' + name + '.js') : import('./' + name + '.js'),
          ),
        );
      }
      scene = createScene($('map'), pins, flags, pause, unavailable, reduced.matches);
      document.body.classList.add('ready');
      if (selected >= 0) scene.focus(selected);
      show('jump', selected > 0 && selected < 5);
    } catch (e) {
      unavailable();
      console.warn('Scene unavailable', e);
    } finally {
      clearTimeout(timer);
    }
  }
  start();
})();
