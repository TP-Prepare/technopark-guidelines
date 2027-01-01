# Как внести правку в гайдлайны

Правьте текст в репозитории: после каждого слияния в `main` VitePress собирает сайт из этих же Markdown-файлов

В описании PR в `main` заполните разделы «Что», «Решения» и «Проверка»

Ветка защищена: влить PR можно только после успешных проверок CI

## Как оформить текст

- Пишите по-русски, термины оставляйте в оригинале: `SameSite`, preflight, CSRF
- В примерах используйте `example.ru`, `api.example.ru`, `avatars.example.ru`, `evil.example` без названий команд и проектов, настоящих адресов, IP и токенов
- Сверяйте поведение браузера и требования стандартов с MDN, OWASP, RFC 6265bis и спецификацией Fetch
- В конце каждого файла добавьте раздел `## Источники`
- Начинайте заголовки со знаков `#` по уровню вложенности: проверка ссылок не распознаёт подчёркнутые заголовки

## Как добавить РК

1. Создайте папку `rkN/` с `README.md` и остальными страницами
2. В `.vitepress/rk.ts` добавьте запись с полями `dir`, `title`, `nav`, `pages`
3. Первым в `pages` укажите `README`, затем перечислите остальные страницы
4. Добавьте строку в таблицу «Рубежные контроли» в корневом `README.md`

Что можно указать в `pages`:

- Имя страницы
- `{ page, text }` для короткой подписи в меню
- `{ text, link?, items }` для группы без вложенных групп, в `link` можно указать раздел, например `README#якорь`

Пока папки нет в реестре, её можно хранить в `main` как черновик: на сайте она не появится

- Если на черновик ссылается опубликованная страница, сборка упадёт
- Если папка уже в реестре, а одной из её страниц нет в `pages`, упадёт `bun test`

Для JSON, скриптов и других файлов репозитория не в формате Markdown указывайте полный адрес на GitHub, иначе `site:check` найдёт битую ссылку

## Установка и запуск сайта

Для установки нужен [Bun](https://bun.sh/) 1.3 или новее

```bash
bun install
```

```bash
bun run site:dev      # http://localhost:5173/technopark-guidelines/
bun run site:build && bun run site:check
bun run site:preview  # http://localhost:4173/technopark-guidelines/, после site:build
```

## Как править схемы

### Mermaid

Для каждого события вставьте отдельную `sequenceDiagram` прямо в Markdown

- Задайте участникам короткие ASCII-алиасы, например `participant B as Браузер`
- В сообщениях не используйте `;` и `#`

### Eraser

Правьте схемы только по [инструкции Eraser](https://github.com/TP-Prepare/technopark-guidelines/blob/main/.claude/skills/eraser-diagrams/SKILL.md): в ней описаны формат JSON, цвета и расположение элементов

1. Выполните по порядку `bun run validate`, `bun run check`, `bun run warm` и `bun run render`
2. Откройте PNG и проверьте схему, затем выполните `bun run fresh`
3. Включите в один коммит JSON, PNG и `.png.sha256` из `rk*/diagrams/`

CI проверяет, что PNG не устарел, но не перерисовывает схемы Eraser

- С Docker команды `bun run render` и `bun run mermaid` используют образ из `Dockerfile`, как в CI
- Без Docker перед командой задайте `DIAGRAMS_NATIVE=1` и укажите путь к Chrome в `CHROMIUM_PATH`

## Как обновить расширение «Все cookie»

Код расширения для DevTools (TypeScript, Manifest V3) лежит в `tools/cookie-viewer/`, страницы раздела «Инструменты» в `tools/*.md`

Храните страницы `.md` раздела «Инструменты» в `tools/`, вне папки расширения

1. Выполните `bun run ext:build`
2. Откройте `chrome://extensions`, включите режим разработчика и загрузите распакованное расширение из `tools/cookie-viewer/dist`
3. После правок повторите `bun run ext:build` и нажмите «Обновить» на карточке расширения
4. Если меняли `tools/cookie-viewer/`, поднимите `version` в `manifest.json`

После слияния CI выпустит `cookie-viewer-v<version>` только при смене версии

## Проверки перед PR

```bash
bun run typecheck && bun run test && bun run validate && bun run check \
  && bun run fresh && bun run links && bun run mermaid && bun run ext:build && bun run ext:zip \
  && bun run site:build && bun run site:check
```

- `links` проверяет относительные ссылки и якоря между `.md`, а `mermaid` проверяет, что каждая диаграмма собирается
- `ext:build` собирает расширение в `tools/cookie-viewer/dist/`, а `ext:zip` сохраняет архив в `public/cookie-viewer.zip` по адресу сайта `/cookie-viewer.zip`
- `site:build` собирает сайт, а `site:check` проверяет ссылки, якоря и картинки на нём, включая ссылку на архив

[Правила репозитория](https://github.com/TP-Prepare/technopark-guidelines/blob/main/CLAUDE.md)
