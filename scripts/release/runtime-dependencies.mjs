import assert from 'node:assert/strict';
import { cp, mkdir, readFile, readdir, realpath } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

// Only complete package payloads may be reused. A traced package may have its
// manifest but still lack native/WASM resources, so its presence is insufficient.
const completedPackages = new Set();
const copiedPayloads = new Set();

async function installedAncestor(name, from) {
  const require = createRequire(path.join(from, 'package.json'));
  // Do not call require.resolve here: a lookup before copying a conflicting
  // version would cache the ancestor resolution in this packaging process.
  for (const lookup of require.resolve.paths(name) || []) {
    try {
      const candidate = await realpath(path.join(lookup, name));
      return candidate;
    } catch (error) { if (!['ENOENT', 'ENOTDIR'].includes(error.code)) throw error; }
  }
}

async function packageDirectory(name, from) {
  assert(/^(@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/i.test(name), 'Unsafe runtime dependency name');
  const require = createRequire(path.join(from, 'package.json'));
  try { return path.dirname(require.resolve(`${name}/package.json`)); }
  catch (error) {
    if (error.code !== 'ERR_PACKAGE_PATH_NOT_EXPORTED') throw error;
    // Native data packages such as libvips export subpaths but no JS entry point.
    // Find their metadata through Node's lookup paths; callers still enforce root containment.
    for (const lookup of require.resolve.paths(name) || []) {
      const candidate = path.join(lookup, name);
      try { if (JSON.parse(await readFile(path.join(candidate, 'package.json'), 'utf8')).name === name) return candidate; }
      catch (failure) { if (!['ENOENT', 'ENOTDIR'].includes(failure.code)) throw failure; }
    }
    throw error;
  }
}

/** Copy package payload only. pnpm 12 also places peer/build tools in this directory. */
export async function copyRuntimePackage(source, target, moduleRoot) {
  const actual = await realpath(source), root = await realpath(moduleRoot);
  await cp(actual, target, { recursive: true, dereference: true,
    filter: async candidate => {
      if (candidate === path.join(actual, 'node_modules')) return false;
      // Some runtime tarballs publish repository workflows; these are tooling,
      // never runtime resources, and must still fail the final artifact gate.
      if (/(^|[\\/])\.(?:git|github)([\\/]|$)/i.test(path.relative(actual, candidate))) return false;
      const relative = path.relative(root, await realpath(candidate));
      assert(relative && !relative.startsWith('..') && !path.isAbsolute(relative), 'Runtime dependency file escapes isolated node_modules');
      return true;
    } });
  const destination = await realpath(target);
  copiedPayloads.add(destination);
  completedPackages.delete(destination);
}

/** Keep each dependency's own versions; copying only direct pnpm siblings loses transitive modules. */
export async function materializeDependencies(source, target, moduleRoot, ancestors = new Set(), runtimeRoot) {
  const actual = await realpath(source), actualRoot = await realpath(moduleRoot);
  const relative = path.relative(actualRoot, actual);
  assert(relative && !relative.startsWith('..') && !path.isAbsolute(relative), 'Runtime dependencies must come from the isolated node_modules tree');
  if (ancestors.has(actual)) return;
  const chain = new Set([...ancestors, actual]);
  const manifest = JSON.parse(await readFile(path.join(actual, 'package.json'), 'utf8'));
  for (const dependency of Object.keys({ ...manifest.dependencies, ...manifest.optionalDependencies })) {
    let resolved;
    try { resolved = await realpath(await packageDirectory(dependency, actual)); }
    catch (error) {
      if (Object.hasOwn(manifest.optionalDependencies || {}, dependency) && error.code === 'MODULE_NOT_FOUND') continue;
      throw error;
    }
    if (chain.has(resolved)) continue; // Node resolves the same ancestor from its parent node_modules.
    const expected = JSON.parse(await readFile(path.join(resolved, 'package.json'), 'utf8'));
    const existing = await installedAncestor(dependency, target);
    try {
      if (existing && completedPackages.has(existing)) {
        const installed = JSON.parse(await readFile(path.join(existing, 'package.json'), 'utf8'));
        if (installed.name === expected.name && installed.version === expected.version) continue;
      }
    } catch (error) {
      if (!['MODULE_NOT_FOUND', 'ENOENT', 'ENOTDIR'].includes(error.code)) throw error;
    }
    const dependencyRelative = path.relative(actualRoot, resolved);
    assert(dependencyRelative && !dependencyRelative.startsWith('..') && !path.isAbsolute(dependencyRelative), 'Runtime dependency escapes isolated node_modules');
    let destination = path.join(target, 'node_modules', dependency);
    if (runtimeRoot) {
      const shared = path.join(runtimeRoot, dependency);
      let sharedActual, sharedManifest;
      try {
        sharedActual = await realpath(shared);
        sharedManifest = JSON.parse(await readFile(path.join(sharedActual, 'package.json'), 'utf8'));
      } catch (error) { if (!['ENOENT', 'ENOTDIR'].includes(error.code)) throw error; }
      // Match normal npm resolution. Never overwrite another version or bypass
      // a nearer package that would shadow the shared installation.
      if ((!existing || existing === sharedActual) && (!sharedManifest ||
        (sharedManifest.name === expected.name && sharedManifest.version === expected.version))) destination = shared;
    }
    await mkdir(path.dirname(destination), { recursive: true });
    await copyRuntimePackage(resolved, destination, actualRoot);
    await materializeDependencies(resolved, destination, actualRoot, chain, runtimeRoot);
  }
  const destination = await realpath(target);
  if (copiedPayloads.has(destination)) completedPackages.add(destination);
}

export async function findInstalledPackage(name, version, moduleRoot) {
  assert(typeof name === 'string' && /^(@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/i.test(name), 'Unsafe external runtime package name');
  const store = path.join(moduleRoot, '.pnpm');
  for (const entry of await readdir(store, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === 'node_modules') continue;
    const candidate = path.join(store, entry.name, 'node_modules', name);
    try {
      const manifest = JSON.parse(await readFile(path.join(candidate, 'package.json'), 'utf8'));
      if (manifest.name === name && manifest.version === version) return realpath(candidate);
    } catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  throw new Error('Externalized runtime dependency not found in the isolated lockfile installation');
}

export async function validateDependencyClosure(directory, artifactRoot, visited = new Set()) {
  const actual = await realpath(directory), root = await realpath(artifactRoot);
  const relative = path.relative(root, actual);
  assert(relative && !relative.startsWith('..') && !path.isAbsolute(relative), 'Runtime module resolves outside the artifact');
  if (visited.has(actual)) return;
  visited.add(actual);
  const manifest = JSON.parse(await readFile(path.join(actual, 'package.json'), 'utf8'));
  for (const dependency of Object.keys({ ...manifest.dependencies, ...manifest.optionalDependencies })) {
    let resolved;
    try { resolved = await packageDirectory(dependency, actual); }
    catch (error) {
      if (Object.hasOwn(manifest.optionalDependencies || {}, dependency) && error.code === 'MODULE_NOT_FOUND') continue;
      throw error;
    }
    await validateDependencyClosure(resolved, root, visited);
  }
}
