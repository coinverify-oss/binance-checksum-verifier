import { sha256 } from '@noble/hashes/sha256';
let active;
self.onmessage = async ({data: {id, file}}) => {
  active = id;
  if (!file) return;
  try {
    const digest = sha256.create();
    const chunk = 4 * 1024 * 1024;
    let last = 0;
    for (let offset = 0; offset < file.size; offset += chunk) {
      const bytes = new Uint8Array(await file.slice(offset,offset+chunk).arrayBuffer());
      if (active !== id) return;
      digest.update(bytes);
      const progress = Math.floor(100*(offset+bytes.length)/file.size);
      if (progress !== last) self.postMessage({id, progress});
      last = progress;
    }
    self.postMessage({id, digest: Array.from(digest.digest(), b=>b.toString(16).padStart(2,'0')).join('')});
  } catch {self.postMessage({id, error:true})}
};
