#!/usr/bin/env node
/**
 * Compiles every project sketch in firmware/<name>/<name>.ino for Elyssa and copies the files the web
 * uploader needs to public/flash/<name>/ (bootloader, partition table, boot_app0, program + manifest.json).
 *
 *   npm run firmware                      # uses the installed Elyssa board package
 *   ELYSSA_VARIANT="C:\...\Elyssa-dev-board\platform\variants\elyssa" npm run firmware
 *                                         # uses a local, not yet released variant (pins_arduino.h)
 *
 * Needs arduino-cli (it ships inside Arduino IDE 2) and the Moovma board package installed.
 * Set ARDUINO_CLI to its path if it is not found automatically.
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const FQBN = 'moovma:esp32:elyssa';
const SRC = path.join(ROOT, 'firmware');
const OUT = path.join(ROOT, 'public', 'flash');

function findCli() {
  const tries = [
    process.env.ARDUINO_CLI,
    'C:\\Program Files\\Arduino IDE\\resources\\app\\lib\\backend\\resources\\arduino-cli.exe',
    path.join(os.homedir(), 'AppData', 'Local', 'Programs', 'Arduino IDE', 'resources', 'app', 'lib', 'backend', 'resources', 'arduino-cli.exe'),
    '/Applications/Arduino IDE.app/Contents/Resources/app/lib/backend/resources/arduino-cli',
  ].filter(Boolean);
  for (const t of tries) if (fs.existsSync(t)) return t;
  return 'arduino-cli';
}

function installedPlatformDir() {
  const base =
    process.platform === 'win32'
      ? path.join(os.homedir(), 'AppData', 'Local', 'Arduino15')
      : process.platform === 'darwin'
        ? path.join(os.homedir(), 'Library', 'Arduino15')
        : path.join(os.homedir(), '.arduino15');
  const dir = path.join(base, 'packages', 'moovma', 'hardware', 'esp32');
  const versions = fs.readdirSync(dir).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  return { dir: path.join(dir, versions.at(-1)), version: versions.at(-1) };
}

const cli = findCli();
const platform = installedPlatformDir();
const variant = process.env.ELYSSA_VARIANT;
const bootApp0 = path.join(platform.dir, 'tools', 'partitions', 'boot_app0.bin');
const only = process.argv.slice(2);

const sketches = fs.readdirSync(SRC).filter((d) => fs.existsSync(path.join(SRC, d, `${d}.ino`)) && (!only.length || only.includes(d)));
const LINK = path.join(SRC, '_link', 'elyssa_link.cpp');
for (const name of sketches) {
  // Live-code projects: refresh their hidden Elyssa Link copy from the template
  const linkCopy = path.join(SRC, name, 'elyssa_link.cpp');
  if (fs.existsSync(linkCopy)) fs.writeFileSync(linkCopy, fs.readFileSync(LINK, 'utf8').replace('__SKETCH__', name));
  const build = fs.mkdtempSync(path.join(os.tmpdir(), `elyssa-${name}-`));
  const args = ['compile', '--fqbn', FQBN, '--output-dir', build];
  if (variant) args.push('--build-property', `build.variant.path=${path.resolve(variant)}`);
  args.push(path.join(SRC, name));
  console.log(`\n▶ ${name}${variant ? ' (local variant)' : ''}`);
  execFileSync(cli, args, { stdio: 'inherit' });

  const dest = path.join(OUT, name);
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(dest, { recursive: true });
  const parts = [
    { file: 'bootloader.bin', from: path.join(build, `${name}.ino.bootloader.bin`), address: 0x0 },
    { file: 'partitions.bin', from: path.join(build, `${name}.ino.partitions.bin`), address: 0x8000 },
    { file: 'boot_app0.bin', from: bootApp0, address: 0xe000 },
    { file: 'app.bin', from: path.join(build, `${name}.ino.bin`), address: 0x10000 },
  ];
  for (const p of parts) fs.copyFileSync(p.from, path.join(dest, p.file));
  const manifest = {
    name,
    chip: 'ESP32-S3',
    board: 'Elyssa',
    package: `moovma:esp32 ${platform.version}${variant ? ' + local variant' : ''}`,
    built: new Date().toISOString(),
    parts: parts.map((p) => {
      const data = fs.readFileSync(path.join(dest, p.file));
      return { file: p.file, address: p.address, size: data.length, sha256: createHash('sha256').update(data).digest('hex') };
    }),
  };
  fs.writeFileSync(path.join(dest, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  fs.rmSync(build, { recursive: true, force: true });
  console.log(`✔ public/flash/${name}/ (${manifest.parts.map((p) => `${p.file} ${p.size} B`).join(', ')})`);
}
