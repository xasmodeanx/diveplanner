// Each entry names an existing camera and an illustration on the local sheet.
// The caption is complete even when neither graphics path is available.
const FieldBook = (() => {
  const park = 'https://cpw.state.co.us/state-parks/lake-pueblo-state-park';
  const reservoir = 'https://www.usbr.gov/gp/ecao/pueblo/pueblo.html';
  const spots = [
    {
      stop: 4,
      art: 0,
      title: 'The upside-down pickup',
      text: 'Start with a circle. Local divers remember wheels pointing up and trailer rails folded over the truck. The drawing is one way those pieces might fit together.',
      clue: 'What gives away the bluff?',
      reveal:
        'Look west of the pickup in the model. A pointed shelf juts into the lake between the truck and the inlet. Can you pick it out from the East wall stop?',
    },
    {
      stop: 3,
      art: 1,
      title: 'Whiskers in the shadows',
      text: 'A catfish can disappear against a dark rock. In the sketch, follow the fine lines at the corners of its mouth. Which would catch your eye first, the whiskers or the tail?',
      clue: 'Which shapes are boulders?',
      reveal:
        'Look below the fish for broken angles and patches of shade. The rock garden is illustrated. How would you draw the difference between a rock and a resting fish?',
    },
    {
      stop: 3,
      art: 2,
      title: 'Two fins on a walleye',
      text: 'Trace the back of the fish in the drawing. See the prickly first fin and the softer fan behind it? Try drawing that outline for your buddy from memory.',
    },
    {
      stop: 3,
      art: 3,
      title: 'A crayfish close-up',
      text: 'Look past the two big pincers. Fine antennae reach out ahead of them. Imagine how small this little animal would look beside a tire. What would you hope to spot among the rocks?',
    },
    {
      stop: 1,
      art: 4,
      title: 'The moving V',
      text: 'Find the notch where two banks nearly meet. Imagine the lake rising. Which stretches of shore vanish first? In 3D you can try it with Lake elevation.',
      clue: 'Where do the junipers stop?',
      reveal:
        'Compare the scattered green crowns with the open ground around the road. The trees are scenery. The shape of the draw is a stronger clue than any single tree.',
    },
    {
      stop: 0,
      art: 5,
      title: 'The bend in Picnic Road',
      text: 'The road curls past the parking bays northwest of the inlet. Imagine stepping out of the car. Which feature would you point out to a friend seeing the lake for the first time?',
      clue: 'Can you place the cars?',
      reveal:
        'Follow the outside edge of the modeled bend on the lake side. The parked cars mark the pullout in this illustration. Check your invitation for the actual meeting place.',
    },
    {
      stop: 1,
      art: 6,
      title: 'A marker on the surface',
      text: 'A local diver remembers a buddy marking the truck with a buoy for one visit. Picture the line dropping out of sight. A buoy in this sketch doesn’t mean one will be there.',
      clue: 'What else shares the surface?',
      reveal:
        'Look for the boats in the model. Their positions are imaginary. Ask your guide how the group will account for traffic and identify its flag.',
    },
  ];
  const stories = [
    {
      stop: 2,
      art: 4,
      title: 'An older sea',
      text: 'Long before the reservoir, a sea covered this part of Colorado. Sediment became layers of rock. Follow a pale band along the bluff and imagine it continuing out of sight beneath the lake.',
      source: ['Park geology', park],
    },
    {
      stop: 1,
      art: 4,
      title: 'Water from two slopes',
      text: 'Some water makes a remarkable detour to reach Pueblo. The Fryingpan–Arkansas Project brings water across the Continental Divide. Picture a drop of mountain snowmelt ending up here in the inlet.',
      source: ['Reservoir history', reservoir],
    },
    {
      stop: 2,
      art: 5,
      title: 'Before the lake',
      text: 'Pueblo Reservoir began storing water in January 1974. Take the water away in your imagination. Can you follow the slope of the dry bank into the submerged valley?',
      source: ['Project timeline · PDF', 'https://www.usbr.gov/gp/aop/fa/fa24.pdf#page=7'],
    },
    {
      stop: 4,
      art: 0,
      title: 'A wheel at a time',
      text: 'A local diver remembers missing the truck on some visits. Picture the water growing hazy. How much of the shape can you lose and still recognize a pickup? Ask about visibility and temperature layers on the day.',
    },
    {
      stop: 1,
      art: 6,
      title: 'Above the bubbles',
      text: 'A boat crosses open water. A fishing line disappears beneath it. Now picture the same scene from below. Ask your guide about traffic, lines, the dive flag and how the team keeps mussels from traveling with gear.',
      source: ['Park activities', park + '/lake-pueblo-state-park-park-highlights'],
    },
    {
      stop: 5,
      art: 5,
      title: 'The road home',
      text: 'Picture the view in the rearview mirror. What detail would you tell someone about first? Before the outing, show your guide the route home and ask about any higher passes along the way.',
    },
  ];
  return { spots, stories };
})();
if (typeof module !== 'undefined') module.exports = FieldBook;

function createFieldGuide(byId, visit, leave) {
  const { spots, stories } = FieldBook;
  const turn = byId('story-play');
  const bonus = byId('bonus');
  let pages, index, timer;
  function pause() {
    clearTimeout(timer);
    timer = undefined;
    turn.textContent =
      pages === stories && index === stories.length - 1 ? 'Replay stories' : 'Play · 20s each';
  }
  function present() {
    turn.textContent = 'Pause stories';
    timer = setTimeout(() => {
      if (document.hidden || byId('journal').hidden || byId('explore').hidden) return pause();
      display(index + 1);
      if (index < pages.length - 1) present();
      else pause();
    }, 20000);
  }
  function display(position) {
    index = position;
    const entry = pages[index];
    const last = position === pages.length - 1;
    const tales = pages === stories;
    byId('folio').textContent =
      (tales ? 'Cove stories' : 'Spotter’s guide') + ' · ' + (index + 1) + ' / ' + pages.length;
    byId('subject').textContent = entry.title;
    byId('caption').textContent = entry.text;
    byId('journal').querySelector('.plate').style.backgroundPositionY = (entry.art * 100) / 6 + '%';
    byId('earlier').disabled = index === 0;
    byId('later').textContent = last ? 'All places' : tales ? 'Next story →' : 'Next sketch →';
    turn.hidden = !tales;
    if (timer === undefined) pause();
    bonus.hidden = !entry.clue;
    bonus.open = false;
    bonus.querySelector('summary').textContent = entry.clue || '';
    bonus.querySelector('p').textContent = entry.reveal || '';
    const link = byId('credit');
    link.hidden = !entry.source;
    if (entry.source) {
      link.href = entry.source[1];
      link.textContent = entry.source[0] + ' ↗';
    } else link.removeAttribute('href');
    visit(entry.stop);
    const panel = byId('journal');
    const rect = panel.getBoundingClientRect();
    const room = innerHeight - document.querySelector('header').getBoundingClientRect().bottom;
    if (rect.bottom > innerHeight && matchMedia('(max-width:800px)').matches)
      window.scrollBy(0, rect.top + Math.min(room, rect.height + 10) - innerHeight);
  }
  function open(book) {
    pause();
    pages = book;
    display(0);
    byId('subject').focus({ preventScroll: true });
  }
  function close() {
    pause();
    leave();
    byId(pages === stories ? 'tales' : 'spot').focus();
  }
  byId('spot').onclick = () => open(spots);
  byId('tales').onclick = () => open(stories);
  byId('shelf').onclick = close;
  byId('earlier').onclick = () => {
    if (index > 0) display(index - 1);
    if (!index) byId('later').focus({ preventScroll: true });
  };
  byId('later').onclick = () => (index === pages.length - 1 ? close() : display(index + 1));
  turn.onclick = () => {
    if (timer !== undefined) return pause();
    if (index === pages.length - 1) display(0);
    present();
  };
  // Any independent action takes control from the reader, including
  // orbiting the scene or moving keyboard focus away from Pause.
  for (const event of ['pointerdown', 'keydown', 'click', 'focusin', 'wheel', 'touchmove']) {
    document.addEventListener(
      event,
      (e) => {
        const activation =
          e.target === turn &&
          (['pointerdown', 'click', 'focusin'].includes(event) ||
            (event === 'keydown' && ['Enter', ' '].includes(e.key)));
        if (timer !== undefined && !activation) pause();
      },
      { capture: true, passive: true },
    );
  }
  window.addEventListener('blur', () => {
    if (timer !== undefined) pause();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  byId('books').hidden = false;
  return { pause };
}
