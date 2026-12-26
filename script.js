const STORAGE_KEY = 'snowball-showdown';
const TOTAL_ICEBREAKERS = 56;

// Each stream reward has three ticks, saved as watch-<id>, claim-<id> and drop-<id>.
const STEPS = [
  { prefix: 'watch-', label: 'Watched 15 min' },
  { prefix: 'claim-', label: 'Claimed code' },
  { prefix: 'drop-', label: 'Redeemed' },
];

const hasTasks = DAYS.some(day => day.tasks.length > 0);
const $ = id => document.getElementById(id);

let state = load();

function emptyState() {
  return { done: {}, team: '', count: 0 };
}

function load() {
  try {
    return { ...emptyState(), ...JSON.parse(localStorage.getItem(STORAGE_KEY)) };
  } catch {
    $('storage-warning').hidden = false;
    return emptyState();
  }
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    $('storage-warning').hidden = false;
  }
}

function setDone(id, done) {
  if (done) state.done[id] = 1;
  else delete state.done[id];
}

function icebreakersDone() {
  if (!hasTasks) return state.count;
  return Object.keys(state.done).filter(id => id.startsWith('task-')).length;
}

function visibleItems() {
  return DAYS.flatMap(day => day.items).filter(item => !state.team || item.team === state.team);
}

// Drawing

function checkbox(id) {
  return `<input type="checkbox" id="${id}" ${state.done[id] ? 'checked' : ''}>`;
}

function picture(id) {
  return `<span class="mc-badge" data-badge="slot"><img src="img/${id}.webp" alt="" width="54" height="54"></span>`;
}

function rewardRow(tickId, reward, detail) {
  return `
    <li class="reward">
      ${checkbox(tickId)}
      <label for="${tickId}">${reward.name}<span class="detail">${detail}</span></label>
      ${picture(reward.id)}
    </li>`;
}

function taskRow(tickId, text) {
  return `<li class="reward">${checkbox(tickId)}<label for="${tickId}">${text}</label></li>`;
}

function dropRow(drop) {
  const details = [`${drop.type}.`, drop.team && `${drop.team} coach.`, drop.note];
  const steps = STEPS.map(step => `<label>${checkbox(step.prefix + drop.id)} ${step.label}</label>`);
  return `
    <li class="reward" id="row-${drop.id}">
      ${picture(drop.id)}
      <div role="group" aria-labelledby="name-${drop.id}">
        <h3 id="name-${drop.id}"><a href="${drop.url}">${drop.streamer}</a> on ${drop.site}: ${drop.name}</h3>
        <span class="detail">${details.filter(Boolean).join(' ')}</span>
        <div class="steps">${steps.join('')}</div>
      </div>
    </li>`;
}

function daySection(day, index) {
  const number = index + 1;
  const items = day.items
    .filter(item => !state.team || item.team === state.team)
    .map(item => rewardRow(`item-${item.id}`, item, `${item.type}, ${item.team}`));
  const tasks = day.tasks.map((task, i) => taskRow(`task-${number}-${i + 1}`, task));
  return `
    <h3>Day ${number}, ${day.date}</h3>
    <span class="detail" id="needed-${number}"></span>
    <ul>${items.join('')}${tasks.join('')}</ul>`;
}

function draw() {
  $('team').value = state.team;
  $('count').value = state.count;
  $('count').closest('.field').hidden = hasTasks;
  $('drops').innerHTML = DROPS.map(dropRow).join('');
  $('days').innerHTML = DAYS.map(daySection).join('');
  $('capes').innerHTML = CAPES.map(cape => rewardRow(`cape-${cape.id}`, cape, cape.detail)).join('');
  updateTotals();
}

function updateTotals() {
  const rewards = [
    ...DROPS.map(drop => `drop-${drop.id}`),
    ...visibleItems().map(item => `item-${item.id}`),
    ...CAPES.map(cape => `cape-${cape.id}`),
  ];
  const collected = rewards.filter(id => state.done[id]).length;
  $('bar').max = rewards.length;
  $('bar').value = collected;
  $('total').textContent = `${collected} of ${rewards.length} rewards collected`;

  const [watched, claimed, redeemed] = STEPS.map(step => DROPS.filter(drop => state.done[step.prefix + drop.id]).length);
  $('drops-left').textContent = redeemed === DROPS.length
    ? 'All stream rewards redeemed.'
    : `Left to do: watch ${DROPS.length - watched}, claim ${watched - claimed}, redeem ${claimed - redeemed}.`;
  DROPS.forEach(drop => $(`row-${drop.id}`).classList.toggle('done', Boolean(state.done[`drop-${drop.id}`])));

  DAYS.forEach((day, index) => {
    const left = day.needed - icebreakersDone();
    $(`needed-${index + 1}`).textContent = left > 0
      ? `Needs ${day.needed} icebreakers, ${left} to go`
      : `Unlocked at ${day.needed} icebreakers`;
  });
}

function drawTime() {
  const now = Date.now();
  if (now >= EVENT_END) {
    $('time').textContent = 'The event has ended.';
    return;
  }
  const started = now >= EVENT_START;
  const target = started ? EVENT_END : EVENT_START;
  const date = new Date(target).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const minutes = Math.floor((target - now) / 60000);
  const hours = Math.floor(minutes / 60);
  const left = hours >= 24 ? `${Math.floor(hours / 24)}d ${hours % 24}h` : `${hours}h ${minutes % 60}m`;
  $('time').textContent = started ? `Ends ${date} your time (${left} left)` : `Starts ${date} your time (in ${left})`;
}

// Events

// The steps happen in order, so ticking one ticks those before it
// and unticking one clears those after it.
function tickStep(stepIndex, dropId, checked) {
  STEPS.forEach((step, i) => {
    const id = step.prefix + dropId;
    if (checked ? i <= stepIndex : i >= stepIndex) setDone(id, checked);
    $(id).checked = Boolean(state.done[id]);
  });
}

document.querySelector('main').addEventListener('change', event => {
  const { id, type, checked } = event.target;
  if (type !== 'checkbox') return;
  const stepIndex = STEPS.findIndex(step => id.startsWith(step.prefix));
  if (stepIndex >= 0) tickStep(stepIndex, id.slice(STEPS[stepIndex].prefix.length), checked);
  else setDone(id, checked);
  save();
  updateTotals();
});

$('team').addEventListener('change', event => {
  state.team = event.target.value;
  save();
  draw();
});

$('count').addEventListener('input', event => {
  const number = Math.floor(event.target.valueAsNumber) || 0;
  state.count = Math.min(Math.max(number, 0), TOTAL_ICEBREAKERS);
  save();
  updateTotals();
});

// Show the number that was actually saved, in case someone typed 99.
$('count').addEventListener('blur', () => {
  $('count').value = state.count;
});

$('reset').addEventListener('click', () => {
  const ticks = Object.keys(state.done).length;
  $('reset-question').textContent = `Clear ${ticks} ${ticks === 1 ? 'tick' : 'ticks'} and your icebreaker count? This can't be undone.`;
  $('reset-dialog').showModal();
});

$('reset-cancel').addEventListener('click', () => $('reset-dialog').close());

$('reset-confirm').addEventListener('click', () => {
  state = { ...emptyState(), team: state.team };
  save();
  draw();
  $('reset-dialog').close();
});

// Keep two open tabs in sync.
window.addEventListener('storage', event => {
  if (event.key !== STORAGE_KEY) return;
  state = load();
  draw();
});

draw();
drawTime();
setInterval(drawTime, 60000);
