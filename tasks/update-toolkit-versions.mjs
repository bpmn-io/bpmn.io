// Updates the toolkit versions in src/data/site.yml to the
// latest releases on npm and prints the updated packages.

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const SITE_DATA = new URL('../src/data/site.yml', import.meta.url);

const TOOLKITS = {
  bpmnjs: 'bpmn-js',
  dmnjs: 'dmn-js',
  formjs: '@bpmn-io/form-js'
};

let site = readFileSync(SITE_DATA, 'utf8');

const updates = [];

for (const [ key, pkg ] of Object.entries(TOOLKITS)) {
  const info = JSON.parse(execFileSync('npm', [ 'view', pkg, 'dist-tags.latest', 'time', '--json' ], { encoding: 'utf8' }));

  const latest = info['dist-tags.latest'];
  const version = `v${ latest }`;

  // UTC, e.g. 2026-10-01 08:25
  const published = info.time[latest].slice(0, 16).replace('T', ' ');

  const entry = new RegExp(`^(${ key }:\\n  version: )(.*)\\n(  published: ).*$`, 'm');

  const match = site.match(entry);

  if (!match) {
    throw new Error(`<${ key }> not found in ${ SITE_DATA.pathname }`);
  }

  if (match[2] === version) {
    continue;
  }

  site = site.replace(entry, `$1${ version }\n$3${ published }`);

  updates.push(`${ pkg }@${ version }`);
}

writeFileSync(SITE_DATA, site);

console.log(updates.join(', '));
