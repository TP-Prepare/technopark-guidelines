# JavaScript: события, области видимости и прототипы

Вопросы для фронтенда из РК1  
Код и задачи ниже тренировочные

## События

### Чем отличаются способы назначить обработчик?

Сравните HTML-атрибут `onclick`, свойство `button.onclick`, `addEventListener` и React-проп `onClick`  
Покажите, как снять обработчик и выбрать фазу события

<details>
<summary>Критерии</summary>

**Ответ:** HTML-атрибут содержит код, а DOM-свойство принимает функцию  
Новое присваивание `onclick` заменяет прежний обработчик этого свойства  
`addEventListener` позволяет независимо добавить несколько слушателей, выбрать `capture`, `once`, `passive` и `signal`  
Повторная регистрация той же функции для того же типа и значения `capture` не создаёт второй слушатель  
Для `removeEventListener` нужны те же тип, ссылка на функцию и значение `capture`

У обычной функции-слушателя `this` совпадает с `event.currentTarget`, стрелка берёт `this` из внешней области  
`target` может быть вложенным элементом, а `currentTarget` указывает узел с текущим слушателем  
В React `onClick` является пропом обработчика, это не строковый HTML-атрибут  
Написание `onclick` в DOM и `onClick` в JSX не взаимозаменяемо

**Засчитывается, если:** студент различает замену и добавление, сохраняет ссылку для удаления и объясняет захват и всплытие

**Типичные неверные ответы:** «`return false` в `addEventListener` отменит действие»  
Нужно вызвать `event.preventDefault()`, а для остановки распространения используют `stopPropagation()`  
В пассивном слушателе отменить действие нельзя

**Разбор:** [MDN: addEventListener](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener), [React: события](https://react.dev/learn/responding-to-events)

</details>

### Практика: что выведут два клика?

Выполните в пустой тестовой странице без CSP-ограничений консоли, затем вызовите `button.click()` дважды

```js
const button = document.createElement('button');
button.textContent = 'Проверить';
document.body.append(button);
button.onclick = () => console.log('first');
button.onclick = () => console.log('second');
function logExtra() { console.log('extra'); }
button.addEventListener('click', logExtra, { once: true });
```

<details>
<summary>Критерии</summary>

**Ответ:** первый клик выведет `second`, `extra`, второй только `second`  
`first` заменён до кликов, дополнительный слушатель удаляется после первого вызова  
Проверка: сравнить Console, затем удалить учебную кнопку через `button.remove()`

**Засчитывается, если:** предсказаны оба клика и названа причина каждого результата

**Типичные неверные ответы:** «Выведутся все три»  
Присваивание свойства не накапливает обработчики

**Разбор:** [MDN: once](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener#parameters)

</details>

## Лексическое окружение и асинхронность

### Что сохраняет замыкание и когда запустится таймер?

Объясните область поиска переменной и отличие `var` от `let` в колбэках

```js
function schedule() {
  for (var i = 0; i < 3; i++) {
    setTimeout(() => console.log('var', i), 0);
  }
  for (let j = 0; j < 3; j++) {
    setTimeout(() => console.log('let', j), 0);
  }
}
schedule();
```

<details>
<summary>Критерии</summary>

**Ответ:** лексическое окружение связывает имена с переменными и внешним окружением  
Функция ищет переменные по месту определения, не по месту вызова  
Замыкание сохраняет доступ к binding, а не замораживает копию значения

Все три колбэка первого цикла читают одну переменную `i`, к моменту вызова она равна `3`  
Второй цикл создаёт отдельный binding `j` для каждой итерации, поэтому получаются `0`, `1`, `2`  
Ожидаемые строки: `var 3` три раза, затем `let 0`, `let 1`, `let 2`

`setTimeout` возвращает идентификатор сразу и планирует задачу после задержки  
Ноль не означает немедленный вызов: текущая задача и микрозадачи должны завершиться, занятый поток или ограничения браузера задержат таймер  
`clearTimeout(id)` отменяет ещё не выполненный таймер  
Для исправления первого цикла достаточно `let`; при необходимости `var` можно передавать значение параметром отдельной функции

**Засчитывается, если:** объяснены все шесть строк через bindings, а задержка не названа гарантированным временем запуска

**Типичные неверные ответы:** «Колбэк запоминает значение на момент регистрации»  
Тогда три значения `i` не совпали бы

**Разбор:** [MDN: замыкания](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures), [таймер](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout)

</details>

### Где видны var и let и что меняет use strict?

Сравните блок, функцию, обычный браузерный script и ES module  
Что произойдёт при чтении до объявления и присваивании необъявленному имени?

<details>
<summary>Критерии</summary>

**Ответ:** `var` ограничен функцией, а не блоком `if` или `for`  
Объявление поднимается, до присваивания доступно значение `undefined`  
`let` ограничен блоком, до инициализации находится в temporal dead zone: чтение, даже через `typeof`, даёт `ReferenceError`  
Повторное `let` в той же области запрещено, повторное `var` допустимо при отсутствии конфликтующего лексического объявления

Верхнеуровневый `var` в обычном браузерном script создаёт свойство глобального объекта, `let` создаёт глобальную лексическую привязку без свойства `window`  
В ES module оба объявления локальны модулю  
Консоль DevTools имеет особенности, поэтому эту разницу проверяют двумя отдельными HTML-документами, с обычным script и `type="module"`

`'use strict'` включает строгий режим для script или функции, модули и тела классов уже строгие  
Присваивание необъявленному имени в строгом режиме даёт `ReferenceError`, вместо неявного глобального свойства в обычном нестрогом script  
Строгий режим не превращает `var` в блочную переменную и не делает верхнеуровневый `var` модульным  
У обычного вызова функции без получателя `this` в strict равен `undefined`

**Засчитывается, если:** названы TDZ, область блока и функции, различие глобального объекта и глобального окружения, отдельные правила модуля

**Типичные неверные ответы:** «`let` не поднимается вообще»  
Привязка существует в области, но не доступна до инициализации

**Разбор:** MDN: [var](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var), [let](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let), [strict mode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode)

</details>

### Как связаны Promise и таймер?

Предскажите порядок и объясните состояния Promise

```js
console.log('start');
setTimeout(() => console.log('timer'), 0);
new Promise((resolve) => {
  console.log('executor');
  resolve(2);
}).then((value) => {
  console.log('then', value);
  throw new Error('example');
}).catch((error) => console.log('caught', error.message));
console.log('end');
```

<details>
<summary>Критерии</summary>

**Ответ:** порядок: `start`, `executor`, `end`, `then 2`, `caught example`, `timer`  
Executor выполняется синхронно, обработчики `then` и `catch` через микрозадачи после текущего кода, до следующей задачи таймера

У Promise состояния `pending`, `fulfilled`, `rejected`, последние два окончательны  
`then` возвращает новый Promise: возвращённое значение выполняет его, выброшенная ошибка отклоняет, возвращённый Promise связывает результат цепочки с его исходом  
Вызов `resolve` с другим ожидающим Promise не означает немедленный переход в `fulfilled`  
`catch` обрабатывает отклонение цепочки, но не ловит исключение из отдельного колбэка таймера без связи с этой цепочкой  
Сам Promise не создаёт поток и не отменяет автоматически начатую операцию

**Засчитывается, если:** верен порядок, различены executor и реакции, объяснено распространение результата и ошибки

**Типичные неверные ответы:** «Весь код внутри Promise асинхронный»  
Executor из примера выполняется до `end`

**Разбор:** [MDN: Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)

</details>

## Прототипы и свойства

### Где находятся статический метод и метод экземпляра?

Объясните `Number.prototype`, `Object.defineProperty` и `configurable`  
Предскажите вывод без изменения встроенных прототипов

```js
'use strict';
class Counter {
  static from(value) { return new Counter(value); }
  constructor(value) { this.value = value; }
  read() { return this.value; }
}
const counter = Counter.from(7);
console.log(counter.read(), typeof counter.from);
console.log(Object.getPrototypeOf(counter) === Counter.prototype);
console.log((7).toFixed(1), Number.isInteger(7));
Object.defineProperty(counter, 'label', { value: 'demo' });
console.log(Object.keys(counter).join(','));
console.log(Reflect.deleteProperty(counter, 'label'));
```

<details>
<summary>Критерии</summary>

**Ответ:** строки: `7 undefined`, `true`, `7.0 true`, `value`, `false`  
Поиск свойства начинается с самого объекта, затем идёт по цепочке прототипов до `null`  
`read` находится на `Counter.prototype`, `from` на конструкторе `Counter`  
Свойство конструктора `prototype` и внутренний прототип экземпляра связаны, но это разные понятия

`Number.prototype.toFixed` доступен числовому примитиву через временную объектную обёртку  
`Number.isInteger` статический и вызывается на `Number`, не на числе  
Не следует добавлять учебный метод в `Number.prototype`: глобальное изменение может столкнуться с чужим кодом

`Object.defineProperty` статический метод `Object`, он задаёт собственное свойство и его дескриптор  
Для нового свойства пропущенные `writable`, `enumerable`, `configurable` равны `false`  
Поэтому `label` не перечисляется, не перезаписывается и не удаляется  
`Reflect.deleteProperty` возвращает `false`, а оператор `delete` для такого свойства в strict выбрасывает `TypeError`  
`configurable: false` запрещает удаление и большинство изменений дескриптора, но не равнозначно «значение навсегда неизменно»: у data-свойства с `writable: true` значение ещё меняется, а `writable` можно переключить в `false`  
Дескриптор либо data (`value`, `writable`), либо accessor (`get`, `set`), смешивать их нельзя

**Засчитывается, если:** студент находит владельцев методов, объясняет все строки и различает `writable` и `configurable`

**Типичные неверные ответы:** «Статический метод наследуется экземпляром через prototype»  
Цепочка экземпляра не проходит через объект конструктора

**Разбор:** MDN: [Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number), [defineProperty](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty)

</details>

## Источники

- MDN: [addEventListener](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener), [замыкания](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures), [setTimeout](https://developer.mozilla.org/en-US/docs/Web/API/Window/setTimeout)
- MDN: [var](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/var), [let](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let), [Strict mode](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode), [Promise](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise)
- MDN: [Number](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number), [Object.defineProperty](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/defineProperty)
- MDN: [Reflect.deleteProperty](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Reflect/deleteProperty)
- React: [Responding to Events](https://react.dev/learn/responding-to-events)
