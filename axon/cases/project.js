const projects = new Map([
  ['landing', {
    name: 'Высота',
    type: 'Горные путешествия',
    heading: 'Туда, где выше облаков',
    lead: 'Маршруты для тех, кто хочет увидеть горы своими глазами.',
    action: 'Смотреть концепт',
    detail: 'Лендинг для горных путешествий',
    alt: 'Макеты лендинга с фотографией гор и фиолетовой сеткой',
  }],
  ['catalog', {
    name: 'Форма',
    type: 'Мастерская керамики',
    heading: 'Керамика на каждый день',
    lead: 'Посуда ручной работы в природных оттенках и простых формах.',
    action: 'Смотреть каталог',
    detail: 'Адаптивный каталог керамики',
    alt: 'Экраны каталога керамики для компьютера и телефона',
  }],
  ['portfolio', {
    name: 'Линия',
    type: 'Архитектурное бюро',
    heading: 'Пространство для жизни',
    lead: 'Архитектура и интерьеры, в которых важны свет, материалы и пропорции.',
    action: 'Смотреть проекты',
    detail: 'Портфолио архитектурного бюро',
    alt: 'Макеты архитектурного портфолио с галереей и страницами проектов',
  }],
]);

const requested = new URLSearchParams(location.search).get('project');
const key = projects.has(requested) ? requested : 'landing';
const project = projects.get(key);
const hero = document.querySelector('.hero');
const detail = document.querySelector('.detail');
const image = `./assets/${key}.jpg`;

document.title = `${project.name} — дизайн-концепт`;
if (window !== window.top) document.documentElement.dataset.preview = '';
document.body.classList.add(key);
hero.querySelector('.art').src = image;
hero.querySelector('.wordmark').textContent = project.name;
hero.querySelector('.label').textContent = project.type;
hero.querySelector('h1').textContent = project.heading;
hero.querySelector('.lead').textContent = project.lead;
hero.querySelector('.cta').textContent = project.action;
detail.querySelector('h2').textContent = project.detail;
const detailImage = detail.querySelector('img');
detailImage.src = image;
detailImage.alt = project.alt;
