'use strict';

/* ApriMat — versão local inicial. Sem bibliotecas ou serviços externos. */
const STORAGE_KEY = 'aprimat.local.v1';
const HISTORY_LIMIT = 1200;
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (items) => items[Math.floor(Math.random() * items.length)];
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
const isPrime = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
const simplify = (n, d) => { if (d < 0) { n *= -1; d *= -1; } const g = gcd(n, d); return `${n / g}/${d / g}`; };
const fmt = (n, digits = 2) => Number(n.toFixed(digits)).toString().replace('.', ',');
const shuffle = (array) => { const a = [...array]; for (let i = a.length - 1; i > 0; i--) { const j = rand(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const deepClone = (value) => JSON.parse(JSON.stringify(value));
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const MODULES = [
  { id:'operacoes', number:'01', title:'Operações básicas', symbol:'±', description:'As quatro operações, cálculo mental e expressões.', skills:[
    ['soma','Adição','Somar números naturais e inteiros.','add'],['subtracao','Subtração','Subtrair com diferentes ordens.','sub'],['multiplicacao','Multiplicação','Treinar fatos e multiplicações maiores.','mul'],['divisao','Divisão','Divisões exatas e relação inversa.','div'],['expressoes','Expressões numéricas','Respeitar a ordem das operações.','expression'] ]},
  { id:'divisibilidade', number:'02', title:'Divisibilidade', symbol:'÷', description:'Múltiplos, divisores, números primos, MMC e MDC.', skills:[
    ['multiplos','Múltiplos e divisores','Reconhecer múltiplos e divisores.','multiple'],['primos','Números primos','Identificar números primos e compostos.','prime'],['mmc','Mínimo múltiplo comum','Calcular o MMC.','mmc'],['mdc','Máximo divisor comum','Calcular o MDC.','mdc'] ]},
  { id:'fracoes', number:'03', title:'Frações', symbol:'½', description:'Equivalência, simplificação e operações com frações.', skills:[
    ['frac_equiv','Frações equivalentes','Reconhecer frações de mesmo valor.','fractionEquivalent'],['frac_simpl','Simplificação','Reduzir frações à forma irredutível.','fractionSimplify'],['frac_comp','Comparação','Comparar frações.','fractionCompare'],['frac_soma','Adição','Somar frações com denominadores iguais e diferentes.','fractionAdd'],['frac_sub','Subtração','Subtrair frações.','fractionSub'],['frac_mult','Multiplicação','Multiplicar numeradores e denominadores.','fractionMul'],['frac_div','Divisão','Multiplicar pela fração inversa.','fractionDiv'],['frac_quant','Fração de uma quantidade','Calcular uma parte de um total.','fractionOf'] ]},
  { id:'decimais', number:'04', title:'Números decimais', symbol:',', description:'Casas decimais, operações e conversões.', skills:[
    ['dec_ordem','Casas decimais','Ler e comparar casas decimais.','decimalCompare'],['dec_soma','Adição e subtração','Operar números decimais.','decimalAdd'],['dec_mult','Multiplicação e divisão','Multiplicar e dividir decimais.','decimalMul'],['dec_conv','Frações e decimais','Converter frações em números decimais.','decimalConvert'] ]},
  { id:'inteiros', number:'05', title:'Números inteiros', symbol:'−', description:'Números positivos, negativos e regras de sinais.', skills:[
    ['int_ordem','Reta numérica','Comparar números inteiros.','integerCompare'],['int_soma','Adição e subtração','Operar números positivos e negativos.','signedAdd'],['int_mult','Multiplicação e divisão','Aplicar regras de sinais.','signedMul'] ]},
  { id:'potencias', number:'06', title:'Potenciação e radiciação', symbol:'x²', description:'Potências, propriedades e raízes.', skills:[
    ['potencia','Potenciação','Calcular potências e reconhecer expoentes.','power'],['prop_pot','Propriedades das potências','Aplicar propriedades de mesma base.','powerProps'],['raizes','Radiciação','Reconhecer e calcular raízes exatas.','root'] ]},
  { id:'proporcoes', number:'07', title:'Razões e proporções', symbol:'∝', description:'Razões, proporções e regra de três.', skills:[
    ['razao','Razão','Comparar duas quantidades.','ratio'],['proporcao','Proporção','Encontrar um termo desconhecido.','proportion'],['regra_tres','Regra de três','Resolver situações proporcionais.','ruleThree'] ]},
  { id:'porcentagem', number:'08', title:'Porcentagem', symbol:'%', description:'Percentuais, descontos, acréscimos e juros simples.', skills:[
    ['perc_calculo','Cálculo de porcentagem','Encontrar uma porcentagem de um valor.','percent'],['perc_desconto','Descontos e acréscimos','Calcular preço final.','discount'],['juros','Juros simples','Calcular juros em situações simples.','interest'] ]},
  { id:'algebra', number:'09', title:'Álgebra', symbol:'x', description:'Variáveis, expressões, termos e fatoração.', skills:[
    ['alg_valor','Valor numérico','Substituir valores em expressões.','algebraEval'],['alg_termos','Termos semelhantes','Reduzir termos semelhantes.','algebraLike'],['alg_distrib','Propriedade distributiva','Aplicar a distributiva.','distributive'] ]},
  { id:'equacoes', number:'10', title:'Equações', symbol:'=', description:'Equações de primeiro e segundo grau e sistemas.', skills:[
    ['eq_primeiro','Equação de 1º grau','Isolar a incógnita.','linearEquation'],['eq_segundo','Equação de 2º grau','Encontrar raízes de equações fatoráveis.','quadratic'],['eq_sistema','Sistemas de equações','Resolver sistemas simples.','system'] ]},
  { id:'funcoes', number:'11', title:'Relações e funções', symbol:'f(x)', description:'Plano cartesiano, função afim e interpretação.', skills:[
    ['func_valor','Valor de uma função','Calcular f(x).','functionValue'],['func_coef','Coeficientes da função afim','Reconhecer taxa de variação e termo constante.','functionCoeff'],['func_pontos','Pares ordenados','Relacionar valores de x e y.','coordinate'] ]},
  { id:'geometria', number:'12', title:'Geometria', symbol:'△', description:'Ângulos, figuras, áreas, perímetros e Pitágoras.', skills:[
    ['geo_angulos','Ângulos','Calcular ângulos complementares e suplementares.','angle'],['geo_triang','Triângulos','Usar a soma dos ângulos internos.','triangle'],['geo_area','Áreas','Calcular áreas de figuras planas.','area'],['geo_perim','Perímetros','Somar os lados de figuras.','perimeter'],['geo_pitag','Teorema de Pitágoras','Encontrar lados em triângulos retângulos.','pythagoras'] ]},
  { id:'medidas', number:'13', title:'Grandezas e medidas', symbol:'↔', description:'Unidades, conversões, áreas e volumes.', skills:[
    ['med_comp','Comprimento','Converter mm, cm, m e km.','length'],['med_massa','Massa','Converter g e kg.','mass'],['med_cap','Capacidade','Converter mL e L.','capacity'],['med_area','Área e volume','Relacionar unidades de área e volume.','volume'] ]},
  { id:'estatistica', number:'14', title:'Estatística e probabilidade', symbol:'▥', description:'Médias, tabelas, gráficos e chances.', skills:[
    ['est_media','Média aritmética','Calcular a média de um conjunto.','mean'],['est_mediana','Mediana e moda','Encontrar medidas de tendência central.','medianMode'],['est_prob','Probabilidade','Calcular chances em eventos simples.','probability'] ]},
  { id:'raciocinio', number:'15', title:'Raciocínio matemático', symbol:'◎', description:'Padrões, sequências e problemas cotidianos.', skills:[
    ['rac_seq','Sequências numéricas','Reconhecer padrões e regularidades.','sequence'],['rac_oper','Identificar a operação','Escolher a operação em um problema.','wordOperation'],['rac_etapas','Problemas em etapas','Resolver situações com mais de uma operação.','wordMulti'] ]}
];

const SKILL_MAP = new Map();
for (const module of MODULES) for (const s of module.skills) SKILL_MAP.set(s[0], {id:s[0], title:s[1], description:s[2], family:s[3], moduleId:module.id, moduleTitle:module.title});

const DEFAULT_STATE = { version:1, skillStats:{}, history:[], folders:[{id:'basicos',name:'Reforçar fundamentos',skillIds:['soma','subtracao','multiplicacao','divisao','frac_soma','frac_div']}], lastSkill:null, sessions:0, answers:0, correct:0, createdAt:new Date().toISOString() };
function loadState() {
  try { const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)); if (saved && saved.version === 1) return {...deepClone(DEFAULT_STATE), ...saved}; }
  catch (e) { console.warn('Não foi possível carregar os dados locais.', e); }
  return deepClone(DEFAULT_STATE);
}
let state = loadState();
function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { toast('Não foi possível salvar. Talvez o armazenamento do aparelho esteja cheio.'); } }
function statFor(skillId) { if (!state.skillStats[skillId]) state.skillStats[skillId] = {correct:0,wrong:0,streak:0,mastery:0,level:1,dueAt:0,intervalDays:0,lastSeen:0}; return state.skillStats[skillId]; }
function masteryLabel(s) { if (!s || (!s.correct && !s.wrong)) return 'Não iniciado'; if (s.mastery >= 85 && s.correct >= 8) return 'Dominado'; if (s.mastery >= 55) return 'Em consolidação'; if (s.wrong > s.correct || s.mastery < 30) return 'Precisa de reforço'; return 'Em aprendizagem'; }
function masteryPercent(s) { return Math.max(0, Math.min(100, Math.round(s?.mastery || 0))); }
function dueSkills(moduleId=null) { return [...SKILL_MAP.values()].filter(s => (!moduleId || s.moduleId===moduleId) && statFor(s.id).dueAt && statFor(s.id).dueAt <= Date.now()).sort((a,b)=>statFor(a.id).dueAt-statFor(b.id).dueAt); }

function baseQuestion(skill, level) {
  let a,b,c,d,n,den,g,x,y,z,ans,steps,rule,explanation,wrongWork,errorText,answer;
  const range = level===1 ? 12 : level===2 ? 60 : 250;
  const simpleRuleOptions = [
    'Aplicar a mesma operação aos dois lados da igualdade.',
    'Somar numeradores e denominadores diretamente.',
    'Multiplicar os números sem observar a unidade.',
    'Trocar o sinal de todos os termos automaticamente.'
  ];
  const make = (prompt, answerValue, explanationText, ruleText, stepList, wrong, err, display=null) => ({prompt, answer:String(answerValue), displayAnswer:display ?? String(answerValue), explanation:explanationText, rule:ruleText, steps:stepList || [explanationText], wrongWork:wrong || `Uma resolução incorreta poderia levar a ${String(answerValue + 1)}.`, errorText:err || 'O cálculo apresentado não respeitou a regra da operação.', numeric:typeof answerValue==='number'});
  switch(skill.family) {
    case 'add': case 'sub': case 'mul': case 'div': {
      if (skill.family==='add') { a=rand(12,range*10); b=rand(8,range*8); ans=a+b; return make(`${a} + ${b} = ?`,ans,`${a} + ${b} = ${ans}. Some unidades com unidades, dezenas com dezenas e assim por diante.`,`Na adição, juntamos quantidades de mesma ordem.`,[`${a} + ${b}`,`Somar as parcelas`,`Resultado: ${ans}`],`${a} + ${b} = ${ans+10}`,'Foi acrescentada uma dezena indevidamente.'); }
      if (skill.family==='sub') { a=rand(18,range*12); b=rand(5,a-1); ans=a-b; return make(`${a} − ${b} = ?`,ans,`${a} − ${b} = ${ans}. A subtração indica a diferença entre as quantidades.`,`Na subtração, retiramos uma quantidade de outra.`,[`${a} − ${b}`,`Calcular a diferença`,`Resultado: ${ans}`],`${a} − ${b} = ${ans+2}`,'A diferença foi calculada incorretamente.'); }
      if (skill.family==='mul') { a=rand(2,level===1?12:35); b=rand(2,level===1?12:45); ans=a*b; return make(`${a} × ${b} = ?`,ans,`${a} × ${b} = ${ans}. Multiplicar é somar grupos iguais.`,`A multiplicação representa adições de parcelas iguais.`,[`${a} × ${b}`,`Calcular ${a} grupos de ${b}`,`Resultado: ${ans}`],`${a} × ${b} = ${ans+a}`,'Foi somado um grupo a mais.'); }
      b=rand(2,level===1?12:30); ans=rand(2,level===1?12:40); a=b*ans; return make(`${a} ÷ ${b} = ?`,ans,`${a} ÷ ${b} = ${ans}, pois ${ans} × ${b} = ${a}.`,`A divisão pode ser verificada pela multiplicação inversa.`,[`${a} ÷ ${b}`,`Procurar um número que multiplicado por ${b} dê ${a}`,`Resultado: ${ans}`],`${a} ÷ ${b} = ${ans+1}`,'O quociente não reproduz o dividendo na multiplicação de verificação.');
    }
    case 'expression': { a=rand(2,12); b=rand(2,9); c=rand(2,8); ans=a+b*c; return make(`${a} + ${b} × ${c} = ?`,ans,`Primeiro fazemos a multiplicação: ${b} × ${c} = ${b*c}. Depois: ${a} + ${b*c} = ${ans}.`,`Em expressões sem parênteses, multiplicação e divisão vêm antes de adição e subtração.`,[`Resolver ${b} × ${c} = ${b*c}`,`Somar ${a} + ${b*c}`,`Resultado: ${ans}`],`(${a} + ${b}) × ${c} = ${(a+b)*c}`,'A adição foi feita antes da multiplicação.'); }
    case 'multiple': { a=pick([3,4,5,6,7,8,9,10,12]); b=rand(2,12); ans=a*b; return make(`Qual é o menor múltiplo de ${a} maior que ${ans-a}?`,ans,`Os múltiplos de ${a} são obtidos por ${a} × 1, ${a} × 2, ${a} × 3... O resultado é ${a} × ${b} = ${ans}.`,`Um múltiplo é o resultado da multiplicação de um número por um inteiro.`,[`Identificar o número: ${a}`,`Multiplicar por ${b}`,`Resultado: ${ans}`],`O número ${ans+1} é múltiplo de ${a}.`,'Um múltiplo precisa ser divisível pelo número sem deixar resto.'); }
    case 'prime': { n=rand(10,60); const prime=isPrime(n); ans=prime?'sim':'não'; return make(`O número ${n} é primo? Responda sim ou não.`,ans,prime?`${n} só possui dois divisores positivos: 1 e ${n}.`:`${n} possui divisores além de 1 e dele mesmo.`, 'Número primo tem exatamente dois divisores positivos: 1 e ele próprio.', ['Testar divisibilidade por números menores que ele',prime?'Encontrar apenas 1 e o próprio número':'Encontrar mais de dois divisores',`Resposta: ${ans}`],`O número ${n} é sempre primo.`,'A definição de número primo foi aplicada incorretamente.'); }
    case 'mmc': case 'mdc': { a=rand(3,14); b=rand(3,16); const val=skill.family==='mmc'?lcm(a,b):gcd(a,b); ans=val; const name=skill.family==='mmc'?'MMC':'MDC'; return make(`${name}(${a}, ${b}) = ?`,ans,skill.family==='mmc'?`O menor múltiplo comum positivo de ${a} e ${b} é ${ans}.`:`O maior divisor comum de ${a} e ${b} é ${ans}.`,skill.family==='mmc'?'O MMC é o menor múltiplo positivo comum aos números.':'O MDC é o maior número que divide todos sem deixar resto.',[`Listar múltiplos ou divisores de ${a}`,`Listar múltiplos ou divisores de ${b}`,`Identificar o ${name}: ${ans}`],`${name}(${a}, ${b}) = ${a*b}`,'Foi escolhido o produto sem verificar se ele é o menor múltiplo ou o maior divisor comum.'); }
    case 'fractionEquivalent': { a=rand(1,8); b=rand(a+1,12); c=rand(2,6); ans=a*c; const answerValue=ans; return make(`${a}/${b} = ?/${b*c}`,answerValue,`Multiplicamos numerador e denominador pelo mesmo número: ${a} × ${c} = ${ans} e ${b} × ${c} = ${b*c}.`,`Para obter uma fração equivalente, multiplicamos ou dividimos numerador e denominador pelo mesmo número não nulo.`,[`Identificar o fator: ${c}`,`Multiplicar o numerador: ${a} × ${c}`,`Resultado: ${ans}`],`${a}/${b} = ${a+c}/${b*c}`,'O numerador não foi multiplicado pelo mesmo fator usado no denominador.'); }
    case 'fractionSimplify': { b=rand(2,10); c=rand(2,8); a=b*c; d=rand(2,7); den=d*c; ans=simplify(a,den); return make(`Simplifique a fração ${a}/${den}.`,ans,`Dividindo numerador e denominador por ${c}, obtemos ${a/c}/${den/c} = ${ans}.`,`Simplificar é dividir numerador e denominador pelo mesmo divisor comum.`,[`Encontrar divisor comum: ${c}`,`Dividir ${a} e ${den} por ${c}`,`Resultado: ${ans}`],`${a}/${den} = ${simplify(a+c,den)}`,'Numerador e denominador não foram divididos pelo mesmo número.'); }
    case 'fractionCompare': { a=rand(1,8); b=rand(a+1,12); c=rand(1,8); d=rand(c+1,12); while(a*d===c*b){c=rand(1,8);d=rand(c+1,12);} ans=a*d>c*b?'>':'<'; return make(`Complete: ${a}/${b} ___ ${c}/${d}. Digite < ou >.`,ans,`Compare os produtos cruzados: ${a} × ${d} = ${a*d} e ${c} × ${b} = ${c*b}. Portanto, ${a}/${b} ${ans} ${c}/${d}.`,`Com denominadores positivos, podemos comparar frações pelos produtos cruzados.`,[`Calcular ${a} × ${d} = ${a*d}`,`Calcular ${c} × ${b} = ${c*b}`,`Comparar os produtos: ${ans}`],`${a}/${b} ${ans==='>'?'<':'>'} ${c}/${d}`,'A comparação dos produtos cruzados foi invertida.'); }
    case 'fractionAdd': case 'fractionSub': { b=rand(2,9); d=pick([b,rand(2,9)]); a=rand(1,b-1); c=rand(1,d-1); const sign=skill.family==='fractionAdd'?1:-1; const numerator=a*d+sign*c*b; const denominator=b*d; ans=simplify(numerator,denominator); const op=sign===1?'+':'−'; return make(`${a}/${b} ${op} ${c}/${d} = ?`,ans,`Use um denominador comum (${denominator}): ${a*d}/${denominator} ${op} ${c*b}/${denominator} = ${numerator}/${denominator}. Simplificando: ${ans}.`,`Para somar ou subtrair frações, primeiro usamos denominadores iguais; depois operamos os numeradores.`,[`Encontrar denominador comum: ${denominator}`,`Reescrever as frações: ${a*d}/${denominator} ${op} ${c*b}/${denominator}`,`Operar os numeradores`, `Simplificar: ${ans}`],`${a} ${op} ${c}/${b+d}`,'Os denominadores foram somados ou subtraídos diretamente.'); }
    case 'fractionMul': case 'fractionDiv': { a=rand(1,7); b=rand(2,9); c=rand(1,7); d=rand(2,9); if(skill.family==='fractionDiv'){ans=simplify(a*d,b*c);} else ans=simplify(a*c,b*d); const op=skill.family==='fractionDiv'?'÷':'×'; return make(`${a}/${b} ${op} ${c}/${d} = ?`,ans,skill.family==='fractionDiv'?`Conserve a primeira fração e multiplique pelo inverso da segunda: ${a}/${b} × ${d}/${c} = ${ans}.`:`Multiplique os numeradores entre si e os denominadores entre si: (${a} × ${c})/(${b} × ${d}) = ${ans}.`,skill.family==='fractionDiv'?'Na divisão de frações, multiplicamos a primeira pelo inverso da segunda.':'Na multiplicação de frações, multiplicamos numerador por numerador e denominador por denominador.',skill.family==='fractionDiv'?[`Conservar a primeira: ${a}/${b}`,`Inverter a segunda: ${d}/${c}`,`Multiplicar: ${ans}`]:[`Multiplicar numeradores: ${a} × ${c}`,`Multiplicar denominadores: ${b} × ${d}`,`Simplificar: ${ans}`],`${a*c}/${b+d}`,'Foi aplicada uma operação diferente da regra correta.'); }
    case 'fractionOf': { b=pick([2,3,4,5,6,8,10]); c=rand(2,12); a=b*c; d=rand(1,b-1); ans=(a/b)*d; return make(`Quanto é ${d}/${b} de ${a}?`,ans,`Divida ${a} pelo denominador ${b}: ${a/b}. Depois multiplique pelo numerador ${d}: ${a/b} × ${d} = ${ans}.`,`Para calcular uma fração de uma quantidade, dividimos pelo denominador e multiplicamos pelo numerador.`,[`Dividir ${a} por ${b}`,`Multiplicar o resultado por ${d}`,`Resultado: ${ans}`],`${a} × ${d} = ${a*d}`,'A quantidade inteira foi multiplicada pelo numerador sem dividir pelo denominador.'); }
    case 'decimalCompare': case 'decimalAdd': case 'decimalMul': { const factor=100; a=rand(12,980)/10; b=rand(10,600)/10; while(a===b)b=rand(10,600)/10; let op=''; if(skill.family==='decimalCompare'){ans=a>b?'>':'<'; op=''; return make(`Complete: ${fmt(a)} ___ ${fmt(b)}. Digite < ou >.`,ans,`Compare primeiro as partes inteiras e depois as casas decimais: ${fmt(a)} ${ans} ${fmt(b)}.`,`Alinhe as casas decimais para comparar números decimais.`,[`Comparar as partes inteiras`, `Comparar décimos e centésimos`, `Resultado: ${ans}`],`${fmt(a)} ${ans==='>'?'<':'>'} ${fmt(b)}`,'A ordem dos números foi invertida.'); }
      if(skill.family==='decimalAdd'){ans=Number((a+b).toFixed(2));op='+';} else {a=rand(12,80)/10;b=rand(12,50)/10;ans=Number((a*b).toFixed(2));op='×';}
      return make(`${fmt(a)} ${op} ${fmt(b)} = ?`,ans,skill.family==='decimalAdd'?`Alinhe as vírgulas e some: ${fmt(a)} + ${fmt(b)} = ${fmt(ans)}.`:`Multiplique como números inteiros e depois reposicione a vírgula conforme o total de casas decimais: ${fmt(ans)}.`,skill.family==='decimalAdd'?'Alinhe as vírgulas antes de somar ou subtrair.':'Na multiplicação, conte as casas decimais dos fatores para posicionar a vírgula.',[`${fmt(a)} ${op} ${fmt(b)}`,skill.family==='decimalAdd'?'Alinhar as vírgulas':'Multiplicar os algarismos',`Resultado: ${fmt(ans)}`],fmt(ans+0.1),'A posição da vírgula foi deslocada incorretamente.'); }
    case 'decimalConvert': { b=pick([2,4,5,8,10,20,25,50]); a=rand(1,b-1); ans=Number((a/b).toFixed(3)); return make(`Escreva ${a}/${b} em número decimal.`,ans,`${a} ÷ ${b} = ${fmt(ans,3)}.`,`Para converter uma fração em decimal, dividimos o numerador pelo denominador.`,[`Dividir ${a} por ${b}`,`Escrever o resultado com vírgula`,`Resultado: ${fmt(ans,3)}`],fmt(ans+0.1),'A divisão foi calculada incorretamente.'); }
    case 'integerCompare': { a=rand(-30,30); b=rand(-30,30); while(a===b)b=rand(-30,30); ans=a>b?'>':'<'; return make(`Complete: ${a} ___ ${b}. Digite < ou >.`,ans,`Na reta numérica, o número mais à direita é maior. Portanto, ${a} ${ans} ${b}.`,`Entre números inteiros, o que está mais à direita na reta numérica é maior.`,[`Localizar ${a} na reta`, `Localizar ${b} na reta`, `Comparar: ${ans}`],`${a} ${ans==='>'?'<':'>'} ${b}`,'A posição dos números na reta foi comparada ao contrário.'); }
    case 'signedAdd': case 'signedMul': { a=rand(2,18)*(Math.random()<.5?-1:1); b=rand(2,15)*(Math.random()<.5?-1:1); ans=skill.family==='signedAdd'?a+b:a*b; const op=skill.family==='signedAdd'?'+':'×'; return make(`${a} ${op} (${b}) = ?`,ans,skill.family==='signedAdd'?`Na adição de números com sinais diferentes, subtraímos os módulos e mantemos o sinal do número de maior módulo. Resultado: ${ans}.`:`Sinais iguais produzem resultado positivo; sinais diferentes, negativo. Resultado: ${ans}.`,skill.family==='signedAdd'?'Na adição, observe os sinais e compare os módulos.':'Na multiplicação, sinais iguais dão positivo e sinais diferentes dão negativo.',[`Observar os sinais`,skill.family==='signedAdd'?'Somar ou subtrair os módulos':'Multiplicar os módulos',`Aplicar o sinal correto: ${ans}`],-ans,'O sinal do resultado foi aplicado incorretamente.'); }
    case 'power': { a=rand(2,level===1?5:9); b=rand(2,level===1?3:4); ans=a**b; return make(`${a}^${b} = ?`,ans,`${a}^${b} significa multiplicar ${a} por ele mesmo ${b} vezes. Resultado: ${ans}.`,`A potência indica uma multiplicação de fatores iguais.`,[`Identificar a base: ${a}`,`Multiplicar ${a} por ele mesmo ${b} vezes`,`Resultado: ${ans}`],a*b,'A base foi multiplicada pelo expoente em vez de repetir a multiplicação.'); }
    case 'powerProps': { a=rand(2,5); b=rand(2,4); c=rand(1,3); ans=a**(b+c); return make(`${a}^${b} × ${a}^${c} = ${a}^?`,b+c,`Quando as potências têm a mesma base e são multiplicadas, somamos os expoentes: ${b} + ${c} = ${b+c}.`,`Na multiplicação de potências de mesma base, conservamos a base e somamos os expoentes.`,[`Manter a base ${a}`,`Somar os expoentes: ${b} + ${c}`,`Resultado: ${b+c}`],b*c,'Os expoentes foram multiplicados, mas deveriam ser somados.'); }
    case 'root': { a=rand(2,12); ans=a; return make(`√${a*a} = ?`,ans,`A raiz quadrada de ${a*a} é ${a}, pois ${a} × ${a} = ${a*a}.`,`A raiz quadrada é o número que, elevado ao quadrado, produz o radicando.`,[`Procurar um número que multiplicado por ele mesmo resulte em ${a*a}`,`${a} × ${a} = ${a*a}`,`Resultado: ${a}`],a+1,'O número escolhido não elevado ao quadrado produz o radicando.'); }
    case 'ratio': { a=rand(2,9); b=rand(2,9); c=rand(2,5); ans=`${a*c}:${b*c}`; return make(`Uma razão é ${a}:${b}. Escreva uma razão equivalente multiplicando os dois termos por ${c}.`,ans,`${a} × ${c} : ${b} × ${c} = ${a*c}:${b*c}.`,`Uma razão equivalente é obtida multiplicando ou dividindo os dois termos pelo mesmo número não nulo.`,[`Multiplicar o primeiro termo: ${a*c}`,`Multiplicar o segundo termo: ${b*c}`,`Resultado: ${ans}`],`${a*c}:${b}`,'Os dois termos não foram multiplicados pelo mesmo fator.'); }
    case 'proportion': case 'ruleThree': { a=rand(2,9); b=rand(2,12); c=rand(2,9); ans=(b*c)/a; const val=Number.isInteger(ans)?ans:Number(ans.toFixed(2)); return make(`${a} está para ${b} assim como ${c} está para x. Quanto vale x?`,val,`Em ${a}/${b} = ${c}/x, multiplicamos cruzado: ${a}x = ${b} × ${c}. Portanto, x = ${fmt(b*c)}/${a} = ${fmt(val)}.`,`Em uma proporção, o produto dos extremos é igual ao produto dos meios.`,[`Montar a proporção: ${a}/${b} = ${c}/x`,`Multiplicar cruzado: ${a}x = ${b*c}`,`Isolar x: ${fmt(val)}`],Number((val+1).toFixed(2)),'O produto cruzado ou o isolamento de x foi feito incorretamente.'); }
    case 'percent': case 'discount': case 'interest': { const percent=pick([5,10,12,15,20,25,30,40,50]); const value=pick([80,100,120,150,200,240,300,400,500]); const base=value*percent/100; if(skill.family==='percent'){ans=base;return make(`Quanto é ${percent}% de R$ ${value}?`,ans,`${percent}% = ${percent}/100. Então ${value} × ${percent}/100 = R$ ${fmt(ans)}.`,`Porcentagem significa uma razão com denominador 100.`,[`Transformar ${percent}% em ${percent}/100`,`Multiplicar ${value} × ${percent}/100`,`Resultado: R$ ${fmt(ans)}`],value*percent,'O percentual foi multiplicado sem dividir por 100.');} if(skill.family==='discount'){ans=value-base;return make(`Um produto custa R$ ${value} e recebe desconto de ${percent}%. Qual é o preço final?`,ans,`O desconto é ${percent}% de ${value} = ${fmt(base)}. Preço final: ${value} − ${fmt(base)} = R$ ${fmt(ans)}.`,`Para obter o preço com desconto, subtraia o valor do desconto do preço original.`,[`Calcular o desconto: ${percent}% de ${value}`,`Subtrair do preço original`,`Resultado: R$ ${fmt(ans)}`],value+base,'O desconto foi somado ao preço original.');} const months=rand(2,12); ans=base*months; return make(`R$ ${value} aplicados a juros simples de ${percent}% ao mês por ${months} meses. Qual é o valor dos juros?`,ans,`J = C × i × t = ${value} × ${percent}/100 × ${months} = R$ ${fmt(ans)}.`,`Nos juros simples, os juros são calculados sempre sobre o capital inicial.`,[`Identificar capital, taxa e tempo`,`Usar J = C × i × t`,`Resultado: R$ ${fmt(ans)}`],base,'A taxa ou o tempo não foi aplicado corretamente.'); }
    case 'algebraEval': { a=rand(2,7); b=rand(1,12); x=rand(2,9); ans=a*x+b; return make(`Calcule  ${a}x + ${b}, sabendo que x = ${x}.`,ans,`Substitua x por ${x}: ${a} × ${x} + ${b} = ${ans}.`,`Para encontrar o valor numérico, substituímos a variável pelo valor informado e respeitamos a ordem das operações.`,[`Substituir x por ${x}`,`Calcular ${a} × ${x} = ${a*x}`,`Somar ${b}: ${ans}`],a*(x+b),'A soma foi feita antes da multiplicação.'); }
    case 'algebraLike': { a=rand(2,8); b=rand(2,8); ans=`${a+b}x`; return make(`Reduza os termos semelhantes: ${a}x + ${b}x.`,ans,`Somamos os coeficientes: ${a} + ${b} = ${a+b}. Mantemos a variável x.`,`Somamos ou subtraímos os coeficientes e conservamos a parte literal.`,[`Identificar os coeficientes: ${a} e ${b}`,`Somar: ${a} + ${b} = ${a+b}`,`Resultado: ${ans}`],`${a+b}x²`,'A variável foi elevada ao quadrado sem necessidade.'); }
    case 'distributive': { a=rand(2,8); b=rand(1,9); c=rand(1,9); ans=`${a}x + ${a*b}`; return make(`Aplique a distributiva: ${a}(x + ${b}).`,ans,`Multiplique ${a} por cada termo: ${a} × x + ${a} × ${b} = ${ans}.`,`Na propriedade distributiva, multiplicamos o fator externo por cada termo dentro dos parênteses.`,[`Multiplicar ${a} por x: ${a}x`,`Multiplicar ${a} por ${b}: ${a*b}`,`Resultado: ${ans}`],`${a}x + ${b}`,'O fator externo não foi distribuído para todos os termos.'); }
    case 'linearEquation': { a=rand(2,9); x=rand(-5,12); b=rand(1,15); c=a*x+b; ans=x; return make(`Resolva: ${a}x + ${b} = ${c}. Qual é o valor de x?`,ans,`Subtraia ${b} dos dois lados: ${a}x = ${c-b}. Divida por ${a}: x = ${x}.`,`Em uma equação, fazemos a mesma operação nos dois lados para manter a igualdade.`,[`Subtrair ${b} dos dois lados`,`Dividir os dois lados por ${a}`,`Resultado: x = ${x}`],x+2,'A operação inversa foi aplicada incorretamente.'); }
    case 'quadratic': { a=rand(1,6); b=rand(a+2,10); ans=`${-a} e ${-b}`; const sum=a+b, prod=a*b; return make(`Quais são as raízes de x² + ${sum}x + ${prod} = 0?`,ans,`A expressão pode ser fatorada como (x + ${a})(x + ${b}) = 0. Assim, x = ${-a} ou x = ${-b}.`,`Em uma equação fatorada, o produto é zero quando pelo menos um dos fatores é zero.`,[`Fatorar: (x + ${a})(x + ${b}) = 0`,`Igualar cada fator a zero`,`Raízes: ${-a} e ${-b}`],`${a} e ${b}`,'Os sinais das raízes foram invertidos incorretamente.'); }
    case 'system': { x=rand(1,8); y=rand(1,8); const s=x+y, d=x-y; ans=`x=${x}; y=${y}`; return make(`Resolva o sistema: x + y = ${s} e x − y = ${d}. Informe x e y.`,ans,`Somando as equações: 2x = ${2*x}, então x = ${x}. Substituindo, y = ${y}.`,`Em sistemas, combinamos as equações para encontrar valores que satisfaçam ambas.`,[`Somar as equações para eliminar y`,`Encontrar x = ${x}`,`Substituir e encontrar y = ${y}`],`x=${y}; y=${x}`,'Os valores não satisfazem simultaneamente as duas equações.'); }
    case 'functionValue': case 'functionCoeff': case 'coordinate': { a=rand(2,6); b=rand(-5,8); x=rand(1,8); ans=a*x+b; if(skill.family==='functionCoeff'){ return make(`Na função f(x) = ${a}x ${b<0?'−':'+'} ${Math.abs(b)}, qual é o coeficiente angular?`,a,`Na função afim f(x) = ax + b, o coeficiente angular é o número que multiplica x: ${a}.`,`Na função afim, o coeficiente angular é o coeficiente de x.`,[`Identificar o termo que multiplica x`,`Separar o termo independente`,`Resposta: ${a}`],b,'O termo independente foi confundido com o coeficiente angular.'); } return make(`Se f(x) = ${a}x ${b<0?'−':'+'} ${Math.abs(b)}, quanto vale f(${x})?`,ans,`Substitua x por ${x}: ${a} × ${x} ${b<0?'−':'+'} ${Math.abs(b)} = ${ans}.`,`Para calcular f(x), substituímos x pelo valor solicitado.`,[`Substituir x por ${x}`,`Calcular ${a} × ${x}`,`Somar o termo independente: ${ans}`],a*(x+b),'A substituição ou a ordem das operações foi feita incorretamente.'); }
    case 'angle': { a=rand(25,75); const supplementary=Math.random()<.5; ans=supplementary?180-a:90-a; const sum=supplementary?180:90; return make(`Um ângulo mede ${a}°. Qual é seu complemento?`,90-a,`Ângulos complementares somam 90°. Então 90° − ${a}° = ${90-a}°.`,`Ângulos complementares somam 90 graus.`,[`Lembrar que complementares somam 90°`,`Subtrair ${a}° de 90°`,`Resultado: ${90-a}°`],90+a,'Foi usada a soma de 180° em vez de 90°.'); }
    case 'triangle': { a=rand(35,85); b=rand(35,85); ans=180-a-b; return make(`Um triângulo tem ângulos de ${a}° e ${b}°. Quanto mede o terceiro ângulo?`,ans,`A soma dos ângulos internos é 180°. Logo, 180° − ${a}° − ${b}° = ${ans}°.`,`A soma dos ângulos internos de qualquer triângulo é 180 graus.`,[`Começar por 180°`,`Subtrair ${a}° e ${b}°`,`Resultado: ${ans}°`],a+b,'A soma dos dois ângulos conhecidos foi usada como resposta.'); }
    case 'area': { const shape=pick(['retângulo','triângulo']); a=rand(3,16); b=rand(3,14); ans=shape==='retângulo'?a*b:a*b/2; return make(`Qual é a área de um ${shape} com base ${a} cm e ${shape==='retângulo'?'altura':'altura'} ${b} cm?`,ans,shape==='retângulo'?`Área = base × altura = ${a} × ${b} = ${ans} cm².`:`Área = (base × altura) ÷ 2 = (${a} × ${b}) ÷ 2 = ${ans} cm².`,shape==='retângulo'?'A área do retângulo é base multiplicada pela altura.':'A área do triângulo é base multiplicada pela altura e dividida por dois.',shape==='retângulo'?[`Multiplicar base e altura`,`Calcular ${a} × ${b}`,`Resultado: ${ans} cm²`]:[`Multiplicar ${a} × ${b}`,`Dividir o produto por 2`,`Resultado: ${ans} cm²`],shape==='retângulo'?a+b:(a*b),'Foi usado o perímetro ou faltou dividir por dois.'); }
    case 'perimeter': { a=rand(3,16); b=rand(3,16); ans=2*(a+b); return make(`Um retângulo mede ${a} cm de comprimento e ${b} cm de largura. Qual é o perímetro?`,ans,`Perímetro = 2 × (${a} + ${b}) = ${ans} cm.`,`Perímetro é a soma das medidas de todos os lados.`,[`Somar comprimento e largura`,`Multiplicar a soma por 2`,`Resultado: ${ans} cm`],a*b,'Foi calculada a área em vez do perímetro.'); }
    case 'pythagoras': { const triples=[[3,4,5],[5,12,13],[6,8,10],[8,15,17],[7,24,25]]; [a,b,c]=pick(triples); const ask=Math.random()<.5; ans=ask?c:b; return make(ask?`Um triângulo retângulo tem catetos ${a} e ${b}. Qual é a hipotenusa?`:`A hipotenusa mede ${c} e um cateto mede ${a}. Quanto mede o outro cateto?`,ans,ask?`Pelo teorema de Pitágoras: c² = ${a}² + ${b}² = ${a*a+b*b} = ${c*c}. Portanto, c = ${c}.`:`b² = ${c}² − ${a}² = ${c*c-a*a} = ${b*b}. Portanto, b = ${b}.`,`Em um triângulo retângulo, o quadrado da hipotenusa é a soma dos quadrados dos catetos.`,[`Identificar hipotenusa e catetos`,`Aplicar a² + b² = c²`,`Extrair a raiz quadrada`,`Resultado: ${ans}`],ans+1,'A relação de Pitágoras foi aplicada incorretamente.'); }
    case 'length': case 'mass': case 'capacity': case 'volume': { if(skill.family==='length'){const km=rand(2,9);ans=km*1000;return make(`Converta ${km} km em metros.`,ans,`1 km = 1.000 m. Então ${km} × 1.000 = ${ans} m.`,`Para converter quilômetros em metros, multiplicamos por 1.000.`,[`Identificar o fator: 1.000`,`Multiplicar ${km} × 1.000`,`Resultado: ${ans} m`],km*100,'Foi usado o fator 100 em vez de 1.000.');} if(skill.family==='mass'){a=rand(2,9);ans=a*1000;return make(`Converta ${a} kg em gramas.`,ans,`1 kg = 1.000 g. Portanto, ${a} × 1.000 = ${ans} g.`,`Para converter quilogramas em gramas, multiplicamos por 1.000.`,[`Usar 1 kg = 1.000 g`,`Multiplicar ${a} × 1.000`,`Resultado: ${ans} g`],a*100,'Foi usado o fator de conversão incorreto.');} if(skill.family==='capacity'){a=rand(2,9);ans=a*1000;return make(`Converta ${a} L em mililitros.`,ans,`1 L = 1.000 mL. Portanto, ${a} × 1.000 = ${ans} mL.`,`Para converter litros em mililitros, multiplicamos por 1.000.`,[`Usar 1 L = 1.000 mL`,`Multiplicar ${a} × 1.000`,`Resultado: ${ans} mL`],a*100,'Foi usado o fator de conversão incorreto.');} a=rand(2,8);ans=a*1000;return make(`Quantos cm³ existem em ${a} dm³?`,ans,`1 dm³ = 1.000 cm³. Portanto, ${a} dm³ = ${ans} cm³.`,`Ao converter unidades cúbicas entre dm³ e cm³, usamos o fator 1.000.`,[`Reconhecer 1 dm³ = 1.000 cm³`,`Multiplicar ${a} × 1.000`,`Resultado: ${ans} cm³`],a*100,'O fator de conversão de volume foi aplicado incorretamente.'); }
    case 'mean': { const arr=Array.from({length:4},()=>rand(2,20)); ans=arr.reduce((s,v)=>s+v,0)/arr.length; return make(`Calcule a média: ${arr.join(', ')}.`,Number(ans.toFixed(2)),`Some os valores (${arr.reduce((s,v)=>s+v,0)}) e divida pela quantidade (4): ${fmt(ans)}.`,`A média aritmética é a soma dos valores dividida pela quantidade de valores.`,[`Somar todos os valores`,`Dividir a soma por 4`,`Resultado: ${fmt(ans)}`],arr.reduce((s,v)=>s+v,0),'A soma foi apresentada sem dividir pela quantidade de valores.'); }
    case 'medianMode': { if(Math.random()<.5){a=rand(2,9);const arr=shuffle([a,a,a,rand(1,12),rand(1,12)]).sort((x,y)=>x-y);ans=a;return make(`Encontre a moda: ${arr.join(', ')}.`,ans,`A moda é o valor que mais se repete. O número ${ans} aparece três vezes.`,`A moda é o valor com maior frequência em um conjunto de dados.`,[`Contar quantas vezes cada valor aparece`,`Identificar o valor mais frequente`,`Resultado: ${ans}`],arr[0],'Foi escolhido um valor que não tem a maior frequência.');} const arr=Array.from({length:5},()=>rand(1,12)).sort((x,y)=>x-y); ans=arr[2]; return make(`Encontre a mediana: ${arr.join(', ')}.`,ans,`Os valores já estão em ordem. Como há cinco valores, a mediana é o terceiro: ${ans}.`,`A mediana é o valor central após ordenar os dados.`,[`Organizar os valores em ordem`,`Localizar o valor central`,`Resultado: ${ans}`],arr[0]+arr[4],'Foi escolhido um extremo, não o valor central.'); }
    case 'probability': { a=rand(2,5); b=rand(1,5); const total=a+b; ans=simplify(a,total); return make(`Em uma caixa há ${a} bolas azuis e ${b} vermelhas. Qual é a probabilidade de retirar uma azul? (fração)`,ans,`Há ${a+b} bolas no total e ${a} são azuis. Probabilidade = casos favoráveis / casos possíveis = ${a}/${total} = ${ans}.`,`Probabilidade é a razão entre casos favoráveis e o total de resultados possíveis, em condições equiprováveis.`,[`Contar casos favoráveis: ${a}`,`Contar todos os casos: ${total}`,`Formar e simplificar a fração: ${ans}`],simplify(b,total),'Foi usado o número de bolas vermelhas em vez das azuis.'); }
    case 'sequence': { a=rand(2,12); b=rand(2,8); const arr=[a,a+b,a+2*b,a+3*b]; ans=a+4*b; return make(`Qual é o próximo número da sequência?\n${arr.join(' • ')} • ?`,ans,`A sequência aumenta de ${b} em ${b}. Então ${arr[3]} + ${b} = ${ans}.`,`Em uma sequência aritmética, a diferença entre termos consecutivos é constante.`,[`Calcular a diferença entre termos: ${b}`,`Somar ${b} ao último termo`, `Resultado: ${ans}`],arr[3]+b*2,'Foi somada uma diferença duas vezes.'); }
    case 'wordOperation': { a=rand(3,9); b=rand(4,12); const mult=Math.random()<.5; if(mult){ans=a*b;return make(`${a} caixas têm ${b} cadernos cada. Quantos cadernos há ao todo?`,ans,`São ${a} grupos com ${b} cadernos: ${a} × ${b} = ${ans}.`,`Grupos iguais indicam multiplicação.`,[`Identificar grupos iguais`,`Multiplicar ${a} × ${b}`,`Resultado: ${ans}`],a+b,'Foi feita uma adição simples sem considerar todos os grupos.');} ans=a*b;return make(`Uma quantidade de ${ans} itens será dividida igualmente entre ${a} pessoas. Quantos itens cada pessoa receberá?`,b,`${ans} ÷ ${a} = ${b}. A divisão distribui uma quantidade em partes iguais.`,`Distribuição em partes iguais indica divisão.`,[`Identificar o total e o número de partes`,`Dividir ${ans} por ${a}`,`Resultado: ${b}`],ans-a,'O total não foi dividido pelo número de pessoas.'); }
    case 'wordMulti': { a=rand(3,8); b=rand(5,12); c=rand(2,5); ans=a*b-c; return make(`Uma pessoa compra ${a} pacotes com ${b} itens cada e usa ${c} itens. Quantos itens restam?`,ans,`Primeiro multiplique: ${a} × ${b} = ${a*b}. Depois subtraia os usados: ${a*b} − ${c} = ${ans}.`,`Problemas em etapas exigem identificar a ordem das operações conforme a situação.`,[`Calcular o total: ${a} × ${b} = ${a*b}`,`Subtrair os itens usados: ${a*b} − ${c}`,`Resultado: ${ans}`],a*(b-c),'A subtração foi feita antes de encontrar a quantidade total.'); }
    default: return make('Quanto é 7 × 8?',56,'7 × 8 = 56.','Multiplicar é somar parcelas iguais.',['7 × 8','Calcular o produto','Resultado: 56'],48,'O produto foi calculado incorretamente.');
  }
}

const RULE_BANK = [
  'Somar ou subtrair numeradores diretamente, mantendo qualquer denominador.',
  'Fazer a mesma operação nos dois lados da igualdade.',
  'Multiplicar numeradores entre si e denominadores entre si.',
  'Dividir os dois termos pelo mesmo divisor comum.',
  'Respeitar a ordem das operações.',
  'Comparar os números na reta numérica.',
  'Converter todas as medidas sem observar a unidade.',
  'Somar os expoentes quando as bases são iguais e as potências são multiplicadas.',
  'Dividir pelo denominador e multiplicar pelo numerador.',
  'Somar todos os dados e dividir pela quantidade de valores.'
];
function modeQuestion(skill, mode, level) {
  if (mode==='memory') {
    const pairs=[]; const seen=new Set();
    for(let i=0;i<3;i++){ let q; for(let j=0;j<8;j++){q=baseQuestion(skill,level);if(!seen.has(q.prompt))break;} seen.add(q.prompt); pairs.push({left:q.prompt.replace(/\n/g,' '),right:q.displayAnswer}); }
    return {type:'memory',prompt:'Associe cada exercício à sua resposta.',pairs};
  }
  const q=baseQuestion(skill,level);
  if(mode==='identify') {
    const wrong=shuffle(RULE_BANK.filter(x=>x!==q.rule)).slice(0,3); return {...q,type:'choice',prompt:q.prompt,instruction:'Qual regra se aplica?',options:shuffle([q.rule,...wrong]),correct:q.rule};
  }
  if(mode==='assemble') {
    const correct=q.steps; let variants=[correct, [...correct].reverse(), [correct[1]||correct[0],correct[0],...correct.slice(2)], [...correct.slice(0,1),...correct.slice(2),correct[1]||'Conferir']];
    variants=variants.map(v=>v.filter(Boolean).join(' → ')); variants=[...new Set(variants)]; while(variants.length<4) variants.push(shuffle(correct).join(' → '));
    return {...q,type:'choice',prompt:q.prompt,instruction:'Escolha a ordem correta.',options:shuffle(variants.slice(0,4)),correct:correct.join(' → ')};
  }
  if(mode==='error') {
    const wrongs=[q.errorText,'A resposta foi copiada sem conferir a operação.','A unidade de medida foi ignorada.'];
    return {...q,type:'choice',prompt:q.prompt,instruction:'O que está errado?',work:q.wrongWork,options:shuffle([q.errorText,...wrongs.filter(x=>x!==q.errorText)]),correct:q.errorText};
  }
  return {...q,type:'input',prompt:q.prompt,instruction:mode==='review'?'Revisão rápida':'Resolva a questão.'};
}

function getRecentKey(skillId, mode) { return `${skillId}|${mode}`; }
function createExercise(skill, mode) {
  const stat=statFor(skill.id); const level=Math.max(1,Math.min(4,stat.level||1));
  if(mode==='review') {
    const candidates=MODULES.find(m=>m.id===skill.moduleId).skills.map(s=>SKILL_MAP.get(s[0]));
    const due=candidates.filter(s=>statFor(s.id).dueAt && statFor(s.id).dueAt<=Date.now());
    const pool=(due.length?due:[...candidates].sort((a,b)=>statFor(a.id).mastery-statFor(b.id).mastery).slice(0,3));
    skill=pick(pool.length?pool:[skill]);
  }
  const actualMode=mode==='review'?pick(['complete','identify','error']):mode;
  const key=getRecentKey(skill.id,actualMode); const recent=state.history.filter(h=>h.key===key).slice(-25).map(h=>h.fingerprint);
  let q; let fingerprint='';
  for(let i=0;i<14;i++){ q=modeQuestion(skill,actualMode,level); fingerprint=q.type==='memory'?q.pairs.map(p=>`${p.left}=${p.right}`).join('|'):`${q.prompt}|${q.correct||q.displayAnswer||q.answer||''}`; if(!recent.includes(fingerprint))break; }
  state.history.push({key,fingerprint,at:Date.now(),skillId:skill.id}); if(state.history.length>HISTORY_LIMIT)state.history=state.history.slice(-HISTORY_LIMIT);
  state.lastSkill=skill.id; saveState();
  return { ...q, skillId:skill.id, skillTitle:skill.title, moduleTitle:skill.moduleTitle, mode:actualMode, fingerprint };
}

let screen='home'; let editingFolderId=null; let activeModule=null; let activeSkill=null; let activeMode=null; let currentQuestion=null; let selectedChoice=null; let submitted=false; let memoryState=null; let searchTerm='';
function toast(message) { const region=$('#toastRegion'); const node=document.createElement('div'); node.className='toast'; node.textContent=message; region.appendChild(node); setTimeout(()=>node.remove(),2800); }
function setNav(active) { $$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.nav===active)); }
function render() {
  const view=$('#view');
  if(screen==='home') {setNav('home');view.innerHTML=renderHome();}
  else if(screen==='library') {setNav('library');view.innerHTML=renderLibrary();}
  else if(screen==='module') {setNav('library');view.innerHTML=renderModule(activeModule);}
  else if(screen==='modes') {setNav('library');view.innerHTML=renderModes(activeSkill);}
  else if(screen==='exercise') {setNav('library');view.innerHTML=renderExercise();}
  else if(screen==='folders') {setNav('folders');view.innerHTML=renderFolders();}
  else if(screen==='folderEdit') {setNav('folders');view.innerHTML=renderFolderEditor();}
  else if(screen==='progress') {setNav('progress');view.innerHTML=renderProgress();}
  else if(screen==='settings') {setNav('');view.innerHTML=renderSettings();}
  $('#main').focus({preventScroll:true});
}
function renderHome() {
  const practiced = Object.values(state.skillStats).filter(s => s.correct + s.wrong > 0).length;
  const mastered = [...SKILL_MAP.keys()].filter(id => masteryLabel(statFor(id)) === 'Dominado').length;
  const due = dueSkills();
  const last = state.lastSkill ? SKILL_MAP.get(state.lastSkill) : null;
  const suggested = due[0] || (last ? last : null);
  return `<section class="home-intro">
      <p class="eyebrow">APRENDER NO SEU RITMO</p>
      <h1>Vamos praticar?</h1>
      <p class="subtitle">Um exercício de cada vez.</p>
    </section>
    <section class="home-main-card">
      <div class="home-main-copy">
        <span class="home-kicker">${last ? 'SEU ÚLTIMO ASSUNTO' : 'PARA COMEÇAR'}</span>
        <h2>${last ? escapeHtml(last.title) : 'Escolha por onde começar'}</h2>
        <p>${last ? escapeHtml(last.moduleTitle) : 'Encontre um tema e pratique no seu ritmo.'}</p>
      </div>
      <button class="primary-button" data-action="${last ? 'continue' : 'library'}">${last ? 'Continuar' : 'Ver conteúdos'} <span aria-hidden="true">→</span></button>
    </section>
    ${suggested && due.length ? `<section class="home-review-card"><div><span class="home-kicker">REVISÃO SUGERIDA</span><strong>${escapeHtml(suggested.title)}</strong><small>${escapeHtml(suggested.moduleTitle)}</small></div><button class="secondary-button button-small" data-action="start-skill" data-skill="${suggested.id}">Revisar</button></section>` : ''}
    <section class="home-stats" aria-label="Seu progresso">
      <div><strong>${state.answers}</strong><span>questões</span></div>
      <div><strong>${practiced}</strong><span>assuntos praticados</span></div>
      <div><strong>${mastered}</strong><span>dominados</span></div>
    </section>
    <section class="content-section">
      <div class="section-head"><h2>Comece por um assunto</h2><button class="text-link" data-action="library">Ver todos →</button></div>
      <div class="module-grid">${MODULES.slice(0, 6).map(renderModuleCard).join('')}</div>
    </section>`;
}
function renderModuleCard(m) {
  const ids = m.skills.map(s => s[0]);
  const done = ids.filter(id => masteryLabel(statFor(id)) === 'Dominado').length;
  const pct = ids.length ? Math.round(done / ids.length * 100) : 0;
  return `<button class="module-card" data-action="module" data-module="${m.id}">
    <span class="module-symbol" aria-hidden="true">${m.symbol}</span>
    <h3>${escapeHtml(m.title)}</h3>
    <div class="module-meta"><span>${m.skills.length} temas</span><span>${done}/${ids.length}</span></div>
    <div class="progress-track"><span style="width:${pct}%"></span></div>
  </button>`;
}
function renderLibrary() {
  const modules = MODULES.filter(m => `${m.title} ${m.description} ${m.skills.map(s => s[1]).join(' ')}`.toLowerCase().includes(searchTerm.toLowerCase()));
  return `<div class="view-heading compact-heading"><div><p class="eyebrow">BIBLIOTECA</p><h1>Conteúdos</h1></div></div>
    <input class="search-input" id="librarySearch" placeholder="Buscar assunto..." value="${escapeHtml(searchTerm)}" aria-label="Buscar conteúdos">
    <div class="content-section module-grid">${modules.length ? modules.map(renderModuleCard).join('') : '<div class="empty-state"><h3>Nenhum assunto encontrado</h3></div>'}</div>`;
}
function renderModule(moduleId) {
  const m = MODULES.find(x => x.id === moduleId);
  if (!m) return renderLibrary();
  return `<div class="view-heading compact-heading"><div><p class="eyebrow">MÓDULO ${m.number}</p><h1>${escapeHtml(m.title)}</h1><p class="subtitle">${m.skills.length} temas para praticar</p></div><button class="quiet-button button-small" data-action="library">← Conteúdos</button></div>
    <div class="topic-list">${m.skills.map(s => renderTopicCard(SKILL_MAP.get(s[0]))).join('')}</div>`;
}
function renderTopicCard(skill) {
  const s = statFor(skill.id);
  const status = masteryLabel(s);
  const badgeClass = status === 'Precisa de reforço' ? 'warning' : status === 'Não iniciado' ? 'neutral' : '';
  const label = status === 'Precisa de reforço' ? 'Reforçar' : status === 'Não iniciado' ? 'Novo' : status === 'Dominado' ? 'Dominado' : 'Em prática';
  return `<button class="topic-card" data-action="open-skill" data-skill="${skill.id}">
    <div class="topic-card-top"><h3>${escapeHtml(skill.title)}</h3><span class="badge ${badgeClass}">${label}</span></div>
    <div class="topic-meta"><div class="progress-track"><span style="width:${masteryPercent(s)}%"></span></div><span class="small-muted">${masteryPercent(s)}%</span></div>
  </button>`;
}
function renderModes(skill) {
  if (!skill) return renderLibrary();
  const s = statFor(skill.id);
  const modes = [
    ['identify', '?', 'Escolha a regra', 'Regra'],
    ['assemble', '→', 'Monte a sequência', 'Etapas'],
    ['complete', '＝', 'Resolva', 'Resposta'],
    ['error', '!', 'Encontre o erro', 'Atenção'],
    ['memory', '▦', 'Jogo da memória', 'Memória'],
    ['review', '↻', 'Revisar', 'Revisão']
  ];
  return `<div class="view-heading compact-heading"><div><p class="eyebrow">${escapeHtml(skill.moduleTitle)}</p><h1>${escapeHtml(skill.title)}</h1><p class="subtitle">Escolha um treino.</p></div><button class="quiet-button button-small" data-action="module" data-module="${skill.moduleId}">← Voltar</button></div>
    <div class="skill-progress-line"><span>${masteryLabel(s)}</span><div class="progress-track"><span style="width:${masteryPercent(s)}%"></span></div><strong>${masteryPercent(s)}%</strong></div>
    <div class="mode-grid">${modes.map(([id, icon, title, short]) => `<button class="mode-card" data-action="start-mode" data-mode="${id}"><span class="mode-symbol">${icon}</span><h3>${title}</h3><span class="mode-short">${short}</span></button>`).join('')}</div>`;
}
function renderExercise() {
  if (!currentQuestion) return '<div class="empty-state"><h3>Nenhum exercício aberto</h3><button class="primary-button" data-action="library">Ver conteúdos</button></div>';
  const q = currentQuestion;
  const modeTitles = {identify:'REGRA', assemble:'SEQUÊNCIA', complete:'RESOLVA', error:'ENCONTRE O ERRO', memory:'MEMÓRIA', review:'REVISÃO'};
  const instruction = q.instruction || (q.mode === 'memory' ? 'Encontre os pares.' : 'Resolva a questão.');
  const isMath = q.prompt.length < 46 && /[0-9]/.test(q.prompt) && /[=+×÷−<>/?]/.test(q.prompt);
  let body = '';
  if (q.type === 'choice') {
    body = `${q.work ? `<div class="work-box">${escapeHtml(q.work)}</div>` : ''}<div class="choice-list">${q.options.map((op, i) => `<button class="choice-button ${selectedChoice === op ? 'selected' : ''}" data-action="choose" data-choice="${escapeHtml(op)}" ${submitted ? 'disabled' : ''}><span class="choice-letter">${String.fromCharCode(65+i)}</span><span>${escapeHtml(op)}</span></button>`).join('')}</div>`;
  } else if (q.type === 'memory') {
    body = `<div class="memory-grid">${memoryState.cards.map((card, i) => `<button class="memory-card ${card.revealed ? 'revealed' : ''} ${card.matched ? 'matched' : ''}" data-action="memory-card" data-index="${i}" ${card.matched || submitted ? 'disabled' : ''}>${card.revealed || card.matched ? escapeHtml(card.text) : '?'}</button>`).join('')}</div><p class="memory-count">${memoryState.matched.size} de 3 pares</p>`;
  } else {
    body = `<input class="answer-input" id="answerInput" autocomplete="off" inputmode="decimal" placeholder="Sua resposta" aria-label="Sua resposta" ${submitted ? 'disabled' : ''}>`;
  }
  const feedback = submitted ? `<div class="feedback ${q.wasCorrect ? 'success' : 'error'}"><strong>${q.wasCorrect ? 'Correto!' : 'Vamos tentar novamente.'}</strong>${!q.wasCorrect ? `<p class="solution">Resposta: ${escapeHtml(q.correct ?? q.displayAnswer ?? q.answer)}</p>` : ''}<details class="explanation"><summary>Ver explicação</summary><p>${escapeHtml(q.explanation)}</p></details></div>` : '';
  return `<div class="exercise-wrap">
    <div class="exercise-top"><button class="quiet-button button-small" data-action="modes">← Voltar</button><span class="exercise-type">${modeTitles[q.mode] || 'EXERCÍCIO'}</span></div>
    <div class="exercise-card">
      <div class="exercise-instruction">${escapeHtml(instruction)}</div>
      <div class="exercise-prompt ${isMath ? 'math' : ''}">${escapeHtml(q.prompt).replace(/\n/g, '<br>')}</div>
      ${body}${feedback}
      <div class="exercise-actions">${submitted ? `<button class="quiet-button" data-action="finish">Concluir</button><button class="primary-button" data-action="another">Outro exercício →</button>` : q.type === 'memory' ? '' : `<button class="primary-button full-button" data-action="submit" ${q.type === 'choice' && !selectedChoice ? 'disabled' : ''}>Conferir</button>`}</div>
    </div>
  </div>`;
}
function renderFolders() {
  return `<div class="view-heading compact-heading"><div><p class="eyebrow">ORGANIZAÇÃO</p><h1>Pastas</h1></div><button class="primary-button button-small" data-action="new-folder">+ Nova pasta</button></div>
    ${state.folders.length ? `<div class="folder-list">${state.folders.map(f => `<div class="folder-card"><div class="module-top"><span class="module-symbol">▤</span><span class="badge">${f.skillIds.length} temas</span></div><h3>${escapeHtml(f.name)}</h3><p>${f.skillIds.map(id => SKILL_MAP.get(id)?.title).filter(Boolean).slice(0,3).map(escapeHtml).join(' · ') || 'Pasta vazia'}</p><div class="folder-actions"><button class="secondary-button button-small" data-action="open-folder" data-folder="${f.id}">Abrir</button><button class="quiet-button button-small" data-action="edit-folder" data-folder="${f.id}">Editar</button></div></div>`).join('')}</div>` : `<div class="empty-state"><h3>Crie sua primeira pasta</h3><button class="primary-button" data-action="new-folder">Nova pasta</button></div>`}`;
}
function renderProgress() {
  const practiced = [...SKILL_MAP.values()].filter(s => statFor(s.id).correct + statFor(s.id).wrong > 0);
  const due = dueSkills();
  const mastered = [...SKILL_MAP.values()].filter(s => masteryLabel(statFor(s.id)) === 'Dominado');
  const needs = [...SKILL_MAP.values()].filter(s => masteryLabel(statFor(s.id)) === 'Precisa de reforço').slice(0,6);
  return `<div class="view-heading compact-heading"><div><p class="eyebrow">SEU CAMINHO</p><h1>Progresso</h1></div><button class="quiet-button button-small" data-action="settings">Configurações</button></div>
    <div class="home-stats progress-stats"><div><strong>${state.answers}</strong><span>questões</span></div><div><strong>${practiced.length}</strong><span>assuntos praticados</span></div><div><strong>${mastered.length}</strong><span>dominados</span></div></div>
    <section class="panel progress-panel"><div class="section-head"><h2>Por módulo</h2><span class="badge">${SKILL_MAP.size} temas</span></div>${MODULES.map(m => { const count = m.skills.filter(s => statFor(s[0]).correct + statFor(s[0]).wrong > 0).length; return `<div class="progress-row"><span>${escapeHtml(m.title)}</span><div class="progress-track"><span style="width:${Math.round(count/m.skills.length*100)}%"></span></div><strong>${count}/${m.skills.length}</strong></div>`; }).join('')}</section>
    <section class="content-section panel"><div class="section-head"><h2>Precisa de reforço</h2><span class="badge warning">${needs.length}</span></div>${needs.length ? `<div class="topic-list">${needs.map(renderTopicCard).join('')}</div>` : '<p class="small-muted">Nenhuma dificuldade recorrente identificada.</p>'}</section>
    <section class="content-section panel"><div class="section-head"><h2>Revisões</h2><span class="badge ${due.length ? 'warning' : 'neutral'}">${due.length}</span></div>${due.length ? `<div class="topic-list">${due.slice(0,6).map(renderTopicCard).join('')}</div>` : '<p class="small-muted">Suas revisões aparecerão aqui.</p>'}</section>`;
}
function renderFolderEditor() { const folder=state.folders.find(f=>f.id===editingFolderId); if(!folder)return renderFolders(); return `<div class="view-heading"><div><p class="eyebrow">Organização pessoal</p><h1>Editar pasta</h1><p class="subtitle">Dê um nome à pasta e escolha as habilidades que deseja reunir.</p></div><button class="quiet-button button-small" data-action="folders">← Voltar</button></div><div class="panel"><label for="folderName"><strong>Nome da pasta</strong></label><input class="search-input" id="folderName" value="${escapeHtml(folder.name)}" maxlength="50" style="margin:8px 0 18px"><h3>Escolha os assuntos</h3>${MODULES.map(m=>`<div class="content-section"><h3>${escapeHtml(m.title)}</h3>${m.skills.map(s=>`<label class="setting-row" style="justify-content:flex-start;margin:7px 0;cursor:pointer"><input type="checkbox" class="folder-skill" value="${s[0]}" ${folder.skillIds.includes(s[0])?'checked':''} style="width:19px;height:19px;accent-color:var(--green)"><span>${escapeHtml(s[1])}<span class="small-muted" style="display:block">${escapeHtml(s[2])}</span></span></label>`).join('')}</div>`).join('')}<div class="exercise-actions"><button class="quiet-button" data-action="folders">Cancelar</button><button class="primary-button" data-action="save-folder">Salvar pasta</button></div></div>`; }
function renderSettings() {
  return `<div class="view-heading compact-heading"><div><p class="eyebrow">PREFERÊNCIAS</p><h1>Configurações</h1></div></div>
    <div class="settings-list">
      <div class="setting-row"><div><strong>Backup</strong><p>Salvar ou restaurar seus estudos.</p></div><button class="secondary-button button-small" data-action="backup">Exportar</button></div>
      <div class="setting-row"><div><strong>Reiniciar progresso</strong><p>Apagar o histórico deste aparelho.</p></div><button class="danger-button button-small" data-action="reset">Reiniciar</button></div>
      <div class="setting-row"><div><strong>Privacidade</strong><p>Seus dados ficam neste aparelho.</p></div><span class="badge">Local</span></div>
      <div class="setting-row"><div><strong>ApriMat</strong><p>Versão 0.2 · Português brasileiro</p></div><span class="badge">Gratuito</span></div>
    </div>`;
}
function startSkill(skillId) { const skill=SKILL_MAP.get(skillId); if(!skill)return; activeSkill=skill; activeModule=skill.moduleId; screen='modes'; render(); }
function startMode(mode) { if(!activeSkill)return; activeMode=mode; if(mode==='memory'){currentQuestion=createExercise(activeSkill,'memory');const cards=[];currentQuestion.pairs.forEach((p,i)=>{cards.push({pair:i,side:'left',text:p.left,revealed:false,matched:false});cards.push({pair:i,side:'right',text:p.right,revealed:false,matched:false});}); memoryState={cards:shuffle(cards),selected:null,matched:new Set()};} else {currentQuestion=createExercise(activeSkill,mode);memoryState=null;} selectedChoice=null;submitted=false;screen='exercise';render(); }
function recordResult(skillId, correct) { const s=statFor(skillId); state.answers++; if(correct){state.correct++;s.correct++;s.streak++;s.mastery=Math.min(100,Math.round(s.mastery+Math.max(5,13-(s.streak>4?4:s.streak))));s.level=Math.min(4,s.level+(s.streak>=3?1:0));if(s.streak>=3)s.streak=0;s.intervalDays=s.intervalDays===0?1:s.intervalDays===1?3:s.intervalDays===3?7:s.intervalDays===7?14:30;s.dueAt=Date.now()+s.intervalDays*86400000;}else{s.wrong++;s.streak=0;s.mastery=Math.max(0,Math.round(s.mastery-8));s.level=Math.max(1,s.level-1);s.intervalDays=0;s.dueAt=Date.now()+20*60*1000;}s.lastSeen=Date.now();saveState(); }
function normalizeAnswer(value) { return String(value).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/−/g,'-').replace(/×/g,'*').replace(/÷/g,'/').replace(/\s+/g,'').replace(/,/g,'.').replace(/°/g,''); }
function answersMatch(user, expected) { const u=normalizeAnswer(user); const e=normalizeAnswer(expected); if(u===e)return true; const nu=Number(u), ne=Number(e); return u!==''&&e!==''&&Number.isFinite(nu)&&Number.isFinite(ne)&&Math.abs(nu-ne)<0.00001; }
function submitAnswer() { if(!currentQuestion||submitted)return; let answer=''; if(currentQuestion.type==='choice')answer=selectedChoice||''; else answer=$('#answerInput')?.value||''; if(!answer.trim()){toast('Digite ou selecione uma resposta.');return;} const correct=answersMatch(answer,currentQuestion.correct||currentQuestion.answer); currentQuestion.wasCorrect=correct;submitted=true;recordResult(currentQuestion.skillId,correct);render(); }
function completeMemory() { if(memoryState.matched.size===3&&!submitted){submitted=true;currentQuestion.wasCorrect=true;recordResult(activeSkill.id,true);render();toast('Todos os pares encontrados!');} }
function newExercise() { if(activeSkill&&activeMode)startMode(activeMode); }
function openFolder(folderId) { const folder=state.folders.find(f=>f.id===folderId); if(!folder)return; const skills=folder.skillIds.map(id=>SKILL_MAP.get(id)).filter(Boolean); const view=$('#view'); view.innerHTML=`<div class="view-heading"><div><p class="eyebrow">Minha organização</p><h1>${escapeHtml(folder.name)}</h1><p class="subtitle">${skills.length} temas</p></div><button class="quiet-button button-small" data-action="folders">← Pastas</button></div><div class="topic-list">${skills.map(renderTopicCard).join('')||'<div class="empty-state"><p>Esta pasta ainda não possui habilidades.</p></div>'}</div>`;screen='folderDetail';}
function createFolder() { const name=prompt('Nome da nova pasta:'); if(!name||!name.trim())return; const folder={id:`folder-${Date.now()}`,name:name.trim().slice(0,50),skillIds:[]}; state.folders.push(folder);saveState();render();toast('Pasta criada. Edite para adicionar habilidades.'); }
function editFolder(folderId) { editingFolderId=folderId; screen='folderEdit'; render(); }
function saveFolderEdit() { const folder=state.folders.find(f=>f.id===editingFolderId); if(!folder)return; const name=$('#folderName')?.value.trim(); if(name)folder.name=name.slice(0,50); folder.skillIds=$$('.folder-skill:checked').map(el=>el.value); saveState(); screen='folders'; render(); toast('Pasta atualizada.'); }
function exportBackup() { const data={app:'ApriMat',version:1,exportedAt:new Date().toISOString(),state};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`aprimat-backup-${new Date().toISOString().slice(0,10)}.json`;a.click();URL.revokeObjectURL(url);toast('Backup exportado.'); }
function importBackup(file) { const reader=new FileReader(); reader.onload=()=>{try{const data=JSON.parse(reader.result);if(data.app!=='ApriMat'||data.version!==1||!data.state)throw new Error('Arquivo incompatível');state={...deepClone(DEFAULT_STATE),...data.state};saveState();render();toast('Backup restaurado com sucesso.');}catch(e){toast('Não foi possível restaurar esse arquivo.');}};reader.readAsText(file); }
function resetProgress() { if(!confirm('Tem certeza? O progresso e o histórico salvos neste aparelho serão apagados.'))return; const folders=state.folders; state=deepClone(DEFAULT_STATE);state.folders=folders;saveState();screen='home';render();toast('Progresso reiniciado.'); }

// Navegação e ações delegadas
$('#view').addEventListener('click', (event) => {
  const button=event.target.closest('[data-action]'); if(!button)return; const action=button.dataset.action;
  if(action==='library'){screen='library';searchTerm='';render();}
  else if(action==='module'){activeModule=button.dataset.module;screen='module';render();}
  else if(action==='open-skill'){startSkill(button.dataset.skill);}
  else if(action==='start-skill'){const id=button.dataset.skill;if(id)startSkill(id);else screen='library';render();}
  else if(action==='start-mode'){startMode(button.dataset.mode);}
  else if(action==='modes'){screen='modes';submitted=false;render();}
  else if(action==='choose'){if(submitted)return;selectedChoice=button.dataset.choice;$$('.choice-button').forEach(b=>b.classList.toggle('selected',b===button));const submit=$('[data-action="submit"]');if(submit)submit.disabled=false;}
  else if(action==='submit'){submitAnswer();}
  else if(action==='another'){newExercise();}
  else if(action==='finish'){screen='modes';submitted=false;render();}
  else if(action==='continue'){if(state.lastSkill)startSkill(state.lastSkill);else{screen='library';render();}}
  else if(action==='folders'){screen='folders';render();}
  else if(action==='new-folder'){createFolder();}
  else if(action==='open-folder'){openFolder(button.dataset.folder);}
  else if(action==='edit-folder'){editFolder(button.dataset.folder);}
  else if(action==='save-folder'){saveFolderEdit();}
  else if(action==='progress'){screen='progress';render();}
  else if(action==='settings'){screen='settings';render();}
  else if(action==='backup'){exportBackup();}
  else if(action==='reset'){resetProgress();}
  else if(action==='memory-card'){handleMemoryCard(Number(button.dataset.index));}
});
function handleMemoryCard(index) { if(!memoryState||submitted)return;const card=memoryState.cards[index];if(!card||card.matched||card.revealed)return;if(memoryState.selected===null){card.revealed=true;memoryState.selected=index;render();return;}const first=memoryState.cards[memoryState.selected];if(first.pair===card.pair&&first.side!==card.side){card.revealed=true;card.matched=true;first.matched=true;memoryState.matched.add(card.pair);memoryState.selected=null;render();completeMemory();}else{card.revealed=true;render();setTimeout(()=>{if(memoryState){card.revealed=false;first.revealed=false;memoryState.selected=null;render();}},700);} }
$('#view').addEventListener('input',e=>{if(e.target.id==='librarySearch'){const pos=e.target.selectionStart;searchTerm=e.target.value;const modules=MODULES.filter(m=>`${m.title} ${m.description} ${m.skills.map(s=>s[1]).join(' ')}`.toLowerCase().includes(searchTerm.toLowerCase()));const grid=$('.module-grid');if(grid)grid.innerHTML=modules.length?modules.map(renderModuleCard).join(''):'<div class="empty-state"><p>Nenhum conteúdo encontrado.</p></div>';}});
$$('.nav-item').forEach(button=>button.addEventListener('click',()=>{const target=button.dataset.nav;screen=target;render();}));
$('#brandHome').addEventListener('click',()=>{screen='home';render();});
$('#backupButton').addEventListener('click',()=>{screen='settings';render();});
$('#restoreInput').addEventListener('change',e=>{const file=e.target.files?.[0];if(file)importBackup(file);e.target.value='';});
$('#backupButton').title='Abrir configurações e backup';
$('#view').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='answerInput'&&!submitted)submitAnswer();});

const restoreButton=$('#backupButton');restoreButton.addEventListener('contextmenu',e=>{e.preventDefault();$('#restoreInput').click();});
const backupMenu=document.createElement('button');backupMenu.className='icon-button';backupMenu.textContent='↧';backupMenu.title='Restaurar backup';backupMenu.setAttribute('aria-label','Restaurar backup');backupMenu.addEventListener('click',()=>$('#restoreInput').click());$('.topbar-right').appendChild(backupMenu);

function updateOnline() { const indicator=$('#offlineIndicator');indicator.innerHTML=navigator.onLine?'<i></i><span>Offline disponível</span>':'<i style="background:#b58b45"></i><span>Sem conexão</span>'; }
window.addEventListener('online',updateOnline);window.addEventListener('offline',updateOnline);updateOnline();
if('serviceWorker' in navigator && location.protocol.startsWith('http')) { window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(err=>console.warn('SW não registrado:',err))); }
render();
