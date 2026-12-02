# Bose: landing (Vite + Pug + SCSS)

Фінальний проєкт, лабораторна робота №10. Адаптивний односторінковий лендінг за макетом Bose. Збірка на Vite, Pug і SCSS, без JavaScript.

- **Варіант:** 3, Bose. Методологія: BEM + `@layer`
- **Макет:** [BOSE New Version, сторінка v2 Bose (Figma)](https://www.figma.com/design/xIVUXiPZ3hdpEFiIC0qbTL/BOSE-New-Version?node-id=6703-88&p=f&t=tAUceb5DWq1YiU9g-0)
- **Демо:** https://vladyslav-gv.github.io/landing-bose/

## Вимоги до середовища

- Node.js 20.19+ або 22.12+ (потрібно для Vite 8)
- npm

## Команди

| Команда                | Що робить                                                                            |
| ---------------------- | ------------------------------------------------------------------------------------ |
| `npm install`          | встановлює залежності                                                                |
| `npm run dev`          | dev-сервер з HMR (`http://localhost:5173/`; `base: '/landing-bose/'` у `production`) |
| `npm run build`        | збірка в `dist/`                                                                     |
| `npm run preview`      | локальний перегляд збірки                                                            |
| `npm run lint`         | Stylelint, перевірка Prettier і перевірка, що стилів поза шарами немає               |
| `npm run format`       | форматує код Prettier                                                                |
| `npm run images`       | генерує AVIF, WebP і JPEG у кількох ширинах (sharp)                                  |
| `npm run check:layers` | перевіряє, що у вихідному CSS немає стилів поза `@layer`                             |

## Інструменти

| Інструмент             | Навіщо                                                                 |
| ---------------------- | ---------------------------------------------------------------------- |
| Vite                   | dev-сервер і збірка, хешування файлів, мініфікація CSS                 |
| Vituum + Pug plugin    | генерація HTML з Pug                                                   |
| Sass (Dart Sass)       | препроцесор SCSS: `@use`, `@forward`, map-и, міксини                   |
| PostCSS + Autoprefixer | вендорні префікси за списком Browserslist                              |
| sharp                  | AVIF, WebP, JPEG у кількох ширинах з вихідників із Figma               |
| Prettier + plugin-pug  | єдине форматування SCSS, Pug, JSON, Markdown                           |
| Stylelint              | БЕМ, вкладеність до 3 рівнів, без `id` і `!important`                  |
| husky + lint-staged    | pre-commit перевірка змінених файлів                                   |
| GitHub Actions         | `npm ci`, `npm run lint`, `npm run build` і публікація на GitHub Pages |

Цільові браузери (`.browserslistrc`): останні 2 версії Chrome, Firefox, Edge, Safari та iOS Safari. Усі вони підтримують `@layer`. Перевірка:

```bash
npx browserslist "last 2 Chrome versions, last 2 Firefox versions, last 2 Edge versions, last 2 Safari versions, last 2 ios_saf versions, not supports css-cascade-layers"
```

Порожній вивід означає, що непідтримуваних браузерів серед цілей немає. Дані: [Can I use: CSS Cascade Layers](https://caniuse.com/css-cascade-layers).

## Структура проєкту

```text
public/
└── favicon.svg       # SVG-фавіконка
src/
├── assets/
│   ├── fonts/        # Inter, WOFF2 (латиниця)
│   ├── images/       # згенеровані AVIF, WebP, JPEG
│   └── source/       # вихідники з Figma (експорт 2x)
├── components/       # шапка, меню, секції, футер
├── data/             # дані секцій (масиви об'єктів)
├── includes/         # meta, preload шрифтів, SVG-спрайт
├── layouts/main.pug  # базовий макет
├── mixins/           # Pug-міксини
├── pages/index.pug
└── styles/           # див. «Архітектура стилів»
```

## Аналіз макета

### Модульна сітка

| Ширина | Колонки | Колонка | Gutter | Margin | Контент |
| ------ | ------- | ------- | ------ | ------ | ------- |
| 320    | 2       | 130     | 20     | 20     | 280     |
| 744    | 6       | 80      | 24     | 72     | 600     |
| 1260   | 12      | 63      | 24     | 120    | 1020    |

Брейкпоінти: md = 744px, lg = 1260px (mobile first, лише `min-width`).

Блок Info над фреймом 744 каже, що gutter дорівнює 64px, але у справжній сітці (Layout grid) і на розмітці стоїть 24px. Арифметика це підтверджує: 6 × 80 + 5 × 24 = 600, а 600 + 2 × 72 = 744. Правильним вважаємо 24px.

### Дизайн-токени

Токени оголошені як SCSS-map-и в `src/styles/abstracts/_tokens.scss` і через `@each` перетворюються на CSS custom properties в `:root` (шар `base`).

#### Кольори

| Токен          | Значення  | Де використовується                        |
| -------------- | --------- | ------------------------------------------ |
| `ink`          | `#292929` | текст, кнопка default, бордер поля у focus |
| `ink-pressed`  | `#111111` | кнопка pressed                             |
| `ink-soft`     | `#3E3E3E` | значення контактів                         |
| `label`        | `#9FADC2` | підписи контактів (Phone, Email, Address)  |
| `placeholder`  | `#7E7E83` | плейсхолдер полів                          |
| `field`        | `#F8F8FA` | фон полів вводу                            |
| `field-border` | `#D5D7DE` | бордер поля у hover                        |
| `menu-bg`      | `#E8EFF9` | фон меню                                   |
| `white`        | `#FFFFFF` | фон сторінки, текст на темній кнопці       |

#### Шрифт

Inter, варіативні WOFF2 (`inter-latin-normal`, `inter-latin-italic`, діапазон ваги 100–900, `font-display: swap`).

#### Типографіка (розмір / інтервал рядків, px)

| Роль                               | Накреслення | 320            | 744      | 1260     | Інше                         |
| ---------------------------------- | ----------- | -------------- | -------- | -------- | ---------------------------- |
| Hero h1                            | 800 italic  | 32 / 32        | 40 / 40  | 48 / 48  | letter-spacing -1.5px        |
| Заголовок секції h2                | 700         | 32 / 32        | 40 / 40  | 48 / 48  | по центру, -1.5px            |
| Назва категорії                    | 700         | 16             | 24       | 24       | line-height 1.4              |
| Назва товару, ціна, список переваг | 700         | 16 / 1.4       | 16 / 1.4 | 16 / 1.4 |                              |
| Підпис товару                      | 400         | 16 / 1.4       | 16 / 1.4 | 16 / 1.4 |                              |
| Абзац «Why buy direct»             | 400         | 16 / 27        | 16 / 27  | 16 / 27  |                              |
| Кнопка                             | 700         | 16 / 27        | 16 / 27  | 16 / 27  |                              |
| Поле вводу                         | 400         | 14 / 20        | 14 / 20  | 14 / 20  |                              |
| Підпис контакту / значення         | 400         | 14 / 16        | 14 / 16  | 14 / 16  |                              |
| Пункт меню                         | 700         | 22             | 22       | 22       | uppercase, 2px               |
| «Call to order»                    | 700         | 12             | 12       | 12       | uppercase, 2px, підкреслення |
| Телефон у меню                     | 700         | 16             | 16       | 16       | uppercase                    |
| Номер у шапці (hover)              | 700         | не показується | 12       | 12       | uppercase, 2px               |

#### Розміри й відступи

| Токен                        | 320    | 744    | 1260   |
| ---------------------------- | ------ | ------ | ------ |
| Висота шапки                 | 72     | 96     | 96     |
| Логотип (ширина × висота)    | 125×16 | 188×24 | 188×24 |
| Іконки шапки                 | 24     | 32     | 32     |
| Проміжок між іконками        | 24     | 32     | 32     |
| Висота hero                  | 568    | 992    | 720    |
| Висота меню                  | 568    | 992    | 700    |
| Висота нижнього банера       | 200    | 400    | 460    |
| Відступ між секціями         | 92     | 120    | 120    |
| Відступ тексту hero від низу | 54     | 64     | 64     |
| Зображення товару (квадрат)  | 280    | 392    | 324    |
| Звукова хвиля                | 48×58  | 63×76  | 63×76  |

#### Кнопки й поля

| Елемент  | Параметри                                                                                                                          |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Кнопка   | висота 56, padding 0 48, радіус 40. Default: фон `ink`. Hover: білий фон і бордер 3px `ink`. Pressed: фон `ink-pressed`            |
| Поле     | висота 48, радіус 40, padding 0 16. Default: прозорий бордер 1px. Hover / filled: `field-border`. Focus: `ink`. Invalid: `#c62828` |
| Textarea | радіус 16, padding 14 16, висота 148                                                                                               |

Бордер hover кнопки (3px) і поля (1px) не зсуває розмір: у всіх станах бордер присутній, а у default він прозорий (для полів) або в колір фону (для кнопки).

### Розкладка по колонках

| Блок               | 320                  | 744                           | 1260                           |
| ------------------ | -------------------- | ----------------------------- | ------------------------------ |
| Hero               | на всю ширину        | на всю ширину                 | на всю ширину                  |
| Картки Recommended | 280, на всю ширину   | 392, колонки 2–5              | по 324, по 4 колонки (3 × 4)   |
| Заголовки секцій   | на всю ширину        | 392, колонки 2–5              | 498, колонки 4–9               |
| Галерея категорій  | пари 130×130 (1 + 1) | 4+2, 4+2, 2+4 колонки         | 8+4, 8+4, 4+8 колонок          |
| «View all»         | 280                  | 392, колонки 2–5              | 324, колонки 5–8               |
| Why buy direct     | в одну колонку       | заголовок кол. 1–3, текст 4–6 | заголовок кол. 1–5, текст 6–10 |
| Форма / контакти   | в одну колонку       | форма кол. 1–3, контакти з 4  | форма кол. 1–5, контакти 8–10  |
| Нижній банер       | на всю ширину        | на всю ширину                 | на всю ширину                  |

Галерея: висота рядка дорівнює ширині вузької клітинки, яка квадратна (130 / 184 / 324). Широка клітинка заповнює висоту рядка (на 1260 це 672×324).

### Image logic

| Зображення   | 320                                              | 744                       | 1260               |
| ------------ | ------------------------------------------------ | ------------------------- | ------------------ |
| Hero         | fill height, `object-position: 68% center`       | fill height, `55% center` | fill width, center |
| Нижній банер | фіксована висота, fill width, центр по вертикалі | те саме                   | те саме            |

У CSS це реалізовано через `object-fit: cover` і `object-position` на `<img>` усередині `<picture>`, а не `background-image`, щоб зберегти `<picture>`, `srcset` і `alt`.

### Стани

| Елемент | Стани                                                                                     |
| ------- | ----------------------------------------------------------------------------------------- |
| Шапка   | hover телефону: з'являється номер; hover бургера: заміна іконки на скорочені лінії        |
| Меню    | відкрите і закрите без JS, hover пункту (підкреслення), іконка закриття                   |
| Кнопка  | default, hover, pressed (`:active`), `:focus-visible`                                     |
| Поле    | default, hover, `:focus-visible`, заповнене (`:not(:placeholder-shown)`), `:user-invalid` |

Курсор на макеті не верстається: він показує лише стан hover (наприклад, кнопка «Send» на скриншотах макета знаходиться у hover).

### Ресурси

| Ресурс        | Формат                                 | Примітка                                      |
| ------------- | -------------------------------------- | --------------------------------------------- |
| Іконки        | SVG-спрайт (`src/includes/sprite.svg`) | телефон, бургер, бургер-hover, закрити, хвиля |
| Логотип BOSE  | SVG (`#i-logo` у спрайті)              | у макеті растровий, векторизований у `<path>` |
| Hero, банер   | AVIF, WebP, JPEG, кілька ширин         | вихідник у 2x від найбільшого розміру         |
| Товари (3)    | AVIF, WebP, JPEG                       | квадрат 280 / 392 / 324                       |
| Категорії (6) | AVIF, WebP, JPEG                       | 3 вузьких (квадрат) і 3 широкихи              |
| Шрифт         | WOFF2, Inter (варіативний 100–900)     | `font-display: swap`                          |

### Розбіжності макета й рішення

| Що                                                  | Рішення                                                          |
| --------------------------------------------------- | ---------------------------------------------------------------- |
| Gutter 744: Info каже 64, сітка 24                  | береться 24 (макет і арифметика)                                 |
| Галерея: методичка «8+4 / 4+8», макет 8+4, 8+4, 4+8 | реалізовано макет                                                |
| Телефон: у різних фреймах 555-55-55 і 5555-55-55    | винесено єдиний +1 234 5555-55-55 і `tel:` у `src/data/site.pug` |
| Логотип у Figma растровий                           | векторизований у SVG (`currentColor`)                            |
| «Send» на скриншотах виглядає контурною             | це hover-стан кнопки, окремого модифікатора немає                |
| Тексти-заглушки в назвах шарів                      | береться текст, видимий на макеті                                |

## Декомпозиція на БЕМ-блоки

Однакові за виглядом елементи складають один блок з модифікаторами. Зовнішні відступи й позиціонування блок не задає: це робить батьківський блок через мікс (наприклад, `class="button categories__cta"`, `class="section-title recommended__title"`).

```text
layout (@layer layout)
  grid              сітка 2 / 6 / 12; модифікатор grid--debug

components (@layer components)
  logo              логотип BOSE: logo__icon
  header            шапка: header__inner, header__logo, header__actions, header__phone,
                    header__phone-number, header__menu-btn, header__icon (--burger, --burger-hover)
  menu              оверлей (разом із .menu-toggle): menu__inner, menu__top, menu__logo,
                    menu__close, menu__close-icon, menu__nav, menu__list, menu__item,
                    menu__link, menu__contacts, menu__phone, menu__call
  hero              hero__bg, hero__inner, hero__content, hero__wave, hero__title
  section-title     заголовок секції; модифікатор section-title--left
  recommended       recommended__title, recommended__list, recommended__item
  product-card      product-card__media, __img, __title, __category, __price
  categories        categories__title, categories__list, categories__item, categories__cta
  category          category__photos (--reverse), category__photo (--wide, --narrow),
                    category__img (--shift), category__title
  benefits          benefits__inner, benefits__title, benefits__content,
                    benefits__list, benefits__item, benefits__text
  button            кнопка / посилання з усіма станами
  field             field__input (--area)
  contacts          contacts__title, contacts__inner, contacts__form, contacts__field (--area),
                    contacts__submit, contacts__info, contacts__group, contacts__label, contacts__value
  footer            нижній повноширинний банер: footer__banner

utilities (@layer utilities)
  visually-hidden   візуально прихований контент для скрінрідерів
  sprite            прихований SVG-спрайт
  reduced-motion    відключення анімацій при prefers-reduced-motion: reduce
```

## Архітектура стилів

Іменування класів: BEM (`block`, `block__element`, `block--modifier`, `block__element--modifier`). Один BEM-блок живе в одному SCSS-partial. Організація файлів і порядок каскаду: нативні каскадні шари `@layer`. Варіант 3 не вводить префіксів, тож класи без `l-`, `o-`, `c-`.

### Структура

```text
src/styles/
├── _layers.scss  # єдине оголошення порядку каскадних шарів
├── abstracts/    # змінні, map-и, функції, міксини: не генерують CSS
├── reset/        # → @layer reset
├── base/         # → @layer base      (:root, @font-face, body, :focus-visible)
├── layout/       # → @layer layout    (grid)
├── components/   # → @layer components (BEM-блоки)
├── utilities/    # → @layer utilities
└── main.scss     # єдина точка входу
```

Кожна папка має `index.scss`, що реекспортує partials через `@forward`. Partials починаються з `_`. `@import` не використовується.

### Порядок каскаду

Порядок шарів оголошується один раз у `src/styles/_layers.scss`, який підключається першим рядком `@use 'layers';` у `main.scss`:

```scss
@layer reset, base, layout, components, utilities;
```

У методичці цей рядок стоїть на початку `main.scss`, але Sass вимагає, щоб `@use` ішов перед будь-якими іншими правилами, тому правило винесене в окремий модуль `_layers.scss`. Sass виводить CSS модулів у порядку `@use`, тож оголошення порядку потрапляє у вихідний CSS першим рядком.

Кожен partial обгортає свої правила у відповідний `@layer`. Це стосується й `:root` з токенами, і `@font-face`: стилів поза шарами немає. Це перевіряє `npm run check:layers` (скрипт `scripts/check-layers.js`): він компілює `main.scss` і зупиняється з помилкою, якщо знаходить правило без `@layer`. Скрипт входить до `npm run lint`, тож перевірка виконується і в CI.

### Пріоритет: шар, а не специфічність

Пізніший шар перемагає ранніший незалежно від специфічності селекторів. Це використано в `utilities/_reduced-motion.scss`: правило `prefers-reduced-motion` лежить у шарі `utilities`, тому перемагає переходи й анімації з шару `components` без `!important`. Тому в проєкті `!important` немає взагалі.

Стилі поза шарами (unlayered) перемагали б усі шари, тому їх у проєкті немає.

### Токени й брейкпоінти

Кольори, шрифти й решта токенів оголошені як map-и в `abstracts/_tokens.scss`. Для кожного брейкпоінта (base = 320, md = 744, lg = 1260) значення виводяться в `:root` через `@each`. Якщо ключа немає, значення успадковується з попереднього брейкпоінта.

Компоненти використовують `var(--…)`.

Медіазапити пишуться тільки через міксин `mq(md)` / `mq(lg)` з map-а брейкпоінтів (`min-width`, mobile first). Сирих `@media (min-width: …)` у компонентах немає.

### Правила для блоків і Stylelint

Без `id` у селекторах, без селекторів за тегами всередині блоків, вкладеність не глибша за 3 рівні, без `!important`.

Зовнішні відступи й позиціонування блоку задає батьківський блок через мікс.

`.stylelintrc.json`: `selector-class-pattern` під БЕМ, `max-nesting-depth: 3`, `selector-max-id: 0`, `declaration-no-important: true`.

Правило `media-feature-range-notation` вимкнено: наш міксин `mq` будує `(min-width: …)` зі значення map-а, а автовиправлення в синтаксис діапазонів Sass не зрозумів би.

### Модульна сітка

Сітка реалізована як окремий блок `.grid` у шарі `layout` (`src/styles/layout/_grid.scss`) на CSS Grid.

Параметри сітки лежать у токенах: `--grid-columns` (2 / 6 / 12), `--grid-gutter` (20 / 24 / 24), `--grid-margin` (20 / 72 / 120), `--grid-max` (1260px з десктопу). Брейкпоінти перемикаються через `mq()`.

Колонки гнучкі (`minmax(0, 1fr)`): фіксовані 130, 80 і 63 px з макета виходять самі на контрольних ширинах, а між ними колонки розтягуються без горизонтального скролу.

На ширині понад 1260 контент (1020px) центрується, а повноширинні елементи (hero, нижній банер) виходять за межі сітки на всю ширину viewport.

Елементи сторінки розміщуються по колонках (`grid-column: span N`, `grid-column: 2 / -2` тощо), а не довільними ширинами в пікселях. Приклад: картки Recommended на 744 займають 4 колонки по центру зі зсувом на одну, а на 1260 по 4 з 12.

Для звірки з макетом є модифікатор `grid--debug`, що підсвічує колонки через `repeating-linear-gradient`.

## Зображення

Вихідники з Figma лежать у `src/assets/source` (експорт 2x). `npm run images` (sharp) генерує з них AVIF, WebP і JPEG у кількох ширинах у `src/assets/images`. Групи за іменем файла (`hero`, `product-`, `…-narrow`, `…-wide`, `banner`) задають ширини й пропорції в `scripts/images.js`. Скрипт зупиняється з помилкою, якщо вихідник вужчий за потрібне.

Розмітка виводиться Pug-міксином `+picture`: `<picture>` з `<source type="image/avif">` і `<source type="image/webp">` (кожен із `srcset` і `sizes`), `<img>` з JPEG, `alt`, `width`, `height`, `decoding="async"`.

Кадрування hero і банера: `object-fit: cover` і `object-position` (для hero — `68% center` на 320px, `55% center` на 744px, `center` на 1260px; для нижнього банера — `center`).

Для повноширинних зображень (hero, banner) задано `sizes="100vw"`, для карток товарів і категорій — адаптивні `sizes` під ширину колонок сітки.

Hero: без `loading="lazy"`, з `fetchpriority="high"` (LCP). Решта зображень нижче першого екрана: `loading="lazy"`.

## Меню без JavaScript

Відкриття й закриття оверлея працює через `<input type="checkbox">` і `<label>` (`:checked ~ .menu`). Іконка бургера при наведенні змінює вигляд, а всередині відкритого меню відображається іконка закриття. Кнопки-іконки меню мають доступні текстові назви через `<span class="visually-hidden">`, а логотип і телефон — через `aria-label`; меню доступне з клавіатури, а фокус видно.

Обмеження підходу: без JavaScript не можна оновлювати `aria-expanded`, тож стан меню для скрінрідера передається лише станом чекбокса.

## Якість і CI

Prettier і Stylelint налаштовані, pre-commit хук (husky + lint-staged) форматує змінені файли й блокує коміт з помилками лінтера.

Робочий процес GitHub Actions (`.github/workflows/deploy.yml`) запускається на пуш у `main`: `npm ci`, `npm run lint`, `npm run build`, публікація на GitHub Pages. Папка `dist` у репозиторій не комітиться.

`base: '/landing-bose/'` у `vite.config.js` застосовується в production-збірці (для GitHub Pages), а в dev-режимі використовується `'/'`.

Історія комітів відповідає Conventional Commits.

Примітка про залежності: `esbuild` у `devDependencies` потрібен тому, що це необов'язкова peer-залежність Vite 8, а vituum тягне власну копію Vite 6.x, і без явної версії дерево залежностей виходило суперечливим. Пакети `@emnapi/*` в `optionalDependencies` залишились після проблем зі встановленням на Linux у CI, `npm ci` на сервері проходить.

## Результати перевірок

### Pixel perfect

Звірка з макетом розширенням PerfectPixel у трьох ширинах. Допустиме відхилення: не більше 5px.

| 320              | 744              | 1260              |
| ---------------- | ---------------- | ----------------- |
| PerfectPixel 320 | PerfectPixel 744 | PerfectPixel 1260 |

### W3C Validator

Результат для опублікованої сторінки (0 помилок): W3C Validator.

### PageSpeed Insights

| Пристрій | Performance | Accessibility | Best Practices | SEO |
| -------- | ----------- | ------------- | -------------- | --- |
| Mobile   | 100         | 96            | 100            | 100 |
| Desktop  | 100         | 96            | 100            | 100 |

PageSpeed Mobile, PageSpeed Desktop.
