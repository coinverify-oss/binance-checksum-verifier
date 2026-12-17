'use strict';
const $ = id => document.getElementById(id);
const drop = $('drop'), expected = $('expected'), hash = $('hash');
let en = false, current, job, percentage, failure, demo, copied, timer;
const tr = (zh,eng) => en ? eng : zh;
const labels = [...document.querySelectorAll('[data-en]')];
labels.forEach(el => el.dataset.zh = el.textContent);
function show() {
  const ref = expected.value.trim().toLowerCase();
  const invalid = ref && !/^[a-f0-9]{64}$/.test(ref);
  const state = $('status');
  state.className = '';
  $('progress').hidden = !job;
  $('progress').value = percentage || 0;
  $('copy').disabled = !hash.value;
  $('copy').lastElementChild.textContent = copied ? tr('已复制','Copied') : tr('复制','Copy');
  $('clear').textContent = job ? tr('取消计算','Cancel') : tr('重置','Reset');
  expected.setAttribute('aria-invalid', String(Boolean(invalid)));
  if (current) {
    $('filename').textContent = current.name;
    $('size').textContent = current.size.toLocaleString() + tr(' 字节',' bytes');
    $('choose').textContent = tr('更换文件','Change file');
  } else {
    for (const id of ['filename','size','choose']) $(id).textContent = $(id).dataset[en?'en':'zh'];
  }
  let msg;
  if (failure) msg = failure;
  else if (job) msg = tr('正在计算 ','Calculating ') + percentage + '%';
  else if (invalid) msg = tr('请输入 64 位十六进制字符（0–9、a–f）。','Enter exactly 64 hexadecimal characters (0–9, a–f).');
  else if (!hash.value) msg = tr('等待选择文件','Waiting for a file');
  else if (!ref) msg = tr('计算完成，填入参考值即可比对。','Hash ready. Add a reference to compare.');
  else if (ref === hash.value) {
    state.className = 'good';
    msg = tr('✓ 校验值一致，请确认参考值来源可信。','✓ Match. Check that the reference is trustworthy.');
  } else {
    state.className = 'bad';
    msg = tr('× 校验值不一致，请暂停安装并核实来源。','× Mismatch. Stop and verify the source before installing.');
  }
  if (failure || (invalid && !job)) state.className = 'bad';
  state.textContent = msg;
}
function language() {
  document.documentElement.lang = en ? 'en' : 'zh-CN';
  $('lang').lastElementChild.textContent = en ? '中文' : 'EN';
  $('lang').setAttribute('aria-label',en ? '切换中文' : 'Switch to English');
  labels.forEach(el => el.textContent = el.dataset[en?'en':'zh']);
  expected.placeholder = tr('粘贴发布方提供的 64 位十六进制值','Paste the publisher’s 64-character SHA-256');
  hash.placeholder = tr('选择文件后自动计算','Computed automatically when you pick a file');
  document.title = tr('SHA-256 文件校验工具','SHA-256 File Verifier') + ' · CoinVerify';
  show();
}
function stop(){
  if (job && worker) worker.postMessage({id:0});
  job = null;
  copied = false;
  failure = '';
  hash.value = '';
  percentage = 0;
}
function start(file, example=false) {
  stop();
  if (example) expected.value = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
  else if (demo) expected.value = '';
  demo = example;
  current = file;
  if (!file) return show();
  if (!worker) return failed();
  job = ++sequence;
  try { worker.postMessage({id:job, file}); show(); }
  catch { failed(); }
}
function failed() {
  stop();
  failure = tr('读取或计算失败，请检查权限并刷新页面。','Unable to read or hash. Check permissions and reload.');
  show();
}
let worker, sequence = 0;
try {
  worker = new Worker('assets/sha256.js');
  worker.onmessage = ({data}) => {
    if (job !== data.id) return;
    if (data.error) return failed();
    if (data.digest) {
      job = null;
      hash.value = data.digest;
    } else percentage = data.progress;
    show();
  };
  worker.onerror = () => {worker = null; failed()};
} catch { failed(); }
$('lang').onclick = () => { en = !en; language() };
$('example').onclick = () => start(new File(['abc'],'example.txt'),true);
$('clear').onclick = () => {expected.value=''; start(null)};
expected.oninput = () => {demo=false; show()};
drop.onclick = () => $('file').click();
$('file').onchange = e => {
  if(e.target.files.length) start(e.target.files[0]);
  e.target.value = '';
};
for (const type of ['dragover','drop']) window.addEventListener(type, e => e.preventDefault());
drop.ondragover = () => drop.classList.add('over');
drop.ondragleave = () => drop.classList.remove('over');
drop.ondrop = e => {
  drop.classList.remove('over');
  const files = e.dataTransfer.files;
  if(files.length === 1) start(files[0]);
  else {
    start(null);
    failure = tr('请一次拖入一个文件。','Drop one file at a time.');
    show();
  }
};
$('copy').onclick = async () => {
  const text = hash.value;
  try {
    await navigator.clipboard.writeText(text);
    if (hash.value !== text) return;
    copied = true;
    show();
    clearTimeout(timer);
    timer = setTimeout(()=>{copied=false; show()},1800);
  } catch {
    hash.select();
    $('status').textContent = tr('已选择校验值，请手动复制。','Hash selected. Copy it manually.');
  }
};
language();
