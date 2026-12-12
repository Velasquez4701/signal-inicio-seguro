// Corre las cuatro suites aunque una falle y muestra el total de comprobaciones.
const { spawnSync } = require('child_process');
const path = require('path');

const suites = ['gestos', 'navegacion', 'presentacion', 'mejoras'];
let pasan = 0, fallan = 0, conError = 0;
for (const s of suites) {
  console.log('\n=== ' + s + '.test.js');
  const r = spawnSync(process.execPath, [path.join(__dirname, s + '.test.js')], { encoding: 'utf8' });
  process.stdout.write(r.stdout || '');
  process.stderr.write(r.stderr || '');
  pasan += ((r.stdout || '').match(/✓/g) || []).length;
  fallan += ((r.stdout || '').match(/✗/g) || []).length;
  if (r.status !== 0 && !/✗/.test(r.stdout || '')) conError++;
}
console.log('\nTotal: ' + pasan + ' de ' + (pasan + fallan) + ' comprobaciones pasan' +
  (conError ? ' (' + conError + ' suite(s) terminaron con error)' : ''));
process.exit(fallan || conError ? 1 : 0);
