const $ = id => document.getElementById(id);

const icons = {
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  chevron: 'M6 9l6 6 6-6',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 6v6l4 2',
  star: 'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  rank: 'M12 2l9 4v6q0 6-9 10-9-4-9-10V6z M8 12l4-3 4 3',
  save: 'M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6',
  copy: 'M9 9h12v12H9z M15 6V3H3v12h3',
  share: 'M12 15V2m-5 5 5-5 5 5M5 10H3v11h18V10h-2'
};

const icon = k =>
  `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 24 24">
    <path d="${icons[k]}"/>
  </svg>`;

document.querySelectorAll('[data-icon]').forEach(el => {
  el.outerHTML = icon(el.dataset.icon);
});

Object.assign(icons, {
  kill: 'M4 4l5 1 12 12-4 4L5 9z M14 21l7-7 M4 20l5-5 M3 16l5 5 M15 8l4-4 2-1-1 4-3 3',

  skull: 'M7 16a8 8 0 1 1 10 0v5H7z M8 11h1m6 0h1 M10 18v3m4-3v3',

  aim: 'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v6m0 10v6M1 12h6m10 0h6M12 12h.1',

  bolt: 'M14 2 4 14h7l-1 8 10-13h-7z',

  medal: 'M6 9a6 6 0 1 0 12 0 6 6 0 1 0-12 0M8 14l-2 8 6-3 6 3-2-8M10 9l1 1 3-3',

  tier0: icons.rank,

  tier1: icons.rank + ' M8 16l4-3 4 3',

  tier2: 'M12 2l9 4v6q0 6-9 10-9-4-9-10V6z M8 9l4-3 4 3M8 13l4-3 4 3M8 17l4-3 4 3',

  tier3: 'M12 2l9 4v6q0 6-9 10-9-4-9-10V6z M7 9l2 6h6l2-6-3 2-2-4-2 4z'
});


/* ==========================================
   RÜTBE VE ROZET REHBERİ
========================================== */

function renderGuide() {
  const rules = $('rules');

  if (!rules) return;

  const badgeIcons = {
    'HS Makinesi': 'aim',
    'Durdurulamaz': 'bolt',
    'Savaşçı': 'kill'
  };

  const rankRows = ranks.map(([min, name], i) => {

    const threshold = i === 0
      ? decimal(ranks[1][0]) + ' altı'
      : decimal(min) + ' ve üzeri';

    return `
      <p class="guide-row">
        <span class="guide-name">
          ${icon('tier' + i)}
          ${name}
        </span>

        <b>${threshold}</b>
      </p>
    `;

  }).join('');

  const badgeRows = badges.map(([name, rule]) => `

    <p class="guide-row">
      <span class="guide-name">
        ${icon(badgeIcons[name] || 'medal')}
        ${name}
      </span>

      <b>${rule}</b>
    </p>

  `).join('');

  rules.innerHTML = `

    <section class="guide-group guide-ranks">

      <strong>K/D rütbeleri</strong>

      ${rankRows}

    </section>

    <section class="guide-group guide-badges">

      <strong>Başarı rozetleri</strong>

      ${badgeRows}

    </section>

    <small class="guide-note">
      K/D, öldürme sayısının ölüm sayısına bölünmesiyle hesaplanır.
      Ölüm sayısı sıfırsa bölen 1 alınır.
      Rütbeni, yuvarlanmamış K/D değerinle ulaştığın en yüksek eşik belirler.
      HS, kafadan vurma oranıdır.
      Koşulunu karşıladığın her rozeti kazanırsın.
    </small>

  `;
}

renderGuide();


/* ==========================================
   OYUNCU KARTI VERİLERİ
========================================== */

function cardData(p) {

  const rank = performanceOf(p);

  const stats = [
    ['kill', 'Öldürme', p.total_kills],
    ['skull', 'Ölüm', p.total_deaths],
    ['aim', 'HS oranı', p.hs_percent],
    ['bolt', 'Toplam hasar', p.total_damage]
  ].map(([key, name, val]) => [
    key,
    name,
    val == null || !Number.isFinite(+val)
      ? '—'
      : (key === 'aim' ? '%' : '') +
        Math.floor(val).toLocaleString('tr-TR')
  ]);

  return {
    ...rank,
    stats,

    accent: [
      '#dae1ef',
      '#ffabb4',
      '#ff6779',
      '#ffd68c'
    ][rank.level],

    target: rank.next
      ? 'Sonraki rütbe · ' +
        rank.next[1] +
        ' (' +
        decimal(rank.next[0]) +
        ')'
      : 'En yüksek rütbe'
  };
}


/* ==========================================
   OYUNCU KARTININ OLUŞTURULMASI
========================================== */

function drawCard(p) {

  const {
    level,
    current,
    kd,
    progress,
    earned,
    stats,
    accent,
    target
  } = cardData(p);

  const card = document.createElement('article');

  card.className = 'card';

  card.style.setProperty('--accent', accent);

  card.innerHTML = `

    <div class="identity">

      <div class="bar">

        <small>ŞEHRİN EFENDİLERİ</small>

        <button class="fav">
          ${icon('star')}
        </button>

      </div>

      <h2></h2>

      <div class="rank">
        ${icon('tier' + level)}
        ${current[1]}
      </div>

    </div>

    <div class="details">

      <div class="score">

        <strong>
          <small>K/D</small>
          ${decimal(kd)}
        </strong>

        <div class="progress">

          <div class="bar">
            <b>${current[2]}</b>
            <span>${target}</span>
          </div>

          <div class="track">
            <div style="width:${progress * 100}%"></div>
          </div>

        </div>

      </div>

      <div class="stats">

        ${stats.map(([key, name, value]) => `

          <div>
            <span>
              ${icon(key)}
              ${name}
            </span>

            <b>${value}</b>
          </div>

        `).join('')}

      </div>

      ${earned.length ? `

        <div class="badges">

          ${earned.map(([label, rule]) => `

            <span title="${rule}">
              ${icon('medal')}
              ${label}
            </span>

          `).join('')}

        </div>

      ` : ''}

      <footer>
        COUNTER-STRIKE 1.6
        <span>95.173.173.81</span>
      </footer>

    </div>

  `;

  card.querySelector('h2').textContent = p.nick;


  /* FAVORİ İŞLEMLERİ */

  const fav = card.querySelector('button');

  function update() {

    const active = saved.favorites.includes(p.nick);

    fav.setAttribute('aria-pressed', active);

    fav.title = active
      ? 'Favorilerden çıkar'
      : 'Favorilere ekle';

    fav.setAttribute('aria-label', fav.title);
  }

  update();

  fav.onclick = () => {
    toggleFavorite(p.nick);
    update();
  };

  return card;
}