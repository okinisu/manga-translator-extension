const assert = require('node:assert/strict');
const {test} = require('node:test');
const {readerSite, episodePage, episodeImage, fetchThroughReader} = require('./core.js');
const manifest = require('./manifest.json');

const globalReader = 'https://www.webtoons.com/en/slice-of-life/example/episode-1/viewer?title_no=2616&episode_no=1';
const globalImage = 'https://webtoon-phinf.pstatic.net/20210721_208/example_JPEG/panel.jpg?type=q90';
const naverReader = 'https://comic.naver.com/webtoon/detail?titleId=42&no=3';
const naverImage = 'https://image-comic.pstatic.net/webtoon/42/3/panel.jpg';

test('WEBTOON selects episode viewers, including CANVAS, not series or homepage URLs', () => {
  assert.equal(readerSite(globalReader), 'webtoons');
  assert.equal(episodePage(globalReader.replace('slice-of-life', 'canvas')), true);
  for (const url of [null, 'https://www.webtoons.com/', globalReader.replace('/viewer', '/list'), globalReader.replace('&episode_no=1', ''), globalReader.replace('episode_no=1', 'episode_no=x'), globalReader.replace('www.webtoons.com', 'www.webtoons.com.example.org')]) {
    assert.equal(readerSite(url), null);
    assert.equal(episodeImage(globalImage, url), false);
  }
  assert.ok(manifest.content_scripts.some(script => script.js.includes('comic.js') && script.matches.includes('https://www.webtoons.com/*/viewer*')));
});

test('WEBTOON accepts only HTTPS URLs on the image CDN and rejects thumbnails', () => {
  assert.equal(episodeImage(globalImage, globalReader), true);
  for (const src of [globalImage.replace('/panel.jpg', '/thumb_1.jpg'), globalImage.replace('https:', 'http:'), globalImage.replace('.net/', '.net.example.org/'), globalImage.replace('.net/', '.net:8443/'), globalImage.replace('://', '://user:pass@'), naverImage]) {
    assert.equal(episodeImage(src, globalReader), false);
  }
});

test('NAVER keeps episode-scoped image checks and automatic-start routing', () => {
  assert.equal(readerSite(naverReader), 'naver');
  assert.equal(episodePage(naverReader), true);
  assert.equal(episodePage('https://comic.naver.com/webtoon'), false);
  assert.equal(episodeImage(naverImage, naverReader), true);
  assert.equal(episodeImage(naverImage.replace('/42/3/', '/42/4/'), naverReader), false);
  assert.equal(episodeImage(globalImage, naverReader), false);
});

test('NAVER mobile accepts its episode reader and restricts panels to that episode', () => {
  const url = 'https://m.comic.naver.com/webtoon/detail?titleId=832667&no=40&week=wed&listSortOrder=DESC&listPage=3';
  const src = 'https://image-comic.pstatic.net/mobilewebimg/832667/40/panel.jpg';
  assert.equal(readerSite(url), 'naver-mobile');
  assert.equal(episodePage(url), true);
  assert.equal(fetchThroughReader(readerSite(url)), true);
  assert.equal(fetchThroughReader(readerSite(naverReader)), false);
  assert.equal(fetchThroughReader(readerSite(globalReader)), true);
  assert.equal(episodeImage(src, url), true);
  for (const other of [url.replace('/detail', '/list'), url.replace('no=40', 'no=x'), url.replace('naver.com', 'naver.com.example.org')]) {
    assert.equal(episodePage(other), false);
    assert.equal(episodeImage(src, other), false);
  }
  for (const image of [src.replace('/40/', '/41/'), src.replace('/832667/', '/832668/'), src.replace('/mobilewebimg/', '/webtoon/'), src.replace('://image-', '://other-'), src.replace('panel.jpg', 'thumbnail.jpg')]) {
    assert.equal(episodeImage(image, url), false);
  }
  assert.ok(manifest.content_scripts.some(script => script.js.includes('comic.js') && script.matches.includes('https://m.comic.naver.com/webtoon/detail*')));
});
