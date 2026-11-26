(function () {
  'use strict';

  var STATUS = {
    came:   'ПРИШЁЛ',
    no:     'БЕЗ ПРИЧИНЫ',
    reason: 'ПРИЧИНА',
    left:   'УШЁЛ'
  };

  var $ = function (id) { return document.getElementById(id); };

  // ---------- Хранилище ----------
  function load(key, def) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? def : v; }
    catch (e) { return def; }
  }
  function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function dayKey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  var DEFAULT_STUDENTS = [
    'Самир Абдуллаев',
    'Ивитта Бочкарева',
    'Дониёр Садиков',
    'Жахонгир Исаков',
    'Денис Колесов',
    'Арсиния Лебедева',
    'Кирилл Манкошев',
    'Abdullox Muradjanov',
    'Рухшона Султанова',
    'Сахобиддин Эгамбердиев',
    'Ойша Азаматова',
    'Рухшона Джалилова',
    'Акбар Мухамедов',
    'Bekzat Tuinbay',
    'Sabina Xamzayeva',
    'Мухаммадсиддик Хуршидов',
    'Муроджон Отамуродов',
    'Муслима Юлдашева',
    'Абдулла Мусаев',
    'Нурзодбек Мирхасилов',
    'Асаль Турсунбаева',
    'Азизахон Менглиева',
    'Мирбосит Мирсидиков',
    'Севинч Иззатуллаева',
    'Mubina Sunnatova'
  ];

  var students = load('wex_students', []);
  // Один раз добавляем список класса (уже добавленные имена не дублируются)
  if (!load('wex_seeded_v1', false)) {
    DEFAULT_STUDENTS.forEach(function (n) {
      if (students.indexOf(n) === -1) students.push(n);
    });
    save('wex_students', students);
    save('wex_seeded_v1', true);
  }
  var currentDay = dayKey(new Date());
  var data = load('wex_att_' + currentDay, {});

  // ---------- Заставка ----------
  window.addEventListener('load', function () {
    setTimeout(function () {
      $('splash').classList.add('hide');
    }, 2800);
  });

  // ---------- Дата и время (автоматически) ----------
  var MONTHS = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  var DAYS = ['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];

  function tick() {
    var d = new Date();
    $('date').textContent = DAYS[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
    $('time').textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    var k = dayKey(d);
    if (k !== currentDay) { // наступил новый день — журнал начинается заново
      currentDay = k;
      data = load('wex_att_' + currentDay, {});
      render();
    }
  }
  tick();
  setInterval(tick, 1000);

  // ---------- Действия ----------
  function setStatus(name, s) {
    var reasonText = '';
    if (s === 'reason') {
      var old = data[name] && data[name].r ? data[name].r : '';
      var r = prompt('Укажите причину для: ' + name, old);
      if (r === null) return;
      reasonText = r.trim();
    }
    if (data[name] && data[name].s === s && s !== 'reason') {
      delete data[name]; // повторное нажатие снимает отметку
    } else {
      data[name] = { s: s, r: reasonText, t: pad(new Date().getHours()) + ':' + pad(new Date().getMinutes()) };
    }
    save('wex_att_' + currentDay, data);
    render();
  }

  $('addForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var name = $('nameInput').value.trim();
    if (!name) return;
    if (students.indexOf(name) === -1) {
      students.push(name);
      save('wex_students', students);
    }
    $('nameInput').value = '';
    render();
  });

  $('clearBtn').addEventListener('click', function () {
    if (confirm('Очистить все отметки за сегодня?')) {
      data = {};
      save('wex_att_' + currentDay, data);
      render();
    }
  });

  $('copyBtn').addEventListener('click', function () {
    var txt = reportText();
    var btn = $('copyBtn');
    function done() { btn.textContent = 'Скопировано'; setTimeout(function () { btn.textContent = 'Скопировать отчёт'; }, 1500); }
    if (navigator.clipboard) { navigator.clipboard.writeText(txt).then(done, function () { prompt('Скопируйте отчёт:', txt); }); }
    else { prompt('Скопируйте отчёт:', txt); }
  });

  // ---------- Отображение ----------
  function groups() {
    var g = { came: [], no: [], reason: [], left: [] };
    students.forEach(function (n) {
      var a = data[n];
      if (!a) return;
      var label = n;
      if (a.s === 'reason' && a.r) label += ' (' + a.r + ')';
      g[a.s].push(label);
    });
    return g;
  }

  function reportText() {
    var g = groups();
    var out = 'Отчёт за ' + currentDay + '\n';
    Object.keys(STATUS).forEach(function (k) {
      out += '\n' + STATUS[k] + ' (' + g[k].length + '): ' + (g[k].join(', ') || '—');
    });
    return out;
  }

  function render() {
    var list = $('list');
    list.innerHTML = '';
    $('empty').classList.toggle('hidden', students.length > 0);

    students.forEach(function (name) {
      var a = data[name];
      var li = document.createElement('li');
      li.className = 'stu';

      var head = document.createElement('div');
      head.className = 'stu-head';
      var left = document.createElement('div');
      var nm = document.createElement('div');
      nm.className = 'stu-name';
      nm.textContent = name;
      left.appendChild(nm);
      if (a) {
        var info = document.createElement('div');
        info.className = 'stu-info';
        info.textContent = a.t + (a.s === 'reason' && a.r ? ' · ' + a.r : '');
        left.appendChild(info);
      }
      var del = document.createElement('button');
      del.className = 'del';
      del.title = 'Удалить ученика';
      del.textContent = '×';
      del.onclick = function () {
        if (confirm('Удалить ученика ' + name + '?')) {
          students = students.filter(function (x) { return x !== name; });
          delete data[name];
          save('wex_students', students);
          save('wex_att_' + currentDay, data);
          render();
        }
      };
      head.appendChild(left);
      head.appendChild(del);

      var btns = document.createElement('div');
      btns.className = 'btns';
      Object.keys(STATUS).forEach(function (k) {
        var b = document.createElement('button');
        b.className = 'b' + (a && a.s === k ? ' on' : '');
        b.setAttribute('data-s', k);
        b.textContent = STATUS[k];
        b.onclick = function () { setStatus(name, k); };
        btns.appendChild(b);
      });

      li.appendChild(head);
      li.appendChild(btns);
      list.appendChild(li);
    });

    // Отчёт
    var g = groups();
    $('cCame').textContent = g.came.length;
    $('cNo').textContent = g.no.length;
    $('cReason').textContent = g.reason.length;
    $('cLeft').textContent = g.left.length;

    var rep = $('report');
    rep.innerHTML = '';
    [['no', 'Не пришли без причины'], ['reason', 'Не пришли по причине'], ['left', 'Ушли'], ['came', 'Пришли']].forEach(function (p) {
      var box = document.createElement('div');
      box.className = 'rg ' + p[0];
      var h = document.createElement('h3');
      h.textContent = p[1] + ' — ' + g[p[0]].length;
      var t = document.createElement('p');
      t.textContent = g[p[0]].join(', ') || '—';
      box.appendChild(h);
      box.appendChild(t);
      rep.appendChild(box);
    });
  }

  render();
})();