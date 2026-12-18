/* Teste rápido dos geradores, sem navegador ou dependências externas. */
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const sourcePath = path.join(__dirname, '..', 'app.js');
const source = fs.readFileSync(sourcePath, 'utf8').split('// Navegação e ações delegadas')[0];
global.localStorage = { getItem: () => null, setItem: () => {} };
const checks = `
const failures = [];
let generated = 0;
for (const skill of SKILL_MAP.values()) {
  for (const mode of ['identify','assemble','complete','error','memory']) {
    for (let i = 0; i < 10; i++) {
      try {
        const q = modeQuestion(skill, mode, 1);
        if (!q || !q.prompt) throw new Error('enunciado ausente');
        if (mode === 'identify' || mode === 'assemble' || mode === 'error') {
          if (!q.options || !q.options.includes(q.correct)) throw new Error('resposta correta ausente das opções');
        }
        if (mode === 'memory' && (!q.pairs || q.pairs.length !== 3)) throw new Error('jogo da memória incompleto');
        generated++;
      } catch (error) { failures.push(skill.id + ' / ' + mode + ': ' + error.message); }
    }
  }
}
console.log('Habilidades testadas: ' + SKILL_MAP.size);
console.log('Exercícios gerados: ' + generated);
console.log('Falhas: ' + failures.length);
if (failures.length) { console.error(failures.join('\\n')); process.exitCode = 1; }
`;
vm.runInThisContext(source + '\n' + checks, { filename: sourcePath });
