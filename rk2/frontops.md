# FrontOps и асинхронные функции

## Пакеты и модули

### Чем пакет, менеджер пакетов и модуль отличаются друг от друга?

Что делают npm и npm scripts, зачем нужны manifest и lockfile?

<details>
<summary>Критерии</summary>

**Ответ**

Модуль задаёт границу кода и его публичные зависимости  
Пакет содержит распространяемый код, метаданные и, возможно, много модулей  
Менеджер пакетов разрешает версии, получает пакеты и строит дерево зависимостей  
npm включает CLI и работает с реестром пакетов, это не синоним сборщика

`package.json` описывает пакет, прямые зависимости и команды  
`dependencies` нужны потребителю во время работы пакета, `devDependencies` обычно содержат инструменты разработки  
Для браузерного приложения сборщик может включить нужный код зависимости в итоговую статику, классификация в manifest сама по себе этого не определяет  
Lockfile фиксирует разрешённое дерево для повторяемой установки, диапазоны версий в manifest этого не делают

`npm run build` запускает команду из `scripts.build`, а не встроенную универсальную сборку  
`npm ci` использует согласованный lockfile, не исправляет несовпадение с manifest и удаляет имеющееся `node_modules` перед установкой  
Устанавливаемый пакет и scripts могут выполнять код, поэтому происхождение зависимостей нужно проверять

**Засчитывается, если** показаны одна зависимость, её роль и команда из своего manifest, объяснено отличие диапазона версии от lockfile

**Типичные неверные ответы**

«npm компилирует JavaScript сам» неверно: npm запускает выбранные инструменты  
«devDependency никогда не попадает в браузер» неверно: итог зависит от графа импортов и сборки

**Разбор:** [package.json](https://docs.npmjs.com/cli/configuring-npm/package-json), [npm ci](https://docs.npmjs.com/cli/commands/npm-ci)

</details>

### Как различаются IIFE, CommonJS, AMD, UMD и ES Modules?

Почему присваивание `exports = ...` не заменяет экспорт CommonJS?  
IIFE встречается также в лекции 5

<details>
<summary>Критерии</summary>

**Ответ**

IIFE, Immediately Invoked Function Expression, создаёт локальную область и немедленно выполняется  
Это техника изоляции, сама по себе она не даёт загрузчика и декларативного графа зависимостей  
CommonJS использует `require` и `module.exports`, исторически ориентирован на серверную загрузку  
AMD, Asynchronous Module Definition, задаёт зависимости и фабрику через `define`, позволяя загрузчику получать их асинхронно  
UMD, Universal Module Definition, выбирает доступное окружение, например AMD, CommonJS или глобальный объект, через обёртку  
ES Modules задаёт `import` и `export`, статические импорты дают анализируемый граф и живые привязки экспортов, `import()` позволяет динамическую загрузку  
Формат модуля и упаковка в пакет разные решения

В CommonJS `exports` сначала ссылается на `module.exports`  
Изменение свойства меняет общий объект, переприсваивание локальной переменной разрывает эту связь  
Тренировочная модель одной обёртки CommonJS:

```js
const moduleBox = { exports: {} };
(function (module, exports) {
  exports.first = 1;
  exports = { second: 2 };
  module.exports.third = 3;
})(moduleBox, moduleBox.exports);
console.log(JSON.stringify(moduleBox.exports));
```

Результат `{"first":1,"third":3}`  
Для замены целого экспорта используют `module.exports = value`  
Это не синтаксис `export default` и не полная модель взаимодействия CommonJS с ESM в конкретном runtime

**Засчитывается, если** объяснены изоляция, загрузка и экспорт, потерянное свойство `second` связано с переприсваиванием

**Типичные неверные ответы**

«IIFE автоматически загружает зависимости» неверно: их нужно передать или получить извне  
«exports и module.exports это независимые специальные объекты» неверно: изначально это две ссылки на один объект

**Разбор:** [CommonJS](https://nodejs.org/api/modules.html#exports-shortcut), [ES Modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules), [AMD](https://github.com/amdjs/amdjs-api/blob/master/AMD.md), [UMD](https://github.com/umdjs/umd)

</details>

## Сборка

### Как исходники превращаются в ресурсы браузера?

Разведите pipeline, task runner, bundler, vendor/app, chunks, code splitting, tree shaking и dead code elimination

<details>
<summary>Критерии</summary>

**Ответ**

Pipeline задаёт последовательность и зависимости операций: проверка → преобразование → упаковка → минификация → артефакты  
Task runner организует выполнение задач  
Bundler проходит граф импортов от точек входа, разрешает зависимости и формирует выходные ресурсы  
Он может также запускать преобразования через плагины, но сборка не обязана быть одним инструментом

Chunk содержит часть графа  
Code splitting разделяет приложение по точкам входа или динамическим импортам: код редактора можно загрузить при открытии редактора  
Vendor/app отделяет редко меняющиеся зависимости от кода приложения ради повторного использования кэша  
Разделение не гарантирует ускорения: общий большой vendor может задержать первый экран, а множество chunks создаёт цепочки запросов

Tree shaking анализирует используемые экспорты, особенно статический граф ESM  
Dead code elimination удаляет недостижимый или доказанно неиспользуемый код  
Это связанные, но не тождественные шаги  
Модуль с побочными эффектами нельзя бездумно выбросить даже при неиспользуемых экспортах  
Заявление `sideEffects: false` неверно для модуля, который при импорте регистрирует полифилл или глобальные обработчики

**Засчитывается, если** показан путь одной зависимости от исходного импорта до chunk и объяснена причина сохранения либо удаления кода

**Типичные неверные ответы**

«Tree shaking удаляет всё не вызванное при сборке» неверно: анализируется код и эффекты, приложение не нужно запускать целиком  
«Один vendor всегда быстрее» неверно: нужно измерить первый экран и повторную загрузку

**Разбор:** [Rollup: tree shaking](https://rollupjs.org/introduction/#tree-shaking), [webpack: code splitting](https://webpack.js.org/guides/code-splitting/)

</details>

### Чем полифилл отличается от транспиляции и что делает Babel?

Почему преобразование стрелочной функции не добавит отсутствующий Promise?

<details>
<summary>Критерии</summary>

**Ответ**

Транспиляция преобразует синтаксис в код, понятный выбранным целевым средам  
Полифилл добавляет отсутствующее API, когда его поведение можно воспроизвести доступными средствами  
Браузерные возможности вроде аппаратного API нельзя в общем случае получить одним полифиллом

Babel разбирает исходник в AST, Abstract Syntax Tree, применяет преобразования и генерирует код, при необходимости source map  
AST хранит структуру программы, а не просто список строк для замены регулярными выражениями  
Набор преобразований зависит от targets, presets и plugins  
Преобразовать стрелку в функцию и добавить реализацию `Promise` разные задачи  
Наличие Babel само по себе не означает наличие всех полифиллов

**Засчитывается, если** названы три стадии Babel и отдельно показаны пример синтаксиса и пример API

**Типичные неверные ответы**

«Babel запускает новые API в старом браузере автоматически» неверно: нужны выбранные преобразования и подходящие полифиллы

**Разбор:** [Babel](https://babeljs.io/docs/), [Babel AST](https://babeljs.io/docs/babel-parser)

</details>

## Практика Promise

### Как написать учебный Promise с цепочкой и обработкой ошибок?

Реализуйте состояния, однократное разрешение, асинхронные обработчики, `then`, `catch`, передачу значения и ошибки по цепочке  
Проверьте синхронный `throw`, отложенное завершение и результат обработчика в виде другого Promise

<details>
<summary>Критерии</summary>

**Ответ**

Учебная реализация показывает механизм, а не заменяет встроенный `Promise`  
Она усваивает thenable, передаёт ошибки и использует очередь микрозадач  
Нет `finally`, статических комбинаторов, species/subclass semantics и уведомлений о необработанном отклонении  
Предполагается, что executor это функция, проверка аргумента конструктора здесь не моделируется  
Производственный код использует встроенный Promise

```js
class MiniPromise {
  #state = 'pending';
  #value;
  #handlers = [];

  constructor(executor) {
    let locked = false;
    const resolve = value => {
      if (locked) return;
      locked = true;
      this.#adopt(value);
    };
    const reject = error => {
      if (locked) return;
      locked = true;
      this.#settle('rejected', error);
    };
    try { executor(resolve, reject); }
    catch (error) { reject(error); }
  }

  #adopt(value) {
    if (value === this) {
      this.#settle('rejected', new TypeError('Self resolution'));
      return;
    }
    if (value !== null &&
        (typeof value === 'object' || typeof value === 'function')) {
      let then;
      try { then = value.then; }
      catch (error) { this.#settle('rejected', error); return; }
      if (typeof then === 'function') {
        queueMicrotask(() => {
          let called = false;
          try {
            then.call(value, next => {
              if (called) return;
              called = true;
              this.#adopt(next);
            }, error => {
              if (called) return;
              called = true;
              this.#settle('rejected', error);
            });
          } catch (error) {
            if (!called) this.#settle('rejected', error);
          }
        });
        return;
      }
    }
    this.#settle('fulfilled', value);
  }

  #settle(state, value) {
    if (this.#state !== 'pending') return;
    this.#state = state;
    this.#value = value;
    for (const handler of this.#handlers) queueMicrotask(handler);
    this.#handlers = [];
  }

  then(onFulfilled, onRejected) {
    return new MiniPromise((resolve, reject) => {
      const run = () => {
        const callback = this.#state === 'fulfilled' ? onFulfilled : onRejected;
        if (typeof callback !== 'function') {
          if (this.#state === 'fulfilled') resolve(this.#value);
          else reject(this.#value);
          return;
        }
        try { resolve(callback(this.#value)); }
        catch (error) { reject(error); }
      };
      if (this.#state === 'pending') this.#handlers.push(run);
      else queueMicrotask(run);
    });
  }

  catch(onRejected) { return this.then(undefined, onRejected); }
}

const order = [];
new MiniPromise(resolve => {
  order.push('executor');
  resolve(2);
  resolve(99);
}).then(value => {
  order.push(value);
  throw new Error('boom');
}).catch(error => order.push(error.message));
order.push('sync');
await new Promise(resolve => setTimeout(resolve, 0));
console.log(JSON.stringify(order));
```

Результат `["executor","sync",2,"boom"]`  
Executor запускается сразу, обработчики позже, повторный `resolve` игнорируется  
`throw` обработчика отклоняет новый Promise, а `catch` принимает эту ошибку  
Вызов `resolve` с ещё pending thenable уже блокирует последующий внешний `reject`, но не завершает ожидание его результата  
Возврат обычного значения из `catch` восстанавливает успешную цепочку, повторный `throw` сохраняет ошибку

Проверки после класса:

```js
const delayed = new MiniPromise(resolve => setTimeout(() => resolve(4), 0));
console.log(await delayed.then(value => Promise.resolve(value + 1)));
console.log(await new MiniPromise(() => { throw new Error('executor'); })
  .catch(error => error.message));
console.log(await new MiniPromise((resolve, reject) => {
  resolve(new MiniPromise(done => setTimeout(() => done(7), 0)));
  reject(new Error('ignored'));
}));
console.log(await new MiniPromise((resolve, reject) => reject('failed'))
  .then().catch(error => error));
let cycle;
cycle = new MiniPromise(resolve => resolve(1)).then(() => cycle);
console.log(await cycle.catch(error => error.name));
```

Ожидается `5`, `executor`, `7`, `failed`, `TypeError`  
Второй блок выполняется вместе с объявлением класса из первого

**Засчитывается, если** показаны обе ветки, порядок микрозадач, новая цепочка, усвоение thenable и блокировка повторного разрешения

**Типичные неверные ответы**

«then просто сохраняет callback и возвращает this» неверно: нужна новая цепочка со своим состоянием и результатом обработчика  
«try/catch вокруг then поймает будущую ошибку» неверно: она возникает позже и должна отклонять следующий Promise

**Разбор:** [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise), [Promises/A+](https://promisesaplus.com/)

</details>

## Практика debounce

### Как выполнить только последний вызов серии и обработать ошибку?

Напишите trailing debounce с сохранением `this` и аргументов  
Что случится при трёх близких вызовах и почему debounce не отменяет уже начатый запрос?

<details>
<summary>Критерии</summary>

**Ответ**

Каждый вызов отменяет предыдущий таймер  
После паузы выполняется последний вызов с его аргументами и контекстом  
Вариант ниже возвращает `undefined`, не Promise результата каждого исходного вызова  
Обязательный `onError` получает и синхронный `throw`, и отклонение асинхронного обработчика, сам `onError` не должен бросать ошибку  
Нет leading-вызова, `maxWait` и метода отмены

```js
function debounce(fn, delayMs, onError) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      Promise.resolve()
        .then(() => fn.apply(this, args))
        .catch(onError);
    }, delayMs);
  };
}

const events = [];
const target = {
  prefix: 'query',
  run: debounce(function (value) {
    events.push(`${this.prefix}:${value}`);
    if (value === 'bad') throw new Error('sync-error');
    if (value === 'reject') return Promise.reject(new Error('async-error'));
  }, 5, error => { events.push(error.message); }),
};
target.run('a');
target.run('ab');
target.run('abc');
await new Promise(resolve => setTimeout(resolve, 20));
target.run('bad');
await new Promise(resolve => setTimeout(resolve, 20));
target.run('reject');
await new Promise(resolve => setTimeout(resolve, 20));
console.log(JSON.stringify(events));
```

Результат `["query:abc","query:bad","sync-error","query:reject","async-error"]`  
Три близких вызова дают только `abc`, две следующие серии завершаются своим сообщением об ошибке  
Таймер задаёт минимальную задержку, не точный момент запуска  
Если поток занят, выполнение будет позже

Debounce полезен для поиска после паузы во вводе  
Он не гарантирует периодические обновления при непрерывном вводе и не подходит вместо throttle для такого требования  
Отменяется лишь ещё не сработавший таймер  
Уже начатый запрос требует отдельной отмены, например `AbortController`, либо проверки актуальности результата, иначе старый ответ может перезаписать новый

**Засчитывается, если** реально выполнен один последний вызов серии, сохранён `this`, обработаны обе ошибки и названа граница отмены

**Типичные неверные ответы**

«setTimeout на каждый ввод это debounce» неверно: без clearTimeout выполнятся все вызовы  
«Debounce отменяет серверный запрос» неверно: таймер не управляет уже запущенной операцией

**Разбор:** [debounce](https://developer.mozilla.org/en-US/docs/Glossary/Debounce), [setTimeout](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout)

</details>

## Источники

- [Лекция 5: IIFE](https://frontend.tech-mail.ru/slides/s5/), [лекция 7](https://frontend.tech-mail.ru/slides/s7/)
- [npm: package.json](https://docs.npmjs.com/cli/configuring-npm/package-json), [npm ci](https://docs.npmjs.com/cli/commands/npm-ci)
- [Node.js: CommonJS](https://nodejs.org/api/modules.html#exports-shortcut)
- [MDN: ES Modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules), [AMD](https://github.com/amdjs/amdjs-api/blob/master/AMD.md), [UMD](https://github.com/umdjs/umd)
- [Rollup: tree shaking](https://rollupjs.org/introduction/#tree-shaking), [webpack: code splitting](https://webpack.js.org/guides/code-splitting/)
- [Babel](https://babeljs.io/docs/), [Babel parser](https://babeljs.io/docs/babel-parser)
- [MDN: Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise), [Promises/A+](https://promisesaplus.com/)
- [MDN: debounce](https://developer.mozilla.org/en-US/docs/Glossary/Debounce), [setTimeout](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout)
