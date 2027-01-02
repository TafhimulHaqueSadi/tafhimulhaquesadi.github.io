import {siteURL} from './config.js';
const cache = new Map();
export function loadData(name) {
  if (!/^[a-z][a-z0-9-]*$/.test(name)) return Promise.reject(new Error('Invalid dataset name'));
  if (!cache.has(name)) {
    const promise = fetch(siteURL(`data/${name}.json`), {credentials:'same-origin'}).then(response => {
      if (!response.ok) throw new Error(`Dataset ${name}: HTTP ${response.status}`);
      return response.json();
    }).catch(error => { cache.delete(name); throw error; });
    cache.set(name, promise);
  }
  return cache.get(name);
}
