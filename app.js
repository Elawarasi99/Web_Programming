const STORAGE_KEY = 'maya-chen-research-site-v1';

const initialState = {
  areas: [
    { id: 'climate', title: 'Climate & everyday life', description: 'Understanding how climate change reshapes the routines, choices, and possibilities of daily life.', symbol: '◌' },
    { id: 'data', title: 'Data for the common good', description: 'Building accountable data practices that make public-interest decisions more transparent.', symbol: '⌘' },
    { id: 'cities', title: 'Cities in transition', description: 'Exploring how urban communities can move toward more equitable, low-carbon futures.', symbol: '⌂' }
  ],
  projects: [
    { id: 'cooling-neighbourhoods', title: 'Cooling Neighbourhoods', description: 'Co-designing heat maps and community-led responses with residents in three urban districts.', areaId: 'climate', status: 'In progress', year: '2025–27' },
    { id: 'open-city-data', title: 'The Open City Atlas', description: 'A practical toolkit for making municipal data more useful, legible, and accountable.', areaId: 'data', status: 'In progress', year: '2024–26' },
    { id: 'everyday-energy', title: 'Everyday Energy Futures', description: 'Learning how households imagine and shape fairer transitions to clean energy.', areaId: 'cities', status: 'Completed', year: '2022–24' }
  ],
  publications: [
    { id: 'careful-data', title: 'Careful data: accountability in the everyday smart city', authors: 'M. Chen, A. Patel & S. Okafor · Journal of Urban Technology', year: '2025', url: '' },
    { id: 'heat-together', title: 'Mapping heat together: a community-led approach to urban climate knowledge', authors: 'M. Chen & R. Alvarez · Environment and Planning C', year: '2024', url: '' },
    { id: 'energy-practices', title: 'Energy transition as an everyday practice', authors: 'M. Chen, L. Moreau & K. Singh · Energy Research & Social Science', year: '2023', url: '' }
  ],
  enquiries: []
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && ['areas', 'projects', 'publications', 'enquiries'].every((key) => Array.isArray(saved[key]))) return saved;
  } catch {
    return structuredClone(initialState);
  }
  return structuredClone(initialState);
}

let state = loadState();
let activeFilter = 'all';
let activeEnquiryId = null;
let editingItem = null;
let toastTimer;

const byId = (id) => document.getElementById(id);
const make = (tag, className, text) => {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
};
const saveState = () => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    showToast('Could not save changes in this browser.');
    return false;
  }
};

function showToast(message) {
  const toast = byId('toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2600);
}

function renderAreas() {
  const grid = byId('research-grid');
  grid.replaceChildren();
  state.areas.forEach((area, index) => {
    const card = make('article', 'research-card');
    card.append(make('span', 'card-number', `0${index + 1} / 0${state.areas.length}`));
    card.append(make('span', 'research-symbol', area.symbol || '✳'));
    card.append(make('h3', '', area.title));
    card.append(make('p', '', area.description));
    grid.append(card);
  });
  if (!state.areas.length) grid.append(make('p', 'empty-list', 'Research areas will be shared here soon.'));
}

function renderProjects() {
  const filters = byId('project-filters');
  filters.replaceChildren();
  const allButton = make('button', 'filter-chip', 'All projects');
  allButton.type = 'button';
  allButton.setAttribute('aria-pressed', String(activeFilter === 'all'));
  allButton.addEventListener('click', () => setFilter('all'));
  filters.append(allButton);
  state.areas.forEach((area) => {
    const button = make('button', 'filter-chip', area.title);
    button.type = 'button';
    button.setAttribute('aria-pressed', String(activeFilter === area.id));
    button.addEventListener('click', () => setFilter(area.id));
    filters.append(button);
  });

  const grid = byId('project-grid');
  grid.replaceChildren();
  const projects = state.projects.filter((project) => activeFilter === 'all' || project.areaId === activeFilter);
  projects.forEach((project) => {
    const area = state.areas.find((item) => item.id === project.areaId);
    const card = make('article', 'project-card');
    const visual = make('div', 'project-visual');
    visual.setAttribute('aria-hidden', 'true');
    visual.append(make('span', 'project-label', area?.title || 'Independent project'));
    const body = make('div', 'project-body');
    body.append(make('h3', '', project.title));
    body.append(make('p', '', project.description));
    const meta = make('div', 'project-meta');
    meta.append(make('span', 'project-status', project.status));
    meta.append(make('span', '', project.year));
    body.append(meta);
    card.append(visual, body);
    grid.append(card);
  });
  if (!projects.length) grid.append(make('p', 'empty-list', 'No projects in this area just yet.'));
}

function setFilter(filter) {
  activeFilter = filter;
  renderProjects();
}

function safeExternalUrl(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function renderPublications() {
  const list = byId('publication-list');
  list.replaceChildren();
  state.publications.forEach((publication) => {
    const row = make('article', 'publication-row');
    row.append(make('span', 'pub-year', publication.year));
    const details = make('div');
    details.append(make('h3', '', publication.title));
    details.append(make('p', '', publication.authors));
    row.append(details);
    const url = safeExternalUrl(publication.url);
    if (url) {
      const link = make('a', 'pub-link', 'Read paper ↗');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      row.append(link);
    } else {
      row.append(make('span', 'pub-link', 'Publication'));
    }
    list.append(row);
  });
  if (!state.publications.length) list.append(make('p', 'empty-list', 'Publications will be shared here soon.'));
}

function renderStats() {
  const stats = byId('workspace-stats');
  stats.replaceChildren();
  [
    [state.areas.length, 'Research areas'],
    [state.projects.length, 'Projects'],
    [state.enquiries.filter((item) => item.status !== 'Closed').length, 'Open enquiries']
  ].forEach(([count, label]) => {
    const card = make('div', 'stat-card');
    card.append(make('strong', '', String(count)), make('span', '', label));
    stats.append(card);
  });
}

function titleCase(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function renderContentManager() {
  const kind = byId('content-kind').value;
  const collection = state[kind];
  const container = byId('content-manager');
  byId('content-kind-title').textContent = titleCase(kind === 'areas' ? 'research areas' : kind);
  container.replaceChildren();
  collection.forEach((item) => {
    const row = make('div', 'manage-row');
    const info = make('div');
    info.append(make('h4', '', item.title));
    let summary = item.description || item.authors || '';
    if (kind === 'projects') summary = `${state.areas.find((area) => area.id === item.areaId)?.title || 'No area'} · ${item.status} · ${item.year}`;
    if (kind === 'publications') summary = `${item.authors} · ${item.year}`;
    info.append(make('p', '', summary));
    const actions = make('div', 'manage-actions');
    const edit = make('button', 'small-action', 'Edit');
    edit.type = 'button';
    edit.addEventListener('click', () => openContentDialog(kind, item));
    const remove = make('button', 'small-action danger', 'Delete');
    remove.type = 'button';
    remove.addEventListener('click', () => deleteContent(kind, item));
    actions.append(edit, remove);
    row.append(info, actions);
    container.append(row);
  });
  if (!collection.length) container.append(make('p', 'empty-state', 'Nothing here yet. Add an item to get started.'));
}

function deleteContent(kind, item) {
  if (kind === 'areas' && state.projects.some((project) => project.areaId === item.id)) {
    showToast('Move or remove this area’s projects before deleting it.');
    return;
  }
  if (!window.confirm(`Delete “${item.title}”? This cannot be undone.`)) return;
  state[kind] = state[kind].filter((entry) => entry.id !== item.id);
  if (kind === 'areas' && activeFilter === item.id) activeFilter = 'all';
  saveState();
  renderAll();
  showToast('Item deleted.');
}

function addField(container, labelText, name, value, options = {}) {
  const label = make('label', '', labelText);
  let input;
  if (options.choices) {
    input = document.createElement('select');
    options.choices.forEach(([optionValue, optionLabel]) => {
      const option = document.createElement('option');
      option.value = optionValue;
      option.textContent = optionLabel;
      input.append(option);
    });
    if (value) input.value = value;
  } else if (options.multiline) {
    input = document.createElement('textarea');
    input.rows = options.rows || 3;
    input.value = value || '';
  } else {
    input = document.createElement('input');
    input.type = options.type || 'text';
    input.value = value || '';
  }
  input.name = name;
  input.required = options.required !== false;
  if (options.maxLength) input.maxLength = options.maxLength;
  if (options.placeholder) input.placeholder = options.placeholder;
  label.append(input);
  container.append(label);
}

function openContentDialog(kind, item = null) {
  if (kind === 'projects' && !state.areas.length) {
    showToast('Add a research area before creating a project.');
    return;
  }
  editingItem = { kind, id: item?.id || null };
  const fields = byId('dialog-fields');
  fields.replaceChildren();
  const labels = { areas: 'research area', projects: 'project', publications: 'publication' };
  byId('dialog-title').textContent = `${item ? 'Edit' : 'Add'} ${labels[kind]}`;
  if (kind === 'areas') {
    addField(fields, 'Title', 'title', item?.title, { maxLength: 100 });
    addField(fields, 'Short symbol (one character)', 'symbol', item?.symbol || '✳', { maxLength: 4 });
    addField(fields, 'Description', 'description', item?.description, { multiline: true, maxLength: 360 });
  } else if (kind === 'projects') {
    addField(fields, 'Title', 'title', item?.title, { maxLength: 120 });
    addField(fields, 'Description', 'description', item?.description, { multiline: true, maxLength: 500 });
    addField(fields, 'Research area', 'areaId', item?.areaId || state.areas[0].id, {
      choices: state.areas.map((area) => [area.id, area.title])
    });
    addField(fields, 'Status', 'status', item?.status || 'In progress', { choices: [['In progress', 'In progress'], ['Completed', 'Completed'], ['Planned', 'Planned']] });
    addField(fields, 'Year or date range', 'year', item?.year, { maxLength: 30, placeholder: '2025–27' });
  } else {
    addField(fields, 'Title', 'title', item?.title, { maxLength: 240 });
    addField(fields, 'Authors and journal', 'authors', item?.authors, { maxLength: 240 });
    addField(fields, 'Year', 'year', item?.year, { maxLength: 10 });
    addField(fields, 'Publication URL (optional)', 'url', item?.url, { required: false, type: 'url', placeholder: 'https://…' });
  }
  byId('content-dialog').showModal();
  fields.querySelector('input, textarea, select')?.focus();
}

byId('content-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(event.currentTarget);
  const item = Object.fromEntries(formData.entries());
  const { kind, id } = editingItem;
  if (kind === 'publications' && item.url && !safeExternalUrl(item.url)) {
    showToast('Enter a valid http or https publication URL.');
    return;
  }
  const existingIndex = id ? state[kind].findIndex((entry) => entry.id === id) : -1;
  if (existingIndex === -1) {
    item.id = `${kind.slice(0, -1)}-${crypto.randomUUID()}`;
    state[kind].unshift(item);
  } else {
    item.id = id;
    state[kind][existingIndex] = { ...state[kind][existingIndex], ...item };
  }
  if (!saveState()) return;
  byId('content-dialog').close();
  renderAll();
  showToast(`${titleCase(kind.slice(0, -1))} saved.`);
});

function renderInbox() {
  const filter = byId('enquiry-filter').value;
  const enquiries = [...state.enquiries]
    .filter((item) => filter === 'all' || item.status === filter)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (!enquiries.some((item) => item.id === activeEnquiryId)) activeEnquiryId = enquiries[0]?.id || null;
  const list = byId('inbox-list');
  list.replaceChildren();
  enquiries.forEach((enquiry) => {
    const button = make('button', 'inbox-item');
    button.type = 'button';
    button.setAttribute('aria-pressed', String(enquiry.id === activeEnquiryId));
    button.append(make('strong', '', enquiry.name), make('span', '', `${enquiry.type} · ${formatDate(enquiry.createdAt)}`));
    const status = make('span', `status-pill${enquiry.status === 'Closed' ? ' closed' : ''}`, enquiry.status);
    status.style.marginTop = '7px';
    button.append(status);
    button.addEventListener('click', () => {
      activeEnquiryId = enquiry.id;
      renderInbox();
    });
    list.append(button);
  });
  if (!enquiries.length) list.append(make('p', 'empty-state', 'No enquiries match this filter.'));
  renderEnquiryDetail(enquiries.find((item) => item.id === activeEnquiryId));
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
}

function renderEnquiryDetail(enquiry) {
  const detail = byId('inbox-detail');
  detail.replaceChildren();
  if (!enquiry) {
    detail.append(make('p', 'empty-state', 'Choose an enquiry to read and reply.'));
    return;
  }
  detail.append(make('span', `status-pill${enquiry.status === 'Closed' ? ' closed' : ''}`, enquiry.status));
  detail.append(make('h4', '', enquiry.name));
  const meta = make('p', 'inbox-meta', `${enquiry.type} · ${formatDate(enquiry.createdAt)}`);
  const email = make('a', '', enquiry.email);
  email.href = `mailto:${encodeURIComponent(enquiry.email)}`;
  meta.append(document.createElement('br'), email);
  detail.append(meta, make('div', 'inbox-message', enquiry.message));
  if (enquiry.reply) {
    const history = make('div', 'reply-history');
    history.append(make('strong', '', `Reply saved · ${formatDate(enquiry.repliedAt)}`), document.createTextNode(enquiry.reply));
    detail.append(history);
  }
  if (enquiry.status !== 'Closed') {
    const label = make('label', '', 'Write or update reply');
    const textarea = document.createElement('textarea');
    textarea.rows = 4;
    textarea.maxLength = 3000;
    textarea.placeholder = 'Draft a reply to this enquiry…';
    textarea.value = enquiry.reply || '';
    textarea.dataset.replyFor = enquiry.id;
    label.append(textarea);
    detail.append(label);
    const replyButton = make('button', 'button button-dark button-small', 'Save reply');
    replyButton.type = 'button';
    replyButton.addEventListener('click', () => saveReply(enquiry.id));
    detail.append(replyButton);
  }
  const actions = make('div', 'detail-actions');
  actions.style.marginTop = '10px';
  const statusButton = make('button', 'small-action', enquiry.status === 'Closed' ? 'Reopen enquiry' : 'Close enquiry');
  statusButton.type = 'button';
  statusButton.addEventListener('click', () => toggleEnquiryStatus(enquiry.id));
  actions.append(statusButton);
  detail.append(actions);
}

function saveReply(id) {
  const reply = byId('inbox-detail').querySelector('[data-reply-for]')?.value.trim();
  if (!reply) {
    showToast('Write a reply before saving.');
    return;
  }
  const enquiry = state.enquiries.find((item) => item.id === id);
  if (!enquiry) return;
  enquiry.reply = reply;
  enquiry.repliedAt = new Date().toISOString();
  enquiry.status = 'Replied';
  if (!saveState()) return;
  renderAll();
  showToast('Reply saved in this browser.');
}

function toggleEnquiryStatus(id) {
  const enquiry = state.enquiries.find((item) => item.id === id);
  if (!enquiry) return;
  enquiry.status = enquiry.status === 'Closed' ? (enquiry.reply ? 'Replied' : 'Open') : 'Closed';
  saveState();
  renderAll();
  showToast(enquiry.status === 'Closed' ? 'Enquiry closed.' : 'Enquiry reopened.');
}

function renderAll() {
  renderAreas();
  renderProjects();
  renderPublications();
  renderStats();
  renderContentManager();
  renderInbox();
}

byId('enquiry-form').addEventListener('submit', (event) => {
  event.preventDefault();
  if (!event.currentTarget.reportValidity()) return;
  const data = Object.fromEntries(new FormData(event.currentTarget).entries());
  state.enquiries.unshift({
    ...data,
    id: `enquiry-${crypto.randomUUID()}`,
    status: 'Open',
    reply: '',
    createdAt: new Date().toISOString()
  });
  if (!saveState()) return;
  event.currentTarget.reset();
  byId('enquiry-feedback').textContent = 'Thanks for reaching out. Your enquiry has been saved in this browser demo.';
  renderStats();
  renderInbox();
});

function openWorkspace() {
  byId('workspace-overlay').hidden = false;
  byId('workspace-close').focus();
}

function closeWorkspace() {
  byId('workspace-overlay').hidden = true;
  byId('workspace-trigger').focus();
}

byId('workspace-trigger').addEventListener('click', openWorkspace);
byId('workspace-close').addEventListener('click', closeWorkspace);
byId('workspace-overlay').addEventListener('click', (event) => {
  if (event.target === byId('workspace-overlay')) closeWorkspace();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !byId('workspace-overlay').hidden) closeWorkspace();
});
byId('content-kind').addEventListener('change', renderContentManager);
byId('add-content').addEventListener('click', () => openContentDialog(byId('content-kind').value));
byId('enquiry-filter').addEventListener('change', renderInbox);
byId('dialog-close').addEventListener('click', () => byId('content-dialog').close());
byId('dialog-cancel').addEventListener('click', () => byId('content-dialog').close());
byId('content-dialog').addEventListener('click', (event) => {
  if (event.target === byId('content-dialog')) byId('content-dialog').close();
});
document.querySelectorAll('.workspace-tabs [role="tab"]').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.workspace-tabs [role="tab"]').forEach((item) => item.setAttribute('aria-selected', String(item === tab)));
    document.querySelectorAll('.workspace-panel').forEach((panel) => { panel.hidden = panel.id !== tab.dataset.panel; });
  });
});

renderAll();
