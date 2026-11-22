/**
 * Test-runner shim: lets `node --test` resolve the repo's extensionless
 * relative imports against .ts files (Node's native type stripping handles
 * the rest). Usage: node --import ./scripts/register-ts.mjs --test <files>
 */
import { createRequire, register } from 'node:module';

register(new URL('./ts-resolver.mjs', import.meta.url));

/**
 * Metro's `require('./sound.mp3')` for assets, which modules call at load
 * time: an asset becomes a numeric id, as on device; anything else goes to
 * Node's own require.
 */
const ASSET = /\.(mp3|wav|m4a|aac|png|jpe?g|gif|webp|svg|ttf|otf|json)$/i;
const nodeRequire = createRequire(import.meta.url);
let nextAssetId = 1;
const assetIds = new Map();
globalThis.require ??= (id) => {
  if (ASSET.test(id) && !id.endsWith('.json')) {
    if (!assetIds.has(id)) assetIds.set(id, nextAssetId++);
    return assetIds.get(id);
  }
  return nodeRequire(id);
};
