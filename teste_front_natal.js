// CAMINHO: sigpc-gt/teste_front_natal.js
//
// O PAPAI NOEL DO FIM DE ANO — o que não pode quebrar.  Só leitura.
//
//   node teste_front_natal.js
//
// ─────────────────────────────────────────────────────────────────────────────
// ⚠️ O TESTE QUE IMPORTA É O DA JANELA DE DATAS. Um enfeite de Natal que não sabe parar vira
// defeito em janeiro — e ninguém vai lembrar de tirá-lo à mão. O segundo é o da tira: se o
// número de quadros no JS e o deslocamento no CSS discordarem, a animação para no meio e
// aparece um pedaço de outro quadro.

const fs = require('fs');
const S = fs.readFileSync('index.html', 'utf8');

let ok = 0, x = 0;
const t = (nome, cond, detalhe) => {
  if (cond) { console.log(`  OK    ${nome}`); ok++; }
  else { console.log(`  X     ${nome}${detalhe ? ' -> ' + detalhe : ''}`); x++; }
};
const conta = (re) => (S.match(re) || []).length;

console.log('\n═══ O PAPAI NOEL DO FIM DE ANO ═══');

// 1. A janela de datas tem OS DOIS LADOS.
const fn = (S.match(/function natalNoPeriodo\(\)[\s\S]*?\n\}/) || [''])[0];
t('natalNoPeriodo existe', !!fn);
t('tem o fim da janela (27/12/2026)', /NATAL_ATE/.test(fn) && /'2026-12-27'/.test(S));
t('tem o INÍCIO da janela', /'2026-12-01'/.test(fn),
  'só o fim deixaria o boneco voltar em janeiro, quando a data for menor que 27/12 de novo');
t('compara data local, não ISO/UTC', /getFullYear\(\)/.test(fn) && !/toISOString/.test(fn),
  'toISOString muda o dia em -03 depois das 21h');

// 2. A tira: o JS e o CSS têm de concordar.
//
// ⚠️ 14 quadros × 107px = 1498px. O `background-size` é desenhado no JS e o deslocamento da
// animação está no CSS: se um mudar e o outro não, a tira anima errado sem erro nenhum.
const quadros = Number((S.match(/NATAL_QUADROS\s*=\s*(\d+)/) || [])[1]);
const larg = Number((S.match(/NATAL_LARG\s*=\s*(\d+)/) || [])[1]);
t('NATAL_QUADROS e NATAL_LARG declarados', !!quadros && !!larg, `${quadros} / ${larg}`);
t('o CSS desloca a tira inteira', S.includes(`background-position: -${quadros * larg}px 0`),
  `esperava -${quadros * larg}px (${quadros} x ${larg})`);
t('a animação usa steps(NATAL_QUADROS)', /steps\(\$\{NATAL_QUADROS\}\)/.test(S),
  'sem steps a tira desliza e aparecem dois meio-quadros');

// 3. Onde ele vive.
//
// ⚠️ `document.body.appendChild` É O PONTO: dentro de `#BODY` ele sumiria no primeiro clique
// de menu, porque a tela inteira é trocada por innerHTML.
t('é anexado ao document.body', /document\.body\.appendChild\(noel\)/.test(S),
  'dentro de #BODY ele sumiria a cada troca de tela');
t('não é escrito dentro de #BODY', !/getElementById\('BODY'\)[\s\S]{0,80}natalNoel/.test(S));
t('o boneco não rouba clique', /id = 'natalNoel'[\s\S]*?pointer-events:none/.test(S),
  'sem pointer-events:none ele bloquearia os botões embaixo');

// 4. O ciclo.
t('intervalo de 20 minutos', /NATAL_CADA\s*=\s*20 \* 60 \* 1000/.test(S));
t('some sozinho', /NATAL_DURA/.test(S) && /setTimeout\(natalFechar, NATAL_DURA\)/.test(S));
t('não empilha dois bonecos', /if\(document\.getElementById\('natalNoel'\)\) return/.test(S),
  'uma aba aberta por horas acumularia um boneco por ciclo');
t('ligado no iniciarApp, que roda uma vez', /prepIniciar\(\)[\s\S]{0,320}natalIniciar\(\)/.test(S),
  'em irDash nasceria um setInterval por visita ao Dashboard');
t('parado no logout', /function sair\(\)[\s\S]*?natalParar\(\)/.test(S),
  'sem isso ele apareceria sobre a tela de login');
t('natalIniciar não duplica o timer', /if\(_natalTimer \|\| !natalNoPeriodo\(\)\) return/.test(S));

// 5. Onde ele NÃO aparece.
t('não aparece sem usuário logado', /if\(!U \|\| !U\.id/.test(S));
// ⚠️ O REGEX OLHA A GUARDA INTEIRA, e não um fecha-parênteses: a condição real é
// `(typeof prepRestrito === 'function' && prepRestrito())`, com o `typeof` na frente porque
// `natalMostrar` pode ser chamada antes de a função de preparação existir. Procurar
// `prepRestrito()) return` falhava por um parêntese e acusava um defeito que não há.
// ⚠️ PROCURA A GUARDA INTEIRA, SEM ANCORAR NA FUNÇÃO. A primeira tentativa exigia a guarda a
// menos de 400 caracteres de `natalMostrar()`, e os comentários entre as duas passam disso —
// o teste falhava por causa da própria documentação, apontando um defeito que não existia.
t('não aparece no modo preparação',
  S.includes("if(!U || !U.id || (typeof prepRestrito === 'function' && prepRestrito())) return"),
  'a tela de preparação existe para dizer que não é hora de mexer no sistema');

// 6. O arquivo da tira.
t('o sprite está no lugar', fs.existsSync('assets/natal/noel.webp'),
  'assets/natal/noel.webp não existe');
if (fs.existsSync('assets/natal/noel.webp')) {
  const kb = fs.statSync('assets/natal/noel.webp').size / 1024;
  // ⚠️ O TETO EXISTE PORQUE A ORIGEM TINHA 46,7 MB. Quem trocar a tira por um PNG sem
  // compressão derruba o carregamento de quem abre o sistema no 4G.
  t(`a tira cabe em 250 KB (tem ${kb.toFixed(0)} KB)`, kb < 250);
}
t('o CSS aponta para o arquivo certo', /assets\/natal\/noel\.webp/.test(S));

// 7. Acessibilidade.
t('respeita prefers-reduced-motion', /prefers-reduced-motion: reduce[\s\S]{0,120}#natalNoel/.test(S),
  'animação em laço é o que esse ajuste existe para desligar');
t('o boneco tem aria-label', /aria-label', 'Papai Noel acenando'/.test(S));
t('o botão de fechar tem aria-label', /aria-label="Fechar"/.test(S));

// 8. Uma só declaração de cada coisa.
t('natalMostrar declarada uma vez', conta(/function natalMostrar\(/g) === 1);
t('natalFechar declarada uma vez', conta(/function natalFechar\(/g) === 1);

console.log(`\n═══ RESULTADO: ${ok} passaram · ${x} falharam ═══\n`);
process.exit(x ? 1 : 0);
