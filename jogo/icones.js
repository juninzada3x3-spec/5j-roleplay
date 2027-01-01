// Ícones próprios do 5J, desenhados aqui: traço de 2 em quadro de 24. Servem ao título dos menus, ao painel da equipe e ao mapa.
var ICONES = (() => {
  const c = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  const D = {
    banco: 'M3 9l9-5 9 5M5 10v7M9.5 10v7M14.5 10v7M19 10v7M3 20h18', cofre: 'M4 4h16v15H4zM7 19v2M17 19v2' + c(12, 11.5, 3.5) + 'M12 8v7M8.500 11.5h7',
    garagem: 'M3 21V9l9-5 9 5v12M7 21v-8h10v8M7 16h10', carro: 'M4 16v-4l2-5h12l2 5v4zM4 12h16M7 16v3M17 16v3', chave: c(8, 14, 4) + 'M11 11l8-8M15.500 6.500l3 3M13.5 8.500l2 2',
    oficina: 'M14.500 6a5 5 0 0 0 6 6.500l-9 9a2.5 2.5 0 0 1-4-4l9-9M14.500 6a5 5 0 0 1 5-3l-3 3.500 2 2 3.500-3', prefeitura: 'M3 21h18M5 21v-9h14v9M4 12l8-5 8 5M12 7V3h4M10 21v-5h4v5',
    empresa: 'M4 21V5l9-2v18M13 9h7v12M2 21h20M7.500 8h2M7.500 12h2M7.500 16h2M16.5 13h1M16.5 17h1', grupo: c(9, 8, 3) + 'M3.500 20c0-4 2.500-6 5.500-6s5.500 2 5.500 6' + c(17, 9.5, 2.3) + 'M16 14c3 0 5 2 5 5',
    mercado: 'M3 4h2.500L8 16h10l2.500-9H6.200' + c(9, 20, 1.3) + c(17, 20, 1.3), roupa: 'M8.500 3L3 7l2.500 4L7 10v11h10V10l1.500 1L21 7l-5.500-4c-1 3-6 3-7 0z',
    tesoura: c(6, 6, 3) + c(6, 18, 3) + 'M8.500 8L20 19M8.500 16L20 5', tatuagem: 'M4 20l4-1L19.500 7.500a2.100 2.100 0 0 0-3-3L5 16zM14.500 6.500l3 3M4 20l3-3',
    cassino: 'M12 3s8 6 8 10.500c0 4-5 5-7 2.500l1.500 5h-5l1.500-5c-2 2.500-7 1.500-7-2.500C4 9 12 3 12 3z', boate: 'M9 18V5l11-2v13' + c(6.5, 18, 2.5) + c(17.5, 16, 2.5),
    engrenagem: c(12, 12, 3) + 'M12 2.5v3.500M12 18v3.500M2.5 12H6M18 12h3.500M5.300 5.300l2.500 2.500M16.2 16.2l2.500 2.500M18.700 5.300l-2.500 2.500M7.800 16.2l-2.500 2.500', mochila: 'M6 8a6 6 0 0 1 12 0v13H6zM9 3.500h6M9 14h6v7M9 14v7',
    celular: 'M7 2.5h10a1 1 0 0 1 1 1v17a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-17a1 1 0 0 1 1-1zM10 18.500h4', pessoa: c(12, 8, 4) + 'M4 21c0-5 3.500-7 8-7s8 2 8 7',
    lista: 'M9 6h12M9 12h12M9 18h12M3.500 6h1M3.500 12h1M3.500 18h1', escudo: 'M12 3l8 3v6c0 5-3.500 8-8 9.500C7.500 20 4 17 4 12V6z', coroa: 'M3 7l4.500 4L12 4l4.500 7L21 7l-2 12H5z',
    pino: 'M12 21.500s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12z' + c(12, 9.5, 2.5), casa: 'M3 11l9-8 9 8M5.500 9.500V21h13V9.500M10 21v-6h4v6', placa: 'M5 21V3M5 4h13l-3 4.500 3 4.500H5',
    dinheiro: 'M2.5 6h19v12h-19z' + c(12, 12, 3) + 'M5.500 9v0M18.500 15v0', estrela: 'M12 3l2.700 5.800 6.300.7-4.700 4.300 1.300 6.200L12 16.8 6.400 20l1.300-6.200L3 9.500l6.300-.7z', relogio: c(12, 12, 9) + 'M12 7v5l3.500 2',
    busca: c(10.5, 10.5, 6.5) + 'M15.500 15.500L21 21', som: 'M4 9h4l5-4.500v15L8 15H4zM16 9a4.500 4.500 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11', farmacia: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
    posto: 'M4 21V4h10v17M2.5 21h13M6.500 7h5v4h-5zM14 10h3v7a1.500 1.500 0 0 0 3 0V8l-3.500-3.500', arma: 'M3 7h18v4h-8l-1 3H9l-1.500 6H4l2-9H3z', onda: 'M2 9c2.500-3 4.500-3 7 0s4.500 3 7 0 4.500-3 6 0M2 16c2.500-3 4.500-3 7 0s4.500 3 7 0 4.500-3 6 0',
    mirante: 'M2 20l7-11 4 6 3-4 6 9z' + c(17, 5.5, 2), camera: 'M3 8h4l2-3h6l2 3h4v11H3z' + c(12, 13, 3.5), hospital: 'M4 21V6h16v15M2.5 21h19M12 9v7M8.500 12.5h7M8 6V3h8v3',
    policia: 'M12 3l8 3v6c0 5-3.500 8-8 9.500C7.500 20 4 17 4 12V6zM12 8l1.200 2.600 2.800.4-2 2 .5 2.800-2.500-1.300-2.500 1.300.5-2.800-2-2 2.800-.4z', maleta: 'M3 8h18v12H3zM8.500 8V4.500h7V8M3 13h18',
    barco: 'M3 15h18l-3 5H6zM12 3v12M12 4l6 8h-6M12 6l-4.500 6H12', aviao: 'M21 12.500l-7-2V5a2 2 0 0 0-4 0v5.500l-7 2v2.5l7-1v4l-2.500 2v1.500L12 21l4.500.5V20L14 18v-4l7 1z', info: c(12, 12, 9) + 'M12 11v6M12 7.500v0',
    olho: 'M2 12s3.500-6.500 10-6.500S22 12 22 12s-3.500 6.500-10 6.500S2 12 2 12z' + c(12, 12, 3), fechado: 'M3 3l18 18M10 6c6.500-1.500 12 6 12 6a18 18 0 0 1-3 3.500M14 17.800C7 20 2 12 2 12a18 18 0 0 1 4-4.500',
    mais: 'M12 5v14M5 12h14', farol: 'M11 6a6 6 0 0 0 0 12zM14 8l7-1M14 12h7M14 16l7 1', raio: 'M13 2L5 14h6l-1 8 9-13h-6z', roda: c(12, 12, 9) + c(12, 12, 3) + 'M12 3v6M12 15v6M3 12h6M15 12h6', grafico: 'M4 20V4M4 20h16M8 16v-4M12.5 16V8M17 16v-7'
  };
  const svg = (k, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${D[k] || D.info}"/></svg>`;
  // qual ícone combina com o título de um menu (quem quiser outro passa o: { ic })
  const TITULO = [[/vip/, 'coroa'], [/administra|painel do dono/, 'escudo'], [/banco|caixa eletr/, 'banco'], [/garagem|frota|p[íi]er|marina|hangar/, 'garagem'], [/concession|ve[íi]culos|vitrine|^vit$/, 'carro'], [/oficina|mec[âa]nic|desmanche/, 'oficina'], [/prefeit|governo|pal[áa]cio/, 'prefeitura'], [/empresa|estabelec|im[óo]ve/, 'empresa'], [/organiza|fac[çc]|fam[íi]lia/, 'grupo'], [/barbear|cabel|maquiag|sal[ãa]o/, 'tesoura'], [/tatua/, 'tatuagem'], [/cassino|roleta|vinte|p[ôo]quer|ca[çc]a/, 'cassino'], [/boate|palco|som/, 'boate'], [/roupa/, 'roupa'], [/farm[áa]c/, 'farmacia'], [/posto|bomba/, 'posto'], [/hospital|enferm|m[ée]dic/, 'hospital'], [/pol[íi]cia|delegacia|batalh|bope|prf|multa/, 'policia'], [/arma|arsenal/, 'arma'], [/mercad|loja|bar\b|lanche/, 'mercado'], [/ba[úu]|dep[óo]sito|porta-malas|cofre/, 'cofre'], [/emprego|trabalho|ag[êe]ncia/, 'maleta'], [/casa|mans[ãa]o|quitinete|ilha/, 'casa'], [/chave/, 'chave'], [/documento/, 'lista'], [/gesto|pessoa|personagem/, 'pessoa'], [/comando|ajuda/, 'info'], [/5j roleplay|ajuste|config/, 'engrenagem']];
  const doTitulo = t => { const s = String(t || '').toLowerCase(); return TITULO.find(q => q[0].test(s))?.[1] || ''; };
  // categorias do mapa, na ordem da legenda: [nome, cor, ícone]
  const CAT = {
    servico: ['Serviços públicos', '#4263c7', 'info'], governo: ['Prefeitura e governo', '#1864ab', 'prefeitura'], policia: ['Polícia', '#1f3a93', 'policia'], hospital: ['Hospitais', '#d6336c', 'hospital'], emprego: ['Empregos', '#7048e8', 'maleta'], empresa: ['Empresas', '#5f6caf', 'empresa'],
    banco: ['Bancos', '#a97c0b', 'banco'], central: ['Banco Central', '#6f5208', 'cofre'], oficina: ['Oficinas', '#596270', 'oficina'], garagem: ['Garagens', '#1c7ed6', 'garagem'], concessionaria: ['Concessionárias', '#0c8599', 'carro'], posto: ['Postos de gasolina', '#e8590c', 'posto'],
    roupas: ['Lojas de roupas', '#c2255c', 'roupa'], barbearia: ['Barbearias', '#862e9c', 'tesoura'], tatuagem: ['Estúdios de tatuagem', '#343a75', 'tatuagem'], armas: ['Lojas de armas', '#8b2c2c', 'arma'], mercado: ['Mercados', '#2b8a3e', 'mercado'], farmacia: ['Farmácias', '#0a8f6a', 'farmacia'],
    lazer: ['Entretenimento', '#b35c00', 'estrela'], boate: ['Boates', '#ae3ec9', 'boate'], cassino: ['Cassino', '#a4133c', 'cassino'], facA: ['Facções ativas', '#d9480f', 'grupo'], facI: ['Facções inativas', '#6c757d', 'grupo'], venda: ['Propriedades à venda', '#37791f', 'placa'],
    casas: ['Minhas propriedades', '#e67700', 'casa'], mirante: ['Mirantes', '#087f8c', 'mirante'], praia: ['Praias', '#1098ad', 'onda'], turismo: ['Pontos turísticos', '#5f3dc4', 'camera'], outros: ['Outros locais', '#495057', 'pino'], marcas: ['Minhas marcas', '#d9480f', 'estrela']
  };
  // o minimapa usa os mesmos desenhos do mapa grande
  const NOMINI = { garagem: 'garagem', bomba: 'posto', loja: 'mercado', oficina: 'oficina', hospital: 'hospital', delegacia: 'policia', banco: 'banco', roupas: 'roupas', barbearia: 'barbearia', emprego: 'emprego', farmacia: 'farmacia', armas: 'armas', carros: 'concessionaria' };
  const daCategoria = k => CAT[k] && marca(CAT[k][2], CAT[k][1]), mini = k => NOMINI[k] && daCategoria(NOMINI[k]);
  // marca redonda para o mapa: disco na cor da categoria, aro branco e o desenho (sem parênteses soltos, para caber em url())
  const IM = {}, em = t => encodeURIComponent(t).replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/'/g, '%27');
  const marca = (k, cor) => IM[k + cor] ||= 'data:image/svg+xml;charset=utf-8,' + em(`<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 56 56"><circle cx="28" cy="28" r="25" fill="${cor}" stroke="#fff" stroke-width="4"/><path d="${D[k] || D.info}" transform="translate(13 13) scale(1.25)" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
  return { D, svg, doTitulo, marca, CAT, daCategoria, mini };
})();
if (typeof module !== 'undefined') module.exports = ICONES;
