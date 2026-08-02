/**
 * Testa a aplicação num navegador real e guarda capturas de ecrã.
 *
 * Recolhe erros de consola, percorre os painéis e os cenários, e analisa os
 * píxeis das capturas para confirmar que a cena 3D está mesmo a desenhar em vez
 * de ficar preta.
 * Uso: node ferramentas/capturar.mjs [url]
 */

import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { PNG } from 'pngjs';

const URL_BASE = process.argv[2] ?? 'http://localhost:4173';
const DESTINO = 'capturas';
mkdirSync(DESTINO, { recursive: true });

const navegador = await chromium.launch({
  args: [
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--ignore-gpu-blocklist',
  ],
});

const erros = [];
const resultados = [];

function registar(nome, ok, detalhe) {
  resultados.push({ nome, ok, detalhe });
  console.log(`${ok ? '  ok  ' : ' FALHA'}  ${nome.padEnd(46)} ${detalhe}`);
}

async function abrir(dimensao) {
  const contexto = await navegador.newContext({ viewport: dimensao, deviceScaleFactor: 1 });
  const pagina = await contexto.newPage();
  pagina.on('console', (m) => {
    if (m.type() === 'error') erros.push(`[consola] ${m.text()}`);
  });
  pagina.on('pageerror', (e) => erros.push(`[página] ${e.message}`));
  await pagina.goto(URL_BASE, { waitUntil: 'networkidle' });
  return { contexto, pagina };
}

/** Guarda uma captura e devolve estatísticas dos píxeis da zona da cena 3D. */
async function capturar(pagina, ficheiro) {
  const bytes = await pagina.screenshot({ path: `${DESTINO}/${ficheiro}` });
  const png = PNG.sync.read(bytes);
  let acesos = 0;
  let coloridos = 0;
  let total = 0;
  let brilhoMaximo = 0;

  for (let y = 0; y < png.height; y += 2) {
    for (let x = 0; x < png.width; x += 2) {
      const i = (png.width * y + x) << 2;
      const r = png.data[i];
      const g = png.data[i + 1];
      const b = png.data[i + 2];
      const soma = r + g + b;
      total++;
      if (soma > 40) acesos++;
      if (Math.max(r, g, b) - Math.min(r, g, b) > 24) coloridos++;
      brilhoMaximo = Math.max(brilhoMaximo, soma);
    }
  }
  return { acesos: acesos / total, coloridos: coloridos / total, brilhoMaximo };
}

/** Abre um separador só se ele ainda não estiver aberto. */
async function abrirSeparador(pagina, nome) {
  const separador = pagina.locator('.separador', { hasText: nome });
  const classes = (await separador.getAttribute('class')) ?? '';
  if (!classes.includes('separador--ativo')) await separador.click();
  await pagina.waitForSelector('.painel__conteudo');
}

// ------------------------------------------------------- ambiente de secretária

{
  const { contexto, pagina } = await abrir({ width: 1440, height: 900 });

  const suporte = await pagina.evaluate(() => {
    const tela = document.createElement('canvas');
    const gl = tela.getContext('webgl2') ?? tela.getContext('webgl');
    if (!gl) return 'sem contexto WebGL';
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    return info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'renderizador desconhecido';
  });
  registar('WebGL disponível no navegador', !suporte.startsWith('sem'), suporte);

  await pagina.waitForSelector('.cartao-introducao');
  await capturar(pagina, '01-introducao.png');
  registar('Ecrã de entrada visível', true, 'cartão de introdução apresentado');

  await pagina.getByRole('button', { name: 'Explorar o Sistema Solar real' }).click();
  await pagina.waitForTimeout(4000);
  const cena = await capturar(pagina, '02-sistema-real.png');
  registar(
    'A cena 3D está a desenhar',
    cena.acesos > 0.02 && cena.brilhoMaximo > 200,
    `${(cena.acesos * 100).toFixed(1)} % de píxeis acesos, brilho máximo ${cena.brilhoMaximo}`
  );

  const rotulos = await pagina.locator('.rotulo').count();
  registar('Nomes dos corpos no ecrã', rotulos >= 6, `${rotulos} rótulos`);

  const dataAntes = await pagina.locator('.dado strong').first().innerText();
  await pagina.waitForTimeout(2500);
  const dataDepois = await pagina.locator('.dado strong').first().innerText();
  registar('O tempo está a correr', dataAntes !== dataDepois, `${dataAntes} → ${dataDepois}`);

  // Cenário do Sol removido, apanhado durante a janela dos 8 minutos.
  await abrirSeparador(pagina, 'Cenários');
  await pagina.locator('.cartao-cenario', { hasText: 'O Sol desaparece' }).click();
  await pagina.waitForTimeout(1200);
  await capturar(pagina, '03-sem-sol-contagem.png');

  const etiqueta = await pagina.locator('.contagem__etiqueta').first().innerText();
  const contagem = await pagina.locator('.contagem__valor').first().innerText();
  registar(
    'A contagem dos 8 minutos é visível',
    /ainda não sabe/i.test(etiqueta) && /min|s$/.test(contagem),
    `"${etiqueta}: ${contagem}"`
  );

  // A aplicação deve acelerar sozinha depois de a escuridão chegar.
  await pagina.waitForTimeout(9000);
  const velocidade = await pagina.locator('.controlos__valor').innerText();
  registar(
    'Acelera sozinha depois do momento-chave',
    /d\/s|meses|anos/.test(velocidade),
    `passou a ${velocidade}`
  );

  await pagina.waitForTimeout(4000);
  const fuga = await capturar(pagina, '04-sem-sol-fuga.png');
  registar('Cena continua a desenhar sem o Sol', fuga.acesos > 0.01, `${(fuga.acesos * 100).toFixed(1)} %`);

  const rotuloTemperatura = pagina.locator('.grelha-dados dt', {
    hasText: 'Temperatura à superfície',
  });
  const temperatura = await rotuloTemperatura
    .locator('xpath=following-sibling::dd[1]')
    .innerText()
    .catch(() => '');
  registar('Temperatura calculada em direto', /°C/.test(temperatura), temperatura);

  const noEscuro = await pagina.locator('.rotulo--apagado').count();
  registar('Os corpos apagam-se à medida que a escuridão chega', noEscuro > 0, `${noEscuro} apagados`);

  // Inspetor de corpos.
  await abrirSeparador(pagina, 'Corpos');
  await pagina.locator('.ficha', { hasText: 'Júpiter' }).click();
  await pagina.waitForTimeout(500);
  await capturar(pagina, '05-inspetor.png');
  const cabecalho = await pagina.locator('.inspetor .painel__cabecalho').innerText();
  registar('Inspetor mostra o corpo escolhido', cabecalho.includes('Júpiter'), cabecalho);

  await abrirSeparador(pagina, 'Definições');
  await pagina.waitForTimeout(400);
  await capturar(pagina, '06-definicoes.png');

  // Estrela intrusa, com tempo acelerado.
  await abrirSeparador(pagina, 'Cenários');
  await pagina.locator('.cartao-cenario', { hasText: 'Uma estrela atravessa' }).click();
  await pagina.waitForTimeout(10000);
  const intruso = await capturar(pagina, '07-estrela-intrusa.png');
  registar('Cenário da estrela intrusa desenha', intruso.acesos > 0.01, `${(intruso.acesos * 100).toFixed(1)} %`);

  // Sistema real com trilhas longas, para a imagem de apresentação.
  await abrirSeparador(pagina, 'Cenários');
  await pagina.locator('.cartao-cenario', { hasText: 'Sistema Solar real' }).click();
  await pagina.locator('.painel__fechar').click();
  await pagina.waitForTimeout(12000);
  const orbitas = await capturar(pagina, '08-orbitas.png');
  registar(
    'Trilhas das órbitas desenhadas',
    orbitas.coloridos > 0.002,
    `${(orbitas.coloridos * 100).toFixed(2)} % de píxeis com cor`
  );

  await contexto.close();
}

// ------------------------------------------------------------------- telemóvel

{
  const { contexto, pagina } = await abrir({ width: 390, height: 844 });
  await pagina.waitForSelector('.cartao-introducao');
  await capturar(pagina, '09-telemovel-introducao.png');
  await pagina.getByRole('button', { name: 'Ver o que acontece sem o Sol' }).click();
  await pagina.waitForTimeout(5000);
  const movel = await capturar(pagina, '10-telemovel.png');

  const controlos = await pagina.locator('.controlos').boundingBox();
  const painel = await pagina.locator('.painel').boundingBox();
  const separadores = await pagina.locator('.separadores').boundingBox();
  const sobrepoe = (a, b) =>
    a && b && a.y < b.y + b.height && b.y < a.y + a.height && a.x < b.x + b.width && b.x < a.x + a.width;

  registar(
    'Interface cabe num ecrã de telemóvel',
    controlos && painel && separadores && controlos.y + controlos.height <= 844,
    `controlos até ${Math.round((controlos?.y ?? 0) + (controlos?.height ?? 0))} px de 844`
  );
  registar(
    'Painéis não se sobrepõem no telemóvel',
    !sobrepoe(painel, separadores) && !sobrepoe(separadores, controlos),
    'painel, separadores e controlos empilhados'
  );
  registar('Cena 3D desenha no telemóvel', movel.acesos > 0.01, `${(movel.acesos * 100).toFixed(1)} %`);

  await contexto.close();
}

await navegador.close();

registar('Sem erros de JavaScript', erros.length === 0, erros.slice(0, 2).join(' | ') || 'nenhum');

const falhas = resultados.filter((r) => !r.ok);
console.log(
  falhas.length === 0
    ? `\nTudo certo. Capturas em ${DESTINO}/\n`
    : `\n${falhas.length} verificação(ões) falharam.\n`
);
if (erros.length > 0) {
  console.log('Erros recolhidos:');
  for (const e of erros.slice(0, 12)) console.log(`  ${e}`);
}
process.exit(falhas.length === 0 ? 0 : 1);
