import { projects } from '../content.js';

const projectId = new URLSearchParams(location.search).get('project');
const project = projects.find(item => item.id === projectId) ?? projects[0];
const $ = selector => document.querySelector(selector);
const embedded = window.parent !== window;

document.documentElement.dataset.project = project.id;
document.documentElement.style.setProperty('--demo-color', project.color);
document.title = project.name + ' · Демо SAVIZ';
$('.demo-brand').textContent = project.name;
$('#headline').textContent = project.headline;
$('#intro').textContent = project.intro;
$('#demo-action').textContent = project.action;
const photo = $('.demo-hero__photo');
photo.src = new URL('../assets/' + project.id + '.jpg', import.meta.url).href;
photo.alt = project.imageAlt;

if (embedded) {
  $('.demo-footer a').target = '_blank';
  $('.demo-footer a').rel = 'noopener';
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !(event.target instanceof HTMLSelectElement)) {
      parent.postMessage('saviz-preview-escape', location.origin);
    }
  });
}

if (project.id === 'frame') {
  $('#details-title').textContent = 'Афиша';
  $('.event-filter').hidden = false;
  const filter = $('#category-filter');
  const events = project.options.map(([name, category, description]) => {
    const card = document.createElement('details');
    const summary = document.createElement('summary');
    const note = document.createElement('p');
    summary.textContent = name;
    note.textContent = description;
    card.dataset.category = category;
    card.append(summary, note);
    return card;
  });
  $('#events').append(...events);
  filter.addEventListener('change', () => {
    events.forEach(card => { card.hidden = filter.selectedIndex > 0 && card.dataset.category !== filter.value; });
  });
} else {
  const form = $('.demo-form');
  const { option, quantity, from, to, time, total } = form.elements;
  const result = $('#result');
  const submit = form.querySelector('button');
  const money = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });
  const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium', timeZone: 'UTC' });
  const today = new Date();
  const day = 86_400_000;
  const calendarToday = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
  const dateValue = value => new Date(value).toISOString().slice(0, 10);
  const usesDates = project.id === 'form' || project.id === 'place';
  const usesQuantity = !usesDates;
  const ranges = project.id === 'place';
  const actions = {
    north: ['Подобрать маршрут', 'Собрать поездку'],
    grain: ['Собрать корзину', 'Добавить в корзину'],
    form: ['Записаться на встречу', 'Проверить запись'],
    place: ['Рассчитать проживание', 'Проверить бронь'],
  };

  [$('#details-title').textContent, submit.textContent] = actions[project.id];
  $('#option-label span').textContent = project.groupLabel;
  project.options.forEach(([label, price], index) => {
    option.add(new Option(label + ' · ' + (price ? money.format(price) : 'бесплатно'), String(index)));
  });

  if (usesQuantity) {
    $('#quantity-label').hidden = false;
    $('#quantity-label span').textContent = project.quantityLabel;
    quantity.required = true;
  } else {
    quantity.disabled = true;
    $('.demo-dates').hidden = false;
    from.min = dateValue(calendarToday);
    from.value = from.min;
    from.required = true;
  }

  to.disabled = !ranges;
  time.disabled = project.id !== 'form';
  if (!ranges) $('#checkout').hidden = true;
  if (usesDates && !ranges) {
    $('#from-label').textContent = 'Дата встречи';
    $('#meeting').hidden = false;
  }
  if (ranges) {
    to.required = true;
    to.value = dateValue(calendarToday.getTime() + 2 * day);
  }

  function update() {
    if (ranges && Number.isFinite(from.valueAsNumber)) {
      to.min = dateValue(from.valueAsNumber + day);
      if (to.value && to.value < to.min) to.value = to.min;
    }
    const units = ranges ? (to.valueAsNumber - from.valueAsNumber) / day : usesQuantity ? quantity.valueAsNumber : 1;
    const valid = Number.isFinite(units) && units > 0 && form.checkValidity();
    const [label, price] = project.options[Number(option.value)];
    total.value = valid ? money.format(price * units) : '—';
    result.hidden = true;
    return { label, units };
  }

  form.hidden = false;
  update();
  form.addEventListener('input', update);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const { label, units } = update();
    const dayText = usesDates ? dateFormat.format(from.valueAsNumber) : '';
    const summary = {
      north: 'Маршрут «' + label + '», участников: ' + units,
      grain: 'В корзине «' + label + '», упаковок: ' + units,
      form: 'Запись «' + label + '» на ' + dayText + ' в ' + time.value,
      place: 'Бронь «' + label + '» с ' + dayText + ' по ' + (ranges ? dateFormat.format(to.valueAsNumber) : '') + ', ночей: ' + units,
    };
    result.textContent = summary[project.id] + '. Итого ' + total.value + '.';
    result.hidden = false;
  });
}
