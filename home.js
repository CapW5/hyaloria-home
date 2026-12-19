'use strict';

const platforms = {
  douyin: { name: '抖音', hint: '用抖音扫一扫，或搜索抖音号 55361676700' },
  wechat: { name: '微信公众号', hint: '用微信扫一扫，关注 HYALORIA\n也可长按保存，在微信扫一扫中选择相册' },
  rednote: { name: '小红书', hint: '用小红书扫一扫，或直接打开个人主页' }
};

const modal = document.querySelector('dialog');
const shareButton = document.querySelector('.share');
const copyButton = modal.querySelector('.copy-id');
const profile = modal.querySelector('.profile');
const save = modal.querySelector('.save');
const notices = document.querySelectorAll('.notice');
const pageTitle = 'HYALORIA · 个人主页';
const publicUrl = 'https://capw5.github.io/hyaloria-home/';
const douyinId = '55361676700';
// The exact destination encoded in the supplied QR. Only loaded after a click.
profile.href = 'https://www.xiaohongshu.com/user/profile/6a7d05350000000013033800?xsec_token=ABnn4IqGwlKZ2RPN7fAg721Ocvgvz9sf0CDzD_uBaM9qE=&xsec_source=pc_search';
let timer;

function notify(message) {
  clearTimeout(timer);
  const notice = document.querySelector(modal.open ? 'dialog .notice' : 'body > .notice');
  notice.textContent = message;
  timer = setTimeout(() => { notice.textContent = ''; }, 2400);
}

async function copy(text, confirmation) {
  try {
    await navigator.clipboard.writeText(text);
    notify(confirmation);
  } catch {
    window.prompt('请长按或选中复制', text);
  }
}

shareButton.hidden = false;
shareButton.addEventListener('click', async () => {
  if (navigator.share) {
    try {
      await navigator.share({ title: pageTitle, url: publicUrl });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  await copy(publicUrl, '主页链接已复制');
});

copyButton.addEventListener('click', () => copy(douyinId, '抖音号已复制'));
modal.querySelector('.dismiss').addEventListener('click', () => modal.close());
modal.addEventListener('click', (event) => {
  if (event.target !== modal) return;
  const rect = modal.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
});
modal.addEventListener('close', () => {
  // A queued close event may arrive after the next channel is already visible.
  if (modal.open) return;
  for (const notice of notices) notice.textContent = '';
  modal.querySelector('.preview').replaceChildren();
});

function showCode(channel) {
  const preview = channel.querySelector('.code').cloneNode(true);
  modal.querySelector('.preview').replaceChildren(preview);
  // Keep the embedded code visible on slow connections and if the full file fails.
  const original = new Image();
  original.alt = preview.querySelector('img').alt;
  original.onload = () => {
    if (preview.isConnected) preview.replaceChildren(original);
  };
  original.src = channel.href;
}

// Bind before the images arrive so sharing and completed cards work immediately.
document.querySelector('main').addEventListener('click', (event) => {
  const channel = event.target.closest('.channel');
  if (!channel || !modal.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (!channel.querySelector('.code img')) return;
  event.preventDefault();
  const key = channel.dataset.platform;
  const { name, hint } = platforms[key];
  for (const notice of notices) notice.textContent = '';
  modal.querySelector('h2').textContent = name;
  modal.querySelector('#instructions').textContent = hint;
  showCode(channel);
  save.href = channel.href;
  save.download = 'HYALORIA-' + name + '.' + channel.href.split('.').pop();
  profile.hidden = key !== 'rednote';
  copyButton.hidden = key !== 'douyin';
  modal.showModal();
  modal.scrollTop = 0;
});
