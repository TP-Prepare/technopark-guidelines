// Единственный источник сайта — список вопросов к РК
import { defineConfig } from 'vitepress';
import { SITE_BASE } from './site.ts';
import { githubSlug } from '../scripts/slug.ts';

export default defineConfig({
  lang: 'ru-RU',
  title: 'Технопарк',
  base: SITE_BASE,
  cleanUrls: true,
  srcDir: 'rk-questions',
  rewrites: { 'README.md': 'index.md' },
  markdown: {
    codeCopyButtonTitle: 'Копировать код',
    anchor: { slugify: githubSlug },
  },
  themeConfig: {
    nav: [{ text: 'Вопросы к РК', link: '/' }],
    socialLinks: [{
      icon: 'github',
      link: 'https://github.com/TP-Prepare/technopark-guidelines',
      ariaLabel: 'Репозиторий на GitHub',
    }],
    outline: { level: [2, 3], label: 'На этой странице' },
    docFooter: { prev: 'Предыдущая страница', next: 'Следующая страница' },
    skipToContentLabel: 'Перейти к содержимому',
    sidebarMenuLabel: 'Меню',
    returnToTopLabel: 'Наверх',
    darkModeSwitchLabel: 'Оформление',
    lightModeSwitchTitle: 'Светлая тема',
    darkModeSwitchTitle: 'Тёмная тема',
    langMenuLabel: 'Язык',
    notFound: {
      title: 'Страница не найдена',
      quote: 'Такой страницы нет — возможно, её переименовали',
      linkLabel: 'Перейти на главную',
      linkText: 'На главную',
    },
  },
});
