import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';

const home = readFileSync('dist/index.html', 'utf8');
const games = readFileSync('dist/games/index.html', 'utf8');

test('home features only KnitTools and Clocklings with their phone previews', () => {
  assert.equal(home.match(/class="app-panel"/g)?.length, 2);
  assert.doesNotMatch(home, /dbcheck/i);
  for (const [domain, image] of [['knittoolsapp.com', 'knittools-counter'], ['clocklings.app', 'clocklings-home']]) {
    const src = `/images/${image}.webp`;
    assert.ok(home.includes(`href="https://${domain}"`), domain);
    assert.ok(home.includes(`src="${src}"`) && existsSync('dist' + src), image);
  }
});

test('both galleries show the matching cover and published platforms for each game', () => {
  for (const slug of ['corners-apart', 'bubble-breakaway', 'gullberry-cove']) {
    assert.ok(home.includes(`href="/games/#${slug}"`), slug);
    const image = `/images/games/${slug}-poster.webp`;
    assert.ok(existsSync('dist' + image), image);
    for (const page of [home, games]) {
      const item = page.split(`id="${slug}"`)[1]?.split('</li>')[0];
      assert.ok(item?.includes(`src="${image}"`), image);
      for (const [platform, base] of [['GamePix', 'https://www.gamepix.com/play/'], ['itch.io', 'https://finnvek.itch.io/']]) {
        assert.ok(item.includes(`href="${base}${slug}"`), `${slug} on ${platform}`);
        assert.ok(item.includes(`>${platform}</a>`), platform);
      }
      if (slug === 'gullberry-cove') {
        assert.doesNotMatch(item, /noengines\.com/);
      } else {
        assert.ok(item.includes(`href="https://noengines.com/games/${slug}"`), slug);
        assert.ok(item.includes('>No Engines</a>'));
      }
    }
  }
});
