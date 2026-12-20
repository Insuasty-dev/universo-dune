// @ts-nocheck
/**
 * PROTOTIPO (v0.3) migrado tal cual a la estructura nueva.
 * Funciona, pero es un solo archivo grande: en las próximas fases se va reemplazando
 * por módulos en TypeScript dentro de src/ (ver docs/HOJA_DE_RUTA.md).
 * No agregar funciones grandes aquí: mejor crear un módulo nuevo y conectarlo.
 */
import * as THREE from 'three';
import { ecuatorialADireccion, galacticaADireccion } from '../nucleo/astro';

// ===== DATOS =====
const $=id=>document.getElementById(id);
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch=matchMedia('(hover:none) and (pointer:coarse)').matches;
const NF=new Intl.NumberFormat('es-CO',{maximumFractionDigits:0});
const NF1=new Intl.NumberFormat('es-CO',{maximumFractionDigits:1});
const AU=1.496e8,LY=9.4607e12,RS=696000,DEG=Math.PI/180;

// ================= DATOS =================
const F={
 corrino:{n:'Casa Corrino',c:'#f2c14e'},atreides:{n:'Casa Atreides',c:'#4fbf73'},harkonnen:{n:'Casa Harkonnen',c:'#5b80d8'},
 guild:{n:'Cofradía Espacial',c:'#4fd1c5'},bg:{n:'Bene Gesserit',c:'#c3b2e8'},choam:{n:'CHOAM',c:'#ff9f1c'},
 fremen:{n:'Fremen',c:'#e0a35a'},tleilax:{n:'Bene Tleilax',c:'#a3b84f'},ix:{n:'Casa Vernius (Ix)',c:'#8fb3c9'},
 richese:{n:'Casa Richese',c:'#d4d4ea'},ecaz:{n:'Casa Ecaz',c:'#86d97a'},ginaz:{n:'Casa Ginaz',c:'#6aa8ff'},landsraad:{n:'Landsraad',c:'#e0a35a'},
 neutral:{n:'Sin dueño conocido',c:'#9a8f80'},earth:{n:'Nosotros',c:'#7fc8ff'}
};
const DIMS=['Ejército','Riqueza','Política','Especia','Secretos'],DIMC=['#ff6b4a','#ffc14d','#b98cff','#e0a35a','#4fd1c5'];
const POWER=[
 ['corrino','Emperador Padishah',[9,8,9,5,5],'Manda sobre todos, pero solo porque sus Sardaukar son el mejor ejército del Imperio.'],
 ['landsraad','Landsraad (todas las Casas)',[8,8,8,2,3],'Por separado cada Casa es débil; unidas podrían enfrentar al Emperador. Por eso él las divide.'],
 ['guild','Cofradía Espacial',[2,9,7,6,7],'No tiene ejército, pero sin ella nadie viaja. Depende totalmente de la especia.'],
 ['choam','CHOAM',[1,10,7,7,5],'La gran empresa: quien tiene acciones y cargos en ella tiene riqueza y votos.'],
 ['bg','Bene Gesserit',[1,5,7,4,10],'No gobiernan nada a la vista; ponen esposas, concubinas y consejeras al lado de los poderosos.'],
 ['harkonnen','Casa Harkonnen',[7,9,6,8,5],'Se hicieron riquísimos con 80 años de especia en Arrakis. Gobiernan con miedo.'],
 ['atreides','Casa Atreides',[6,5,8,6,3],'Ejército pequeño pero muy bien entrenado, y muy respetados en el Landsraad. Eso preocupa al Emperador.'],
 ['fremen','Fremen',[8,1,1,9,9],'El Imperio los ve como nómadas sin importancia. Son muchos más, y mucho más peligrosos, de lo que creen.'],
 ['tleilax','Bene Tleilax',[1,4,2,1,8],'Genetistas despreciados por todos, pero todos les compran.'],
 ['ix','Ix',[2,6,3,1,5],'Tecnología avanzada que bordea lo prohibido.']
];
const STARS={
 sol:{n:'Sol',real:1,ra:0,dec:0,dist:0,lum:1,rad:1,c:0xfff4ea},
 canopo:{n:'Canopo',real:1,ra:95.988,dec:-52.696,dist:310,lum:10700,rad:71,c:0xfff6e8,fact:'Canopo es una estrella gigante: unas 71 veces más grande y unas 10.700 veces más luminosa que el Sol. Para no achicharrarse, un planeta habitable tendría que estar a unas 100 veces la distancia entre la Tierra y el Sol.'},
 dpav:{n:'Delta Pavonis',real:1,ra:302.18,dec:-66.18,dist:19.9,lum:1.22,rad:1.2,c:0xfff0cc,fact:'Delta Pavonis es muy parecida al Sol y está cerquísima: a unos 20 años luz.'},
 oph36:{n:'36 Ophiuchi B',real:1,ra:258.84,dec:-26.60,dist:19.5,lum:.28,rad:.6,c:0xffc08a,fact:'36 Ophiuchi es un sistema de tres estrellas naranjas a unos 20 años luz.'},
 acenb:{n:'Alfa Centauri B',real:1,ra:219.90,dec:-60.835,dist:4.37,lum:.5,rad:.86,c:0xffd9a0,fact:'Alfa Centauri es el sistema estelar más cercano a la Tierra.'},
 eri40:{n:'40 Eridani A',real:1,ra:63.82,dec:-7.65,dist:16.3,lum:.46,rad:.81,c:0xffd29a,note:'el libro dice "Eridani A"; probablemente es esta'},
 muboo:{n:'Alkalurops (Mu Boötis)',real:1,ra:231.12,dec:37.38,dist:113,lum:10,rad:2,c:0xfff4ea,note:'según guías posteriores al libro'},
 alres:{n:'Alrescha (Alfa Piscium)',real:1,ra:30.51,dec:2.76,dist:151,lum:30,rad:2.3,c:0xeef2ff,note:'según guías posteriores al libro'},
 psidra:{n:'Niushe (Psi Draconis)',real:1,ra:265.48,dec:72.15,dist:74.5,lum:3,rad:1.6,c:0xfff4e0},
 oph70:{n:'70 Ophiuchi A',real:1,ra:271.36,dec:2.50,dist:16.6,lum:.6,rad:.9,c:0xffcc90},
 sigdra:{n:'Sigma Draconis',real:1,ra:293.09,dec:69.66,dist:18.8,lum:.44,rad:.78,c:0xffd09a},
 gwai:{n:'Gamma Waiping',dist:140,lum:.8,rad:.9,c:0xff9a70},laou:{n:'Laoujin',dist:260,lum:1.4,rad:1.1,c:0xe6f0ff},
 thalim:{n:'Thalim',dist:380,lum:1,rad:1,c:0xfff0b0},tshao:{n:'Theta Shaowei',dist:210,lum:1.2,rad:1,c:0xfff2d0},
 tshal:{n:'Theta Shalish',dist:230,lum:.9,rad:1,c:0xffe6c0},kuen:{n:'Kuentsing',dist:330,lum:1.1,rad:1,c:0xffd8a8},
 ealan:{n:'Epsilon Alangue',dist:420,lum:1.3,rad:1.1,c:0xfff0d8},jstar:{n:'estrella de Junction',dist:180,lum:1,rad:1,c:0xd6fff8},
 gstar:{n:'estrella de Ginaz',dist:95,lum:1,rad:1,c:0xfff6e0},dkai:{n:'Delta Kaising',dist:300,lum:.9,rad:.95,c:0xffe0b8}
};
const W=(lat,lon,o)=>Object.assign({lat,lon},o);
const PLANETS=[
 {id:'arrakis',n:'Arrakis',alt:'Dune',st:'canopo',owner:'atreides',ownerTxt:'Feudo imperial: ahora de los Atreides (80 años fue de los Harkonnen)',ord:3,count:5,type:'desert',moons:2,link:'Arrakis',main:1,
  does:'Es la única fuente de la especia (melange). La especia alarga la vida, expande la mente y permite a los Navegantes plegar el espacio. Es, literalmente, la "fuente de la juventud" del Imperio.',
  desc:'Planeta desierto, casi sin agua. Tormentas que arrancan la carne de los huesos y gusanos de arena gigantes. El Emperador se lo quita a los Harkonnen y se lo entrega a los Atreides.',
  moonTxt:'Tiene dos lunas: en una se ve la silueta del muad\'dib (el ratón del desierto) y en la otra la de un puño.',
  sites:[
   W(24,8,{id:'arrakeen',n:'Arrakeen',kind:'castle',court:1,cityOn:1,desc:'Capital del planeta, protegida por la Muralla Escudo. Aquí está la Residencia, el palacio donde se instalan los Atreides al llegar.',in:[['Duque Leto Atreides','Jefe de la Casa y ahora gobernador del planeta'],['Dama Jessica','Concubina del duque, Bene Gesserit'],['Paul Atreides','Hijo y heredero'],['Thufir Hawat','Mentat y Maestro de Asesinos'],['Gurney Halleck','Maestro de Armas'],['Duncan Idaho','Maestro de Espadas de Ginaz'],['Dr. Wellington Yueh','Médico de la escuela Suk'],['Shadout Mapes','Ama de llaves, Fremen']]}),
   W(30,34,{id:'carthag',n:'Carthag',kind:'city',court:1,desc:'La ciudad que usaban los Harkonnen como capital en Arrakis. Industrial y fea: pensada solo para sacar especia.',in:[['Glossu Rabban','Sobrino del Barón, Conde de Lankiveil. Gobernó Arrakis con mano de hierro'],['Guarnición Harkonnen','Soldados que vigilaban la especia'],['Contrabandistas','Comercian especia a escondidas del Imperio']]}),
   W(34,-16,{id:'muralla',n:'Muralla Escudo',kind:'mount',desc:'Una cordillera enorme que protege las ciudades del norte de las tormentas y de los gusanos, que no cruzan la roca.'}),
   W(8,-50,{id:'tabr',n:'Sietch Tabr',kind:'sietch',court:1,desc:'Un sietch es una comunidad Fremen escondida dentro de cuevas en la roca. Guardan cada gota de agua. Su líder es el Naib.',in:[['Stilgar','Naib (líder) del sietch Tabr'],['Chani','Guerrera Fremen'],['Reverenda Madre Ramallo','Guía espiritual del sietch'],['Guerreros Fremen','Viven gracias a sus trajes destiladores, que reciclan el agua del cuerpo']]}),
   W(-14,30,{id:'erg',n:'Desierto profundo',kind:'worm',desc:'Un mar de dunas sin fin. Aquí viven los gusanos de arena (Shai-Hulud) y aquí brota la especia. Las cosechadoras trabajan con un transporte aéreo listo para sacarlas antes de que llegue un gusano.',in:[['Shai-Hulud','Gusano de arena: cientos de metros de largo'],['Cosechadora de especia','Recoge la especia de la arena'],['Ala-transporte','Levanta la cosechadora si viene un gusano']]}),
   W(-72,-10,{id:'sur',n:'Polo sur',kind:'none',desc:'Lejos de las ciudades del norte y casi sin vigilancia imperial. Los Fremen tienen palmerales en el sur.'})
  ]},
 {id:'caladan',n:'Caladan',st:'dpav',owner:'atreides',ownerTxt:'Casa Atreides',ord:3,count:4,type:'ocean',link:'Caladan',main:1,clouds:1,
  pal:{sea:.55,d1:[12,38,84],d2:[34,104,160],l1:[62,122,66],l2:[134,148,92]},
  does:'Arroz pundi, pesca y vino. Un planeta de océanos, verde y húmedo: todo lo contrario a Arrakis.',
  desc:'Hogar ancestral de los Atreides durante 26 generaciones. Lo dejan para irse a Arrakis por orden del Emperador.',
  sites:[
   W(36,12,{id:'castillo',n:'Castillo de Caladan',kind:'castle',court:1,desc:'Sede de la Casa Atreides. Aquí la Reverenda Madre Mohiam pone a prueba a Paul con la caja del dolor y el gom jabbar.',in:[['Duque Leto Atreides','Jefe de la Casa'],['Dama Jessica','Concubina, Bene Gesserit'],['Paul Atreides','Heredero'],['Thufir Hawat','Mentat y Maestro de Asesinos'],['Gurney Halleck','Maestro de Armas'],['Duncan Idaho','Maestro de Espadas'],['Dr. Wellington Yueh','Médico Suk, tutor de Paul']]}),
   W(28,30,{id:'puertos',n:'Costa y puertos',kind:'city',desc:'Pueblos de pescadores leales a los Atreides. Aquí el pueblo quiere a su duque.'}),
   W(4,-30,{id:'arrozales',n:'Arrozales de pundi',kind:'field',desc:'El arroz pundi es la gran exportación de Caladan.'}),
   W(40,-6,{id:'toros',n:'Plaza de toros',kind:'none',desc:'El abuelo de Paul, el viejo duque Paulus Atreides, murió luchando contra un toro. Su retrato y la cabeza del toro viajan con la familia.'})
  ]},
 {id:'giedi',n:'Giedi Prime',st:'oph36',owner:'harkonnen',ownerTxt:'Casa Harkonnen',ord:0,count:3,type:'industrial',link:'Giedi_Prime',main:1,
  does:'Industria pesada, esclavos y fábricas. Su gran riqueza salía de controlar la especia de Arrakis.',
  desc:'Mundo gris, contaminado y opresivo, gobernado con miedo por el Barón Vladimir Harkonnen, enemigo mortal de los Atreides.',
  sites:[
   W(22,4,{id:'fortaleza',n:'Fortaleza Harkonnen',kind:'castle',dark:1,court:1,desc:'El centro del poder Harkonnen. Aquí el Barón planea la trampa contra los Atreides.',in:[['Barón Vladimir Harkonnen','Siridar-Barón, jefe de la Casa'],['Piter de Vries','Mentat "retorcido", sin escrúpulos'],['Feyd-Rautha','Sobrino y heredero (na-barón)'],['Glossu Rabban','Sobrino, "la Bestia"'],['Iakin Nefud','Capitán de la guardia']]}),
   W(16,30,{id:'arena',n:'Arena de gladiadores',kind:'none',desc:'Feyd-Rautha pelea aquí contra esclavos para lucirse ante la familia.'}),
   W(-12,-40,{id:'industria',n:'Zonas industriales',kind:'city',dark:1,desc:'Fábricas y humo hasta el horizonte. Por eso de noche el planeta brilla en naranja.'})
  ]},
 {id:'kaitain',n:'Kaitain',st:'alres',owner:'corrino',ownerTxt:'Casa Corrino (el Emperador)',ord:0,count:4,type:'ocean',link:'Kaitain',main:1,clouds:1,lights:[255,214,120],
  pal:{sea:.5,d1:[18,48,108],d2:[48,118,178],l1:[92,148,72],l2:[204,184,112]},
  does:'La capital política del Imperio: la corte imperial, las ceremonias y las grandes decisiones.',
  desc:'Sede del Trono del León Dorado, desde donde el Emperador reparte los planetas como feudos entre las Casas.',
  sites:[
   W(26,0,{id:'palacio',n:'Palacio Imperial',kind:'castle',gold:1,court:1,desc:'El trono del Emperador Padishah, tallado en cuarzo de Hagal. Aquí se deciden los feudos, las guerras y los castigos.',in:[['Shaddam IV','Emperador Padishah, Casa Corrino'],['Conde Hasimir Fenring','Amigo, consejero y asesino del Emperador'],['Dama Margot Fenring','Esposa del Conde, Bene Gesserit'],['R. M. Gaius Helen Mohiam','Decidora de Verdad del Emperador'],['Princesa Irulan','Hija mayor del Emperador'],['Bashar Sardaukar','Oficial de la guardia de élite']]}),
   W(8,40,{id:'ciudad',n:'Ciudad imperial',kind:'city',gold:1,desc:'Capital ceremonial llena de cortesanos, enviados de las Casas y funcionarios del Imperio.'})
  ]},
 {id:'salusa',n:'Salusa Secundus',st:'gwai',owner:'corrino',ownerTxt:'Casa Corrino',ord:3,count:5,type:'scorched',link:'Salusa_Secundus',
  does:'Prisión imperial y, en secreto, el lugar donde se forman los Sardaukar. Aquí también crece la planta del hilo shiga.',
  desc:'Antiguo hogar de los Corrino, hoy un mundo arruinado y hostil. Los prisioneros que sobreviven a su clima salen durísimos.',
  sites:[
   W(-18,4,{id:'prision',n:'Campos de prisión',kind:'none',desc:'Un clima brutal donde muchos prisioneros mueren. Los que aguantan son reclutados.'}),
   W(12,36,{id:'sardaukar',n:'Campos Sardaukar',kind:'city',dark:1,court:1,desc:'De los sobrevivientes salen los Sardaukar, el ejército de élite del Emperador. Es uno de sus secretos mejor guardados.',in:[['Burseg','General Sardaukar'],['Bashar','Oficial apenas por encima de coronel'],['Soldados Sardaukar','Entrenados desde niños en condiciones extremas']]})
  ]},
 {id:'wallach',n:'Wallach IX',st:'laou',owner:'bg',ownerTxt:'Bene Gesserit',ord:9,count:9,type:'cold',link:'Wallach_IX',
  does:'La Escuela Madre de las Bene Gesserit: entrenan mente y cuerpo, y llevan un programa genético de muchos siglos.',
  desc:'Mundo frío y austero. De aquí salieron Jessica y la Reverenda Madre Mohiam.',
  sites:[W(10,0,{id:'escuela',n:'Escuela Madre',kind:'castle',court:1,desc:'Donde se entrenan las hermanas desde niñas. Aprenden la Voz, el control total del cuerpo y a leer a la gente.',in:[['Reverenda Madre Superiora','La de más rango en la orden'],['Reverendas Madres','Hermanas que sobrevivieron a la prueba de la especia'],['Hermanas','Bene Gesserit formadas'],['Acólitas','Aprendices']]})]},
 {id:'junction',n:'Junction',st:'jstar',owner:'guild',ownerTxt:'Cofradía Espacial',ord:0,count:3,type:'guild',link:'Junction',lights:[90,230,215],
  does:'En las precuelas, la gran base de la Cofradía: aquí se forman los Navegantes y se construyen cruceros.',
  desc:'La Cofradía tiene el monopolio de los viajes espaciales y de la banca entre planetas. Ni el Emperador puede viajar sin ella.',
  sites:[W(6,0,{id:'navegantes',n:'Escuela de Navegantes',kind:'city',court:1,desc:'Los Navegantes viven en tanques llenos de gas de especia. La especia los cambia: pueden ver rutas seguras y plegar el espacio.',in:[['Navegante','Pilota los cruceros plegando el espacio'],['Representantes de la Cofradía','Negocian con Casas y Emperador'],['Banqueros de la Cofradía','Cobran cada viaje y cada transporte']]})]},
 {id:'ix',n:'Ix',st:'muboo',owner:'ix',ownerTxt:'Casa Vernius (en las precuelas)',ord:9,count:9,type:'tech',link:'Ix',lights:[170,210,255],
  does:'Máquinas y tecnología. Después de la prohibición de las máquinas pensantes, Ix fabrica lo que está justo al límite de lo permitido.',
  desc:'Su nombre significa "nueve": es el noveno planeta de su sol.',
  sites:[W(0,0,{id:'fabricas',n:'Fábricas de Ix',kind:'city',desc:'Talleres que producen naves, armas y aparatos como los proyectores sólidos.'})]},
 {id:'richese',n:'Richese',st:'eri40',owner:'richese',ownerTxt:'Casa Richese',ord:4,count:5,type:'ocean',link:'Richese',lights:[230,235,255],
  pal:{sea:.5,d1:[34,52,74],d2:[86,108,130],l1:[146,148,158],l2:[210,210,222]},
  does:'Tecnología y miniaturización. Es el gran rival de Ix.',desc:'Un mundo de cultura mecánica, como Ix.',
  sites:[W(10,0,{id:'talleres',n:'Talleres de Richese',kind:'city',desc:'Aquí se fabrican aparatos diminutos y precisos.'})]},
 {id:'tleilax',n:'Tleilax',st:'thalim',owner:'tleilax',ownerTxt:'Bene Tleilax',ord:1,count:1,type:'ocean',link:'Tleilax',
  pal:{sea:.45,d1:[38,56,36],d2:[70,92,58],l1:[98,108,52],l2:[146,124,72]},
  does:'Ingeniería genética. Forman Mentats "retorcidos" (sin escrúpulos), del mismo tipo que Piter de Vries.',
  desc:'Es el único planeta de su estrella. Los tleilaxu son despreciados, pero todos les compran.',
  sites:[W(4,0,{id:'tanques',n:'Laboratorios tleilaxu',kind:'city',desc:'Aquí se crean seres a la carta. Nadie de fuera entra.'})]},
 {id:'ecaz',n:'Ecaz',st:'acenb',owner:'ecaz',ownerTxt:'Casa Ecaz',ord:4,count:5,type:'ocean',link:'Ecaz',clouds:1,
  pal:{sea:.35,d1:[18,58,68],d2:[38,92,100],l1:[28,88,48],l2:[72,132,70]},
  does:'El paraíso de los escultores: aquí crece la madera niebla, que se moldea solo con el pensamiento. También produce varias drogas.',
  desc:'Planeta de bosques húmedos y niebla.',
  sites:[W(6,0,{id:'bosques',n:'Bosques de niebla',kind:'field',desc:'Donde crece la madera niebla.'})]},
 {id:'ginaz',n:'Ginaz',st:'gstar',owner:'ginaz',ownerTxt:'Casa Ginaz',ord:0,count:3,type:'ocean',link:'House_Ginaz',clouds:1,
  pal:{sea:.68,d1:[10,70,112],d2:[40,172,192],l1:[214,202,150],l2:[90,150,80]},
  does:'La escuela de los Maestros de Espada. Duncan Idaho es uno de ellos.',
  desc:'Casa aliada de los Atreides, derrotada en la Guerra de los Asesinos contra Grumman. En las precuelas es un mundo de océanos con archipiélagos.',
  sites:[W(-6,0,{id:'espadas',n:'Escuela de Maestros de Espada',kind:'castle',desc:'Los mejores espadachines del Imperio se forman aquí durante años.'})]},
 {id:'chusuk',n:'Chusuk',st:'tshal',owner:'neutral',ownerTxt:'No se dice qué Casa lo gobierna',ord:4,count:5,type:'ocean',link:'Chusuk',
  pal:{sea:.5,d1:[20,54,90],d2:[50,110,150],l1:[110,140,80],l2:[170,160,110]},
  does:'El "Planeta de la Música": famoso por la calidad de sus instrumentos, como el baliset, el que toca Gurney Halleck.',desc:'Cuarto planeta de Theta Shalish.',sites:[]},
 {id:'hagal',n:'Hagal',st:'tshao',owner:'neutral',ownerTxt:'Agotado y casi abandonado',ord:2,count:4,type:'mined',link:'Hagal',
  does:'El "Planeta Joya". Lo exprimieron con minería hasta agotarlo en tiempos de Shaddam I. Del cuarzo de Hagal se talló el Trono del León Dorado.',desc:'Un mundo vaciado: lo que valía ya se lo llevaron.',sites:[]},
 {id:'gamont',n:'Gamont',st:'psidra',owner:'neutral',ownerTxt:'No se dice qué Casa lo gobierna',ord:3,count:4,type:'ocean',link:'Gamont',
  pal:{sea:.45,d1:[30,40,90],d2:[70,90,160],l1:[150,110,120],l2:[200,170,140]},
  does:'Famoso por su cultura de placeres y lujos.',desc:'Tercer planeta de Niushe, el nombre chino de la estrella real Psi Draconis.',sites:[]},
 {id:'bela',n:'Bela Tegeuse',st:'kuen',owner:'neutral',ownerTxt:'—',ord:5,count:6,type:'cold',link:'Bela_Tegeuse',
  does:'Tercera parada de la migración forzada de los Zensunni, los antepasados de los Fremen.',desc:'Quinto planeta de Kuentsing.',sites:[]},
 {id:'poritrin',n:'Poritrin',st:'ealan',owner:'neutral',ownerTxt:'—',ord:3,count:4,type:'ocean',link:'Poritrin',
  pal:{sea:.5,d1:[20,50,80],d2:[50,100,140],l1:[120,130,70],l2:[180,160,100]},
  does:'Muchos Zensunni lo consideraban su planeta de origen, antes del largo viaje que terminó en Arrakis.',desc:'Tercer planeta de Epsilon Alangue.',sites:[]},
 {id:'sikun',n:'Sikun',st:'oph70',owner:'neutral',ownerTxt:'—',ord:2,count:4,type:'ocean',link:'Sikun',
  pal:{sea:.4,d1:[20,60,60],d2:[40,100,96],l1:[50,110,60],l2:[120,150,90]},
  does:'Hogar del akarso, una planta de hojas con rayas verdes y blancas.',desc:'Gira alrededor de 70 Ophiuchi A, una estrella real a unos 17 años luz de la Tierra.',sites:[]},
 {id:'kaising',n:'III Delta Kaising',st:'dkai',owner:'neutral',ownerTxt:'—',ord:3,count:4,type:'scorched',link:'Shigawire',
  does:'Uno de los dos únicos lugares donde crece la planta del hilo shiga, un alambre metálico finísimo y resistentísimo (el otro es Salusa Secundus).',desc:'Tercer planeta de Delta Kaising.',sites:[]},
 {id:'corrin',n:'Corrin',st:'sigdra',owner:'corrino',ownerTxt:'Lugar histórico',ord:2,count:3,type:'scorched',link:'Corrin',
  does:'Aquí ocurrió la Batalla de Corrin: la Casa de Salusa Secundus ganó y desde entonces se llama Casa Corrino.',desc:'Cerca de Sigma Draconis, una estrella real a unos 19 años luz.',sites:[]},
 {id:'tierra',n:'La Tierra',st:'sol',owner:'earth',ownerTxt:'Nuestro planeta',ord:3,count:3,type:'earth',link:'Earth',clouds:1,moons:1,
  pal:{sea:.55,d1:[10,30,80],d2:[30,90,150],l1:[70,110,50],l2:[180,160,110]},
  does:'De aquí salió la humanidad. La historia de Dune ocurre unos 20.000 años en nuestro futuro.',desc:'Todas las estrellas reales de Dune se pueden ubicar desde aquí: el libro las nombra como las vemos desde la Tierra.',sites:[]}
];
const GHOSTS=[{n:'Harmonthep',st:'dpav',k:4,txt:'ya no existe'}];
const ROLES=[['Jefe de la Casa','Duque, conde, barón… manda en todo y responde ante el Emperador.'],['Heredero','El hijo que tomará el mando.'],['Concubina o esposa','A menudo una Bene Gesserit: consejera y ojos de la orden.'],['Mentat','Computadora humana: calcula, analiza, aconseja.'],['Maestro de Armas','Entrena a las tropas y pelea en primera línea.'],['Maestro de Asesinos','Seguridad, espías y venenos.'],['Médico Suk','Doctor de la escuela más prestigiosa del Imperio.']];
const LEVELS=[{k:'Casa',s:'la corte'},{k:'Lugar',s:'ciudades y regiones'},{k:'Planeta',s:'el feudo'},{k:'Sistema',s:'su estrella'},{k:'Imperio',s:'alrededor de la Tierra'},{k:'Galaxia',s:'la Vía Láctea'},{k:'Grupo Local',s:'galaxias vecinas'},{k:'Universo',s:'todo lo observable'}];
const BOOK=[
 ['especia','Especia (melange)','Cosas y sustancias',['arrakis'],'La sustancia más valiosa del universo. Solo existe en Arrakis. Alarga la vida (por eso la llaman "especia geriátrica"), expande la conciencia y es muy adictiva. Quien la consume mucho tiempo termina con los ojos completamente azules, "azul sobre azul": los ojos de Ibad.|Sin especia no hay Navegantes, y sin Navegantes no hay viajes entre estrellas. Por eso quien controla Arrakis controla el Imperio. Si buscas una "fuente de la eterna juventud" en Dune, es esta.'],
 ['gusano','Gusano de arena (Shai-Hulud)','Lugares y criaturas',['arrakis'],'Criaturas gigantes de cientos de metros que viven bajo la arena de Arrakis. Atacan cualquier vibración rítmica, como pasos o máquinas. Los Fremen los llaman Shai-Hulud, "el viejo del desierto", y los veneran.|Están ligados de alguna forma a la especia: donde hay gusanos, hay especia.'],
 ['destilador','Traje destilador','Cosas y sustancias',['arrakis'],'Traje que recicla el sudor, la orina y la humedad del aliento para convertirlos en agua potable. Bien ajustado, un Fremen pierde apenas un dedal de agua al día. En Arrakis, sin él, el desierto te seca en horas.'],
 ['sietch','Sietch','Lugares y criaturas',['arrakis'],'Comunidad Fremen escondida en cuevas dentro de la roca. Allí guardan su agua, crían a sus hijos y planean. Cada sietch lo dirige un Naib. Sietch Tabr, el de Stilgar, es uno de ellos.'],
 ['naib','Naib','Gente y cargos',['arrakis'],'Líder de un sietch Fremen. Lo eligen por su fuerza y su sabiduría, y lo pueden desafiar a duelo.'],
 ['fremen','Fremen','Poderes',['arrakis'],'El pueblo del desierto de Arrakis. Descienden de los Zensunni, un pueblo que vagó de planeta en planeta durante siglos hasta llegar a Arrakis. El Imperio los ve como nómadas sin importancia; son mucho más numerosos y peligrosos de lo que creen.'],
 ['crys','Cuchillo crys','Cosas y sustancias',['arrakis'],'Cuchillo sagrado de los Fremen, hecho del diente de un gusano de arena. Para los Fremen, sacarlo de su funda es una promesa: debe derramar sangre.'],
 ['muralla','Muralla Escudo','Lugares y criaturas',['arrakis'],'Cordillera que protege las ciudades del norte de Arrakis de las tormentas y de los gusanos, que no pueden cruzar la roca.'],
 ['tormenta','Tormentas de Arrakis','Lugares y criaturas',['arrakis'],'Las tormentas de Arrakis alcanzan velocidades terribles y cargan arena capaz de arrancar la carne de los huesos.'],
 ['muaddib','Muad\'Dib','Lugares y criaturas',['arrakis'],'Ratón del desierto de Arrakis, admirado por los Fremen porque sabe sobrevivir. Su silueta se ve en una de las lunas del planeta.'],
 ['ornitoptero','Ornitóptero','Cosas y sustancias',['arrakis'],'Aeronave que vuela batiendo alas, como un pájaro o un insecto. Es el transporte aéreo más común en Arrakis.'],
 ['cosechadora','Cosechadora y ala-transporte','Cosas y sustancias',['arrakis'],'La cosechadora recoge la especia de la arena. Siempre trabaja con un ala-transporte que la levanta si se acerca un gusano. Si el ala no llega, se pierde la máquina y su gente.'],
 ['escudo','Escudo Holtzman','Cosas y sustancias',[],'Campo de energía que frena todo lo que se mueve rápido, como balas o golpes. Por eso en Dune se pelea con cuchillos, despacio: la hoja debe entrar lenta. Si un rayo láser toca un escudo, hay una explosión parecida a una atómica. En Arrakis los escudos atraen a los gusanos.'],
 ['gomjabbar','Gom jabbar','Cosas y sustancias',['caladan'],'Aguja envenenada que una Bene Gesserit pone en el cuello de alguien durante una prueba: si retira la mano de la caja del dolor, muere. Sirve para saber si alguien es "humano", es decir, si controla sus instintos.'],
 ['pundi','Arroz pundi','Cosas y sustancias',['caladan'],'La gran exportación de Caladan.'],
 ['mentat','Mentat','Gente y cargos',[],'Una computadora humana. Como las máquinas pensantes están prohibidas, ciertas personas se entrenan para calcular, recordar y analizar como una máquina. Thufir Hawat (Atreides) y Piter de Vries (Harkonnen) son Mentats.'],
 ['butleriana','Yihad Butleriana','Ideas y costumbres',[],'Una guerra de hace miles de años contra las máquinas pensantes. Después de ganarla, la humanidad prohibió construir máquinas que imiten la mente humana. Por eso existen los Mentats, las Bene Gesserit y los Navegantes: humanos que hacen lo que antes hacían las máquinas.'],
 ['bg','Bene Gesserit','Poderes',['wallach'],'Orden de mujeres entrenadas en el control total del cuerpo y la mente. Leen a las personas, manejan la Voz y llevan un programa genético secreto de siglos, cruzando linajes nobles. Su escuela está en Wallach IX.'],
 ['voz','La Voz','Ideas y costumbres',['wallach'],'Técnica Bene Gesserit: con el tono justo, pueden obligar a otra persona a obedecer una orden.'],
 ['rm','Reverenda Madre','Gente y cargos',['wallach','arrakis'],'Una Bene Gesserit que sobrevivió a una peligrosa prueba con una droga de especia y ganó acceso a recuerdos de sus antepasadas. Los Fremen también tienen sus propias Reverendas Madres.'],
 ['kh','Kwisatz Haderach','Ideas y costumbres',['wallach'],'La meta del programa genético Bene Gesserit: un hombre capaz de ver lo que ellas no pueden ver.'],
 ['decidora','Decidora de Verdad','Gente y cargos',['kaitain'],'Reverenda Madre que puede saber si alguien miente. El Emperador tiene una a su lado: Mohiam.'],
 ['sardaukar','Sardaukar','Poderes',['salusa'],'Los soldados de élite del Emperador. Se forman en las condiciones terribles de Salusa Secundus. Nadie quería enfrentarlos.'],
 ['bashar','Bashar y Burseg','Gente y cargos',['salusa'],'Rangos Sardaukar. Un Bashar está apenas por encima de un coronel; un Burseg es un general.'],
 ['cofradia','Cofradía Espacial','Poderes',['junction'],'Tiene el monopolio de los viajes entre estrellas y de la banca entre planetas. Ninguna Casa ni el Emperador pueden moverse sin ella. Depende totalmente de la especia.'],
 ['navegante','Navegante','Gente y cargos',['junction'],'Piloto de la Cofradía. Vive en un tanque lleno de gas de especia que lo ha transformado. Gracias a eso ve un camino seguro a través del espacio plegado.'],
 ['crucero','Crucero (Heighliner)','Cosas y sustancias',['junction','arrakis'],'Los cilindros gigantes de la Cofradía. Las naves de las Casas entran en su bodega y el crucero las lleva a otro sistema estelar plegando el espacio: el salto es casi instantáneo, aunque estén a cientos de años luz.'],
 ['choam','CHOAM','Poderes',[],'La gran compañía que controla el comercio del Imperio. Tener acciones y cargos en la CHOAM es tener riqueza e influencia; el Emperador y las Grandes Casas son sus dueños.'],
 ['landsraad','Landsraad','Poderes',[],'La asamblea de todas las Grandes Casas. Por separado son débiles frente al Emperador; unidas podrían enfrentarlo.'],
 ['casas','Casas Mayores y Menores','Gente y cargos',[],'Las Casas Mayores (o Grandes Casas) tienen planetas enteros como feudo y voto en el Landsraad. Las Casas Menores son familias con negocios dentro de un solo planeta.'],
 ['siridar','Siridar y feudo','Gente y cargos',[],'Un feudo es un planeta que el Emperador entrega a una Casa para que lo gobierne. El gobernador de un planeta es el siridar. Por eso al Barón Harkonnen le dicen "siridar-barón".'],
 ['titulos','Títulos de nobleza','Gente y cargos',[],'De mayor a menor: archiduque, duque, conde, vizconde y barón. Por encima de todos, el Emperador Padishah.'],
 ['trono','Trono del León Dorado','Cosas y sustancias',['kaitain','hagal'],'El trono del Emperador, tallado en una sola pieza de cuarzo de Hagal.'],
 ['convencion','Gran Convención','Ideas y costumbres',[],'Las reglas que mantienen la paz entre las Casas. Entre otras cosas, prohíbe usar armas atómicas contra personas.'],
 ['kanly','Kanly','Ideas y costumbres',['giedi','caladan'],'Una vendetta formal entre Casas, con reglas estrictas. Atreides y Harkonnen están en kanly desde hace generaciones.'],
 ['suk','Médico Suk','Gente y cargos',[],'Doctor de la escuela Suk, la más prestigiosa del Imperio. Su condicionamiento imperial está pensado para que nunca dañen a un paciente.'],
 ['ginaz','Maestros de Espada de Ginaz','Gente y cargos',['ginaz'],'Los mejores espadachines del Imperio, formados en Ginaz. Duncan Idaho es uno de ellos.'],
 ['tleilaxu','Bene Tleilax','Poderes',['tleilax'],'Pueblo de genetistas de Tleilax. Fabrican lo que nadie más se atreve, como Mentats "retorcidos" sin escrúpulos.'],
 ['ix','Ix','Lugares y criaturas',['ix'],'Planeta de tecnología, el noveno de su sol. Fabrica máquinas justo al límite de lo que permite la prohibición.'],
 ['niebla','Madera niebla','Cosas y sustancias',['ecaz'],'Planta de Ecaz que puede moldearse en vivo solo con el pensamiento humano. Por eso Ecaz es el paraíso de los escultores.'],
 ['hagal','Cuarzo de Hagal','Cosas y sustancias',['hagal'],'Las joyas y el cuarzo del "Planeta Joya". Lo explotaron tanto que quedó agotado.'],
 ['shiga','Hilo shiga','Cosas y sustancias',['salusa','kaising'],'Alambre metálico finísimo y resistentísimo que sale de una planta trepadora. Solo crece en Salusa Secundus y en III Delta Kaising.'],
 ['akarso','Akarso','Cosas y sustancias',['sikun'],'Planta de Sikun con hojas casi rectangulares a rayas verdes y blancas.'],
 ['baliset','Baliset','Cosas y sustancias',['chusuk'],'Instrumento de cuerdas. Chusuk es famoso por fabricar los mejores.'],
 ['zensunni','Zensunni','Poderes',['poritrin','bela','arrakis'],'Pueblo errante que fue obligado a migrar de planeta en planeta: Poritrin, Bela Tegeuse, Harmonthep y otros, hasta terminar en Arrakis. Sus descendientes son los Fremen.'],
 ['tupile','Tupile','Lugares y criaturas',[],'El planeta "santuario" donde se refugian las Casas derrotadas del Imperio. Solo la Cofradía sabe dónde está. Por eso no aparece en este mapa: nadie más conoce su ubicación.'],
 ['harmonthep','Harmonthep','Lugares y criaturas',['caladan'],'Planeta de Delta Pavonis, la misma estrella de Caladan, que ya no existe. Fue una de las paradas de la migración Zensunni.'],
 ['trampa','Trampa de viento','Cosas y sustancias',['arrakis'],'Torre o estructura que atrapa la poca humedad del aire de Arrakis y la convierte en agua. En las ciudades son vitales.'],
 ['globos','Globos de luz','Cosas y sustancias',['arrakis'],'Lámparas que flotan solas gracias a los suspensores. Iluminan calles y habitaciones en todo el Imperio.'],
 ['aguadores','Aguadores','Gente y cargos',['arrakis'],'Vendedores de agua que recorren las calles de Arrakeen. En Arrakis el agua es la verdadera moneda.'],
 ['anyoluz','Año luz','Ideas y costumbres',['tierra'],'La distancia que recorre la luz en un año: unos 9,5 billones de kilómetros. Canopo, la estrella de Arrakis, está a unos 310 años luz de la Tierra. La luz que vemos hoy de ella salió hace 310 años.']
];


// ===== CIUDAD DE ARRAKEEN =====
// ================= CIUDAD DE ARRAKEEN (generada por código) =================
// Unidades en km. Ejes locales del lugar: x = este-oeste, z = sur (+) / norte (-), y = arriba.
// La Residencia está en (0,0), al pie de la Muralla Escudo (z negativa).
const CITY={R0:3.6,cx:0,cz:2.4,ground:[-4.4,4.4,-1.0,7.8]};
const CITY_D=[
 ['La Residencia',0,0,.25,'El palacio del gobernador, al pie de la Muralla Escudo. Tiene un invernadero con plantas de mundos húmedos: un lujo enorme en Arrakis.'],
 ['Campo de aterrizaje',2.5,3.8,1.4,'Aquí bajan las fragatas desde el crucero en órbita y despegan los ornitópteros.'],
 ['Mercado',-1.2,2.2,.6,'Puestos de comerciantes. Por las calles pasan los aguadores vendiendo agua.'],
 ['Barrios de adobe',-2.2,4.6,1.2,'Casas bajas de muros gruesos y ventanas pequeñas para guardar la humedad y aguantar el calor.'],
 ['Trampas de viento',1.3,1.1,.7,'Torres que atrapan la humedad del aire para sacar agua.'],
 ['Muralla Escudo',0,-2.8,3,'La cordillera que protege la ciudad de las tormentas y de los gusanos.']
];
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const warp=(x,z)=>[x+.07*Math.sin(z*1.9+1)+.035*Math.sin(z*4.3),z+.07*Math.sin(x*1.6)+.035*Math.sin(x*3.7+2)];
function cityInside(x,z){const a=Math.atan2(z-CITY.cz,x-CITY.cx),r=Math.hypot(x-CITY.cx,z-CITY.cz);return z>-.95&&r<CITY.R0*(.82+.3*vn(Math.cos(a)*1.7+5,Math.sin(a)*1.7,1.3));}
const zone=(x,z)=>{if(Math.abs(x)<.42&&z>-.9&&z<.42)return 'res';if(x>1.55&&x<3.45&&z>2.95&&z<4.65)return 'field';if(Math.hypot(x+1.2,z-2.2)<.2)return 'market';if(Math.hypot(x,z-.75)<.13)return 'plaza';return '';};
function valleyH(x,z){
 const fl=(x>-4.8&&x<4.8&&z>-1.1&&z<7.9)?1:0;
 let h=0;
 if(z<-1.05){const k=clamp((-1.05-z)/2.2,0,1),k2=clamp((z+9.5)/3.5,0,1),fx=1-clamp((Math.abs(x)-8)/3.5,0,1),kk=k*k*(3-2*k)*k2*k2*(3-2*k2)*fx;h=1.35*kk*(.7+.6*fbm(x*.35+4,1,z*.35,3))+.12*fbm(x*2.4,z*2.4,3,3)*kk;}
 else if(!fl){const r=1-Math.abs(vn(x*1.1+z*.5,z*.3,7)*2-1);h=.06*r*r+.03*fbm(x*.8,z*.8,1,3);}
 const e=Math.max(Math.abs(x)/13,(z-3)/11,(3-z)/14);if(e>.82)h-= (e-.82)*3;
 return h;}
function buildCity(s,g){
 const rnd2=mulberry(1977);const cg=new THREE.Group();g.add(cg);s.city=cg;
 // terreno del valle con la Muralla Escudo
 const vg=new THREE.PlaneGeometry(28,28,280,280);vg.rotateX(-Math.PI/2);vg.translate(0,0,3);
 const pa=vg.attributes.position,vc=new Float32Array(pa.count*3);
 for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i),h=valleyH(x,z);pa.setY(i,h);
  const rock=clamp((h-.12)/.5,0,1),n=fbm(x*3,z*3,9,2);let c=mix([214,168,110],[236,196,140],n);c=mix(c,[122,86,62],rock*.9);vc[i*3]=c[0]/255;vc[i*3+1]=c[1]/255;vc[i*3+2]=c[2]/255;}
 vg.setAttribute('color',new THREE.BufferAttribute(vc,3));vg.computeVertexNormals();
 cg.add(new THREE.Mesh(vg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.97})));
 // trazado de calles: divisiones sucesivas de un rectángulo
 const streets=[],blocks=[];
 (function split(x0,z0,x1,z1,d){const w=x1-x0,h=z1-z0;if(Math.max(w,h)<.2||d>11){blocks.push([x0,z0,x1,z1]);return;}
  const vert=w>h*(.8+rnd2()*.4),t=.35+rnd2()*.3,sw=d<2?.034:d<4?.018:d<6?.01:.0055;
  if(vert){const xs=x0+w*t;streets.push([xs,z0,xs,z1,sw]);split(x0,z0,xs-sw/2,z1,d+1);split(xs+sw/2,z0,x1,z1,d+1);}
  else{const zs=z0+h*t;streets.push([x0,zs,x1,zs,sw]);split(x0,z0,x1,zs-sw/2,d+1);split(x0,zs+sw/2,x1,z1,d+1);}})(-4.3,-.95,4.3,7.7,0);
 // suelo de la ciudad pintado (calles, manzanas, plazas)
 const [gx0,gx1,gz0,gz1]=CITY.ground,GW=gx1-gx0,GH=gz1-gz0,S=touch?2048:4096,ppk=S/Math.max(GW,GH);
 const cvs=document.createElement('canvas');cvs.width=cvs.height=S;const c2=cvs.getContext('2d');
 const X=x=>(x-gx0)*ppk,Z=z=>(z-gz0)*ppk,WP=(x,z)=>{const p=warp(x,z);return [X(p[0]),Z(p[1])];};
 c2.beginPath();for(let i=0;i<=240;i++){const a=i/240*Math.PI*2;let lo=0,hi=6;for(let k=0;k<18;k++){const m=(lo+hi)/2;cityInside(CITY.cx+Math.cos(a)*m,CITY.cz+Math.sin(a)*m)?lo=m:hi=m;}const p=WP(CITY.cx+Math.cos(a)*lo,CITY.cz+Math.sin(a)*lo);i?c2.lineTo(p[0],p[1]):c2.moveTo(p[0],p[1]);}
 c2.closePath();c2.save();c2.clip();c2.fillStyle='#d3ab76';c2.fillRect(0,0,S,S);
 c2.fillStyle='#c1965f';for(const b of blocks){c2.beginPath();[[b[0],b[1]],[b[2],b[1]],[b[2],b[3]],[b[0],b[3]]].forEach((q,i)=>{const p=WP(q[0],q[1]);i?c2.lineTo(p[0],p[1]):c2.moveTo(p[0],p[1]);});c2.fill();}
 c2.lineCap='round';for(const st of streets){c2.strokeStyle=st[4]>.02?'#ecd3a6':'#e3c697';c2.lineWidth=Math.max(1.2,st[4]*ppk);c2.beginPath();for(let i=0;i<=24;i++){const t=i/24,p=WP(st[0]+(st[2]-st[0])*t,st[1]+(st[3]-st[1])*t);i?c2.lineTo(p[0],p[1]):c2.moveTo(p[0],p[1]);}c2.stroke();}
 const circ=(x,z,r,col)=>{const p=WP(x,z);c2.fillStyle=col;c2.beginPath();c2.arc(p[0],p[1],r*ppk,0,Math.PI*2);c2.fill();};
 circ(-1.2,2.2,.2,'#e8cf9f');for(let i=0;i<60;i++){const a=rnd2()*6.28,r=rnd2()*.17,p=WP(-1.2+Math.cos(a)*r,2.2+Math.sin(a)*r);c2.fillStyle=['#a8452e','#2f6d7a','#c98a2a','#6a3f7a'][i%4];c2.fillRect(p[0],p[1],.008*ppk,.006*ppk);}
 circ(0,.75,.13,'#ead7b0');
 {const p=WP(1.55,2.95),q=WP(3.45,4.65);c2.fillStyle='#8f8b84';c2.fillRect(p[0],p[1],q[0]-p[0],q[1]-p[1]);c2.strokeStyle='#e9e2d0';c2.lineWidth=.004*ppk;for(let i=0;i<6;i++){const o=WP(1.85+(i%3)*.55,3.35+Math.floor(i/3)*.8);c2.beginPath();c2.arc(o[0],o[1],.13*ppk,0,Math.PI*2);c2.stroke();}}
 {const p=WP(-.42,-.9),q=WP(.42,.42);c2.fillStyle='#ddd0b8';c2.fillRect(p[0],p[1],q[0]-p[0],q[1]-p[1]);const r=WP(.12,-.2),r2=WP(.36,.2);c2.fillStyle='#4f7d45';c2.fillRect(r[0],r[1],r2[0]-r[0],r2[1]-r[1]);}
 c2.restore();
 const tex=new THREE.CanvasTexture(cvs);tex.anisotropy=8;
 const gp=new THREE.PlaneGeometry(GW,GH);gp.rotateX(-Math.PI/2);
 const gm=new THREE.Mesh(gp,new THREE.MeshStandardMaterial({map:tex,transparent:true,alphaTest:.5,roughness:1}));gm.position.set((gx0+gx1)/2,.0006,(gz0+gz1)/2);cg.add(gm);
 // casas: una sola malla con miles de copias
 const houses=[];
 for(const b of blocks){const bw=b[2]-b[0],bh=b[3]-b[1];const cxB=(b[0]+b[2])/2,czB=(b[1]+b[3])/2;const dc=Math.hypot(cxB,czB-1.6);const ls=dc<1.2?.024:dc<2.4?.028:.034;
  const nx=Math.max(1,Math.round(bw/ls)),nz=Math.max(1,Math.round(bh/ls)),lx=bw/nx,lz=bh/nz;
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=b[0]+(i+.5)*lx,z=b[1]+(j+.5)*lz;
   if(!cityInside(x,z)||zone(x,z))continue;if(rnd2()<.08)continue;
   const tall=rnd2()<.012;let h=.004+Math.floor(rnd2()*3)*.0035;if(dc<1.2)h+=rnd2()*.01;
   const w=tall?.008:lx*(.72+rnd2()*.22),d=tall?.008:lz*(.72+rnd2()*.22);if(tall)h=.03+rnd2()*.025;
   const p=warp(x,z),q=warp(x+.01,z);houses.push([p[0],p[1],w,h,d,Math.atan2(-(q[1]-p[1]),q[0]-p[0]),tall]);}}
 const hg=new THREE.BoxGeometry(1,1,1);hg.translate(0,.5,0);
 const im=new THREE.InstancedMesh(hg,new THREE.MeshStandardMaterial({roughness:.9}),houses.length);
 const m4=new THREE.Matrix4(),qq=new THREE.Quaternion(),col=new THREE.Color(),yA=V(0,1,0);
 houses.forEach((hh,i)=>{qq.setFromAxisAngle(yA,hh[5]);m4.compose(V(hh[0],0,hh[1]),qq,V(hh[2],hh[3],hh[4]));im.setMatrixAt(i,m4);
  col.setRGB(...(hh[6]?[.86,.84,.8]:mix([.80,.64,.45],[.93,.82,.64],rnd2()))).multiplyScalar(.92+rnd2()*.12);im.setColorAt(i,col);});
 im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;cg.add(im);s.houseCount=houses.length;
 // globos de luz flotando sobre las calles
 const gl=[];for(const st of streets){if(st[4]<.009)continue;const len=Math.hypot(st[2]-st[0],st[3]-st[1]),n=Math.floor(len/.05);
  for(let i=0;i<=n;i++){const t=i/Math.max(n,1),x=st[0]+(st[2]-st[0])*t,z=st[1]+(st[3]-st[1])*t;if(!cityInside(x,z))continue;const p=warp(x+(st[0]===st[2]?st[4]*.3:0),z+(st[1]===st[3]?st[4]*.3:0));gl.push(p[0],.008,p[1]);}}
 const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(gl,3));
 const glow=new THREE.Points(gg,new THREE.PointsMaterial({color:0xffd79a,size:3,sizeAttenuation:false,transparent:true,opacity:.9,depthWrite:false}));cg.add(glow);s.globeCount=gl.length/3;
 const gm2=new THREE.InstancedMesh(new THREE.SphereGeometry(.0012,10,8),new THREE.MeshBasicMaterial({color:0xffe2b0}),gl.length/3);
 for(let i=0;i<gl.length/3;i++){m4.makeTranslation(gl[i*3],gl[i*3+1],gl[i*3+2]);gm2.setMatrixAt(i,m4);}cg.add(gm2);
 // ornitópteros (estacionados y volando) y una fragata
 const thop=()=>{const o=new THREE.Group();const m=new THREE.MeshStandardMaterial({color:0x8a8478,metalness:.4,roughness:.5});
  const b=new THREE.Mesh(new THREE.BoxGeometry(.004,.003,.013),m);o.add(b);const wm=new THREE.MeshStandardMaterial({color:0xcfc6b4,metalness:.2,roughness:.6,side:THREE.DoubleSide});
  [[-1,-.002],[1,-.002],[-1,.003],[1,.003]].forEach(([sd,zz])=>{const w=new THREE.Mesh(new THREE.BoxGeometry(.012,.0003,.003),wm);w.position.set(sd*.008,.0015,zz);o.add(w);o.userData.w=(o.userData.w||[]).concat(w);});return o;};
 for(let i=0;i<18;i++){const o=thop();o.position.set(1.7+(i%6)*.3,.002,3.1+Math.floor(i/6)*.25+(i%2)*.06);o.rotation.y=rnd2()*6;cg.add(o);}
 s.thopsF=[];for(let i=0;i<8;i++){const o=thop();cg.add(o);s.thopsF.push({o,r:.6+rnd2()*2.6,h:.08+rnd2()*.35,sp:(.04+rnd2()*.05)*(i%2?1:-1),a:rnd2()*6.28,cx:rnd2()*1.6-.8,cz:2+rnd2()*1.6});}
 const fr=new THREE.Group();const fm=new THREE.MeshStandardMaterial({color:0xb8b2a6,metalness:.15,roughness:.5});
 const fc=new THREE.Mesh(new THREE.CylinderGeometry(.07,.08,.06,32),fm);fc.position.y=.03;fr.add(fc);const fd=new THREE.Mesh(new THREE.SphereGeometry(.07,32,16,0,Math.PI*2,0,Math.PI/2),fm);fd.position.y=.06;fr.add(fd);
 fr.position.set(2.5,0,4.25);cg.add(fr);
 // trampas de viento (torres altas)
 const tw=new THREE.MeshStandardMaterial({color:0xe6dccb,roughness:.7});
 for(let i=0;i<14;i++){const a=rnd2()*6.28,r=rnd2()*.6;const t=new THREE.Mesh(new THREE.CylinderGeometry(.006,.011,.07,10),tw);const p=warp(1.3+Math.cos(a)*r,1.1+Math.sin(a)*r);t.position.set(p[0],.035,p[1]);cg.add(t);}
}
function cityPos(s,x,y,z,out){return sitePos(s,out).add(tmp3.set(x,y,z).applyQuaternion(s.g.quaternion).applyQuaternion(s.pl.group.quaternion));}


// ===== MOTOR =====
// ================= ESCENA =================
const cv=$('c');
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,logarithmicDepthBuffer:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));
const S=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(55,1,1e-4,1e28);
S.add(new THREE.AmbientLight(0x6a5c4e,.42));
const sunL=new THREE.PointLight(0xfff2e0,1.1,0,0);S.add(sunL);

function eqDir(ra,dec){return V(...ecuatorialADireccion(ra,dec));}
function galDir(l,b){return V(...galacticaADireccion(l,b));}
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const SYS={};
Object.entries(STARS).forEach(([id,s])=>{
 s.id=id;const dir=s.real?eqDir(s.ra,s.dec):galDir(rnd()*360,(rnd()-.5)*50);
 s.W=id==='sol'?V(0,0,0):dir.multiplyScalar(s.dist*LY);
 s.R=s.rad*RS;s.g=new THREE.Group();S.add(s.g);s.planets=[];SYS[id]=s;
 s.g.add(new THREE.Mesh(new THREE.SphereGeometry(s.R,48,32),new THREE.MeshBasicMaterial({color:s.c})));
});
const SYSL=Object.values(SYS);
const GC_W=V(26000*LY,-65*LY,0),ORIGIN=V(0,0,0);

// ---- ruido ----
const PM=new Uint8Array(512);{let s=1337;const a=[...Array(256).keys()];for(let i=255;i>0;i--){s=(s*16807)%2147483647;const j=s%(i+1);const t=a[i];a[i]=a[j];a[j]=t;}for(let i=0;i<512;i++)PM[i]=a[i&255];}
function vn(x,y,z){
 const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),fx=x-X,fy=y-Y,fz=z-Z;
 const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz);
 const x0=X&255,x1=(X+1)&255,y0=Y&255,y1=(Y+1)&255,z0=Z&255,z1=(Z+1)&255;
 const a0=PM[x0],a1=PM[x1],h00=PM[a0+y0],h10=PM[a1+y0],h01=PM[a0+y1],h11=PM[a1+y1];
 const c000=PM[h00+z0],c100=PM[h10+z0],c010=PM[h01+z0],c110=PM[h11+z0],c001=PM[h00+z1],c101=PM[h10+z1],c011=PM[h01+z1],c111=PM[h11+z1];
 const l1=c000+(c100-c000)*u,l2=c010+(c110-c010)*u,l3=c001+(c101-c001)*u,l4=c011+(c111-c011)*u;
 const m1=l1+(l2-l1)*v,m2=l3+(l4-l3)*v;return (m1+(m2-m1)*w)/255;
}
function fbm(x,y,z,o){let a=.5,f=1,s=0,n=0;for(let i=0;i<o;i++){s+=a*vn(x*f,y*f,z*f);n+=a;a*=.5;f*=2.03;}return s/n;}
function landBias(pl,x,y,z){let b=0;for(const d of pl.sd){const dt=x*d.x+y*d.y+z*d.z;if(dt>.96)b+=.32*(dt-.96)/.04;}return Math.min(b,.32);}
const PAINT={
 desert(x,y,z,lat,o){const n=fbm(x*2.2+11,y*2.2,z*2.2,o);const r=fbm(x*3.4+3,y*3.4+7,z*3.4,o-1);
  const d=.5+.5*Math.sin(x*46+z*31+y*9+n*16);let c=mix([206,150,88],[240,200,138],d*.55+n*.45);
  if(r>.58)c=mix(c,[118,84,62],Math.min(1,(r-.58)*5));const p=Math.abs(lat);if(p>76)c=mix(c,[238,232,220],Math.min(1,(p-76)/5));return c;},
 ocean(x,y,z,lat,o,pl){const P=pl.pal,h=fbm(x*1.8+5,y*1.8,z*1.8,o+1)+landBias(pl,x,y,z);let c;
  if(h>P.sea){const k=(h-P.sea)/(1-P.sea);c=mix(P.l1,P.l2,Math.min(1,k*2.4));}else{const k=h/P.sea;c=mix(P.d1,P.d2,k*k*k);}
  const p=Math.abs(lat);if(p>74)c=mix(c,[236,240,246],Math.min(1,(p-74)/6));return c;},
 industrial(x,y,z,lat,o){const n=fbm(x*2+2,y*2,z*2,o);const r=fbm(x*6,y*6+3,z*6,3);let c=mix([34,32,36],[96,86,78],n);if(r>.6)c=mix(c,[70,50,40],.6);return c;},
 scorched(x,y,z,lat,o){const n=fbm(x*2.4,y*2.4+4,z*2.4,o);const r=fbm(x*5+9,y*5,z*5,3);let c=mix([86,38,28],[176,96,62],n);if(r>.64)c=mix(c,[44,26,26],Math.min(1,(r-.64)*6));return c;},
 cold(x,y,z,lat,o){const n=fbm(x*2.2+1,y*2.2,z*2.2,o);const r=fbm(x*3+5,y*3,z*3,4);let c=mix([168,186,206],[238,242,250],n);if(r>.58)c=mix(c,[84,94,112],Math.min(1,(r-.58)*4));return c;},
 tech(x,y,z,lat,o){const h=fbm(x*1.8+2,y*1.8,z*1.8,o);return h>.42?mix([54,84,64],[112,122,100],(h-.42)*2):mix([26,44,64],[40,66,90],h/.42);},
 guild(x,y,z,lat,o){const n=fbm(x*2+4,y*2,z*2,o);const g=Math.abs(Math.sin(x*60))<.04||Math.abs(Math.sin(z*60))<.04;let c=mix([128,120,104],[188,178,158],n);if(g&&n>.5)c=mix(c,[60,70,70],.5);return c;},
 mined(x,y,z,lat,o){const n=fbm(x*2.6+8,y*2.6,z*2.6,o);const r=fbm(x*9,y*9,z*9+2,3);let c=mix([104,100,98],[176,170,166],n);if(r>.6)c=mix(c,[38,36,40],Math.min(1,(r-.6)*5));if(vn(x*30,y*30,z*30)>.8)c=mix(c,[200,220,235],.5);return c;},
 earth(x,y,z,lat,o,pl){return PAINT.ocean(x,y,z,lat,o,pl);}
};
const LIGHTS={industrial:(x,y,z)=>{const d=fbm(x*3,y*3+2,z*3,3);return d>.47&&vn(x*140,y*140,z*140)>.62?1:0;},dense:(x,y,z)=>{const d=fbm(x*3+6,y*3,z*3,3);return d>.6&&vn(x*160,y*160,z*160)>.72?1:0;}};
function latLon(lat,lon){const th=(90-lat)*DEG,ph=(lon+180)*DEG;return V(-Math.cos(ph)*Math.sin(th),Math.cos(th),Math.sin(ph)*Math.sin(th));}

const jobs=[];
function texJob(pl,Wd,prio){
 const H=Wd/2,cv1=document.createElement('canvas');cv1.width=Wd;cv1.height=H;
 const c1=cv1.getContext('2d'),img=c1.createImageData(Wd,H);
 const hasL=pl.type==='industrial'||!!pl.lights;let cv2,c2,img2;
 if(hasL){cv2=document.createElement('canvas');cv2.width=Wd;cv2.height=H;c2=cv2.getContext('2d');img2=c2.createImageData(Wd,H);}
 jobs.push({pl,Wd,H,row:0,cv1,c1,img,cv2,c2,img2,prio,oct:Wd>=2048?7:Wd>=1024?6:4});jobs.sort((a,b)=>b.prio-a.prio);
}
function runJobs(budget){
 const t0=performance.now();
 while(jobs.length&&performance.now()-t0<budget){
  const j=jobs[0],pl=j.pl,paint=PAINT[pl.type],{Wd,H}=j,lf=pl.type==='industrial'?LIGHTS.industrial:pl.lights?LIGHTS.dense:null;
  const lc=pl.type==='industrial'?[255,140,50]:pl.lights||[0,0,0];
  const end=Math.min(H,j.row+8);
  for(let r=j.row;r<end;r++){
   const th=Math.PI*(r+.5)/H,st=Math.sin(th),y=Math.cos(th),lat=90-th*180/Math.PI;
   for(let c=0;c<Wd;c++){
    const ph=2*Math.PI*(c+.5)/Wd,x=-Math.cos(ph)*st,z=Math.sin(ph)*st;
    let col=paint(x,y,z,lat,j.oct,pl),li=lf?lf(x,y,z):0;
    for(const s of pl.sites){const k=s.kind;if(k!=='city'&&k!=='castle')continue;const d=s.dirL,dt=x*d.x+y*d.y+z*d.z;if(dt>.99996){const t=(dt-.99996)/.00004;col=mix(col,s.dark?[40,36,36]:s.gold?[220,200,150]:[150,130,110],Math.min(.85,t*1.2));if(vn(x*500,y*500,z*500)>.55)li=Math.max(li,t);}}
    const i=(r*Wd+c)*4;j.img.data[i]=col[0];j.img.data[i+1]=col[1];j.img.data[i+2]=col[2];j.img.data[i+3]=255;
    if(j.img2){j.img2.data[i]=lc[0]*li;j.img2.data[i+1]=lc[1]*li;j.img2.data[i+2]=lc[2]*li;j.img2.data[i+3]=255;}
   }
  }
  j.row=end;
  if(j.row>=H){
   j.c1.putImageData(j.img,0,0);const m=pl.mesh.material,old=m.map;m.map=new THREE.CanvasTexture(j.cv1);m.map.anisotropy=8;
   if(j.cv2){j.c2.putImageData(j.img2,0,0);const o2=m.emissiveMap;m.emissiveMap=new THREE.CanvasTexture(j.cv2);m.emissive.set(0xffffff);m.emissiveIntensity=.9;if(o2)o2.dispose();}
   m.needsUpdate=true;if(old)old.dispose();pl.res=Wd;jobs.shift();
  }
 }
}
function queueHi(pl){const want=pl.main?2048:1024;if(pl.res>=want||jobs.some(j=>j.pl===pl&&j.Wd===want))return;texJob(pl,want,10);}

function radial(a,b){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,a);gr.addColorStop(.22,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);}
const glowTex=radial('rgba(255,255,255,1)','rgba(255,255,255,0)');
const cloudTex=(()=>{const Wd=512,H=256,c=document.createElement('canvas');c.width=Wd;c.height=H;const g=c.getContext('2d'),im=g.createImageData(Wd,H);
 for(let r=0;r<H;r++){const th=Math.PI*(r+.5)/H,st=Math.sin(th),y=Math.cos(th);for(let k=0;k<Wd;k++){const ph=2*Math.PI*(k+.5)/Wd,x=-Math.cos(ph)*st,z=Math.sin(ph)*st;
  const n=fbm(x*2.6+30,y*5,z*2.6,5),a=clamp((n-.52)*4,0,1);const i=(r*Wd+k)*4;im.data[i]=im.data[i+1]=im.data[i+2]=255;im.data[i+3]=a*210;}}
 g.putImageData(im,0,0);return new THREE.CanvasTexture(c);})();
const bandTex=(()=>{const c=document.createElement('canvas');c.width=8;c.height=256;const g=c.getContext('2d');for(let r=0;r<256;r++){const v=.55+.3*Math.sin(r*.21)+.15*Math.sin(r*.07+1);g.fillStyle=`rgb(${v*255|0},${v*235|0},${v*210|0})`;g.fillRect(0,r,8,1);}return new THREE.CanvasTexture(c);})();

// ---- objetos lejanos (posición absoluta desde el Sol) ----
const ROOT=[];
function rootObj(o,Wp){o.userData.W=Wp;o.frustumCulled=false;S.add(o);ROOT.push(o);return o;}
function cloud(n,fn,size,op){const g=new THREE.BufferGeometry(),a=new Float32Array(n*3),col=new Float32Array(n*3),c=new THREE.Color();
 for(let i=0;i<n;i++){const p=fn(i,c);a[i*3]=p[0];a[i*3+1]=p[1];a[i*3+2]=p[2];col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
 g.setAttribute('position',new THREE.BufferAttribute(a,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));
 const p=new THREE.Points(g,new THREE.PointsMaterial({size,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:op,depthWrite:false}));p.frustumCulled=false;return p;}
const gauss=()=>(rnd()+rnd()+rnd()+rnd()-2)/2;
function spiral(n,Rmax,arms,cA,cB,bulgeFrac){const cb=new THREE.Color(cB);return (i,c)=>{
 if(i<n*bulgeFrac){const d=Math.pow(rnd(),1.6)*Rmax*.18,t=rnd()*Math.PI*2,f=Math.acos(2*rnd()-1);c.setHex(cA);return [d*Math.sin(f)*Math.cos(t),d*Math.cos(f)*.5,d*Math.sin(f)*Math.sin(t)];}
 const arm=i%arms,d=Rmax*.08+Math.pow(rnd(),.75)*Rmax*.92,ang=Math.log(d/(Rmax*.08))*2.4+arm*Math.PI*2/arms+gauss()*(.25+Rmax*.02/d);
 c.setHex(cA).lerp(cb,clamp(d/Rmax,0,1));if(rnd()<.1)c.setHex(0xff9a7a);
 return [Math.cos(ang)*d+gauss()*d*.05,gauss()*Rmax*.012*(1.2-d/Rmax),Math.sin(ang)*d+gauss()*d*.05];};}
const milky=rootObj(cloud(110000,spiral(110000,50000,4,0xffd6a0,0x9ab0ff,.15),1.3,.85),GC_W.clone());milky.scale.setScalar(LY);
const mwCore=rootObj(new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffcf90,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending})),GC_W.clone());mwCore.scale.set(22000*LY,22000*LY,1);
const hood=rootObj(cloud(9000,(i,c)=>{const r=Math.cbrt(rnd())*2500,t=rnd()*Math.PI*2,f=Math.acos(2*rnd()-1);c.setHSL(.08+rnd()*.5,.35,.6+rnd()*.3);return [r*Math.sin(f)*Math.cos(t),r*Math.cos(f)*.35,r*Math.sin(f)*Math.sin(t)];},1.6,.9),V(0,0,0));hood.scale.setScalar(LY);
const GALS=[
 {n:'Andrómeda',l:121.17,b:-21.57,d:2.5e6,r:110000,np:30000,rot:[1.3,.4,.2],txt:'La gran galaxia vecina, a 2,5 millones de años luz.'},
 {n:'Triángulo',l:133.61,b:-31.33,d:2.73e6,r:30000,np:8000,rot:[.9,1.1,.3],txt:'Tercera galaxia más grande del Grupo Local.'},
 {n:'Gran Nube de Magallanes',l:280.47,b:-32.89,d:160000,r:16000,np:6000,rot:[.6,.2,1],txt:'Galaxia satélite de la Vía Láctea.'},
 {n:'Pequeña Nube de Magallanes',l:302.8,b:-44.3,d:200000,r:9000,np:3500,rot:[.2,.9,.4],txt:'Otra galaxia satélite de la nuestra.'}
];
GALS.forEach(g=>{g.W=galDir(g.l,g.b).multiplyScalar(g.d*LY);const p=rootObj(cloud(g.np,spiral(g.np,g.r,g.r>50000?2:3,0xffe0b0,0xa8b8ff,.2),1.2,.85),g.W.clone());p.scale.setScalar(LY);p.rotation.set(...g.rot);g.obj=p;
 const core=rootObj(new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffd8a8,transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending})),g.W.clone());core.scale.set(g.r*.5*LY,g.r*.5*LY,1);g.core=core;});
const UNI_R=46500;// millones de años luz
const web=(()=>{const N=700,nodes=[...Array(N)].map(()=>{const r=Math.cbrt(rnd())*UNI_R,t=rnd()*Math.PI*2,f=Math.acos(2*rnd()-1);return [r*Math.sin(f)*Math.cos(t),r*Math.cos(f),r*Math.sin(f)*Math.sin(t)];});
 const nb=nodes.map((a,i)=>nodes.map((b,j)=>[j,(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2]).sort((x,y)=>x[1]-y[1]).slice(1,4).map(x=>x[0]));
 return cloud(70000,(i,c)=>{const ai=i%N,a=nodes[ai];c.setHSL(rnd()<.5?.08+rnd()*.06:.58+rnd()*.06,.45,.6+rnd()*.3);
  if(i%5<2){const s=700;return [a[0]+gauss()*s,a[1]+gauss()*s,a[2]+gauss()*s];}
  const b=nodes[nb[ai][i%3]],t=rnd(),j=260;return [a[0]+(b[0]-a[0])*t+gauss()*j,a[1]+(b[1]-a[1])*t+gauss()*j,a[2]+(b[2]-a[2])*t+gauss()*j];},1.2,.8);})();
rootObj(web,GC_W.clone());web.scale.setScalar(LY*1e6);
const sky=cloud(7000,(i,c)=>{const t=rnd()*Math.PI*2,f=Math.acos(2*rnd()-1);c.setHSL(.1+rnd()*.5,.2,.75+rnd()*.25);return [Math.sin(f)*Math.cos(t),Math.cos(f),Math.sin(f)*Math.sin(t)];},1.2,.85);
sky.scale.setScalar(1e26);S.add(sky);
const realG=new THREE.Group();realG.visible=false;rootObj(realG,V(0,0,0));
const unitCircle=[...Array(160)].map((_,i)=>V(Math.cos(i/160*Math.PI*2),0,Math.sin(i/160*Math.PI*2)));
[10,50,100,300,500].forEach(r=>{const ln=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(unitCircle),new THREE.LineBasicMaterial({color:0x4fd1c5,transparent:true,opacity:.45}));ln.scale.setScalar(r*LY);ln.frustumCulled=false;realG.add(ln);});

// ---- sistemas, planetas, lugares ----
function makeShip(len){const g=new THREE.Group();const r=len*.12;
 g.add(new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,40),new THREE.MeshStandardMaterial({color:0xcfd5da,metalness:.7,roughness:.35,emissive:0x1a2626})));
 for(let i=-2;i<=2;i++){const b=new THREE.Mesh(new THREE.TorusGeometry(r*1.01,len*.012,6,40),new THREE.MeshBasicMaterial({color:0x4fd1c5}));b.rotation.x=Math.PI/2;b.position.y=i*len*.19;g.add(b);}
 return g;}
function heightAt(pl,s,dx,dy,dz,fade){
 if(s.cityOn){const km=Math.acos(clamp(dx*s.dirL.x+dy*s.dirL.y+dz*s.dirL.z,-1,1))*pl.R;if(km<16){const f=clamp((km-12)/4,0,1);if(f===0)return -.05*fade;return (heightAt(pl,{kind:s.kind},dx,dy,dz,1)*f-.05*(1-f))*fade;}}
 let h=0;
 if(pl.type==='desert'){const r=1-Math.abs(vn(dx*2600+1,dy*2600,dz*2600)*2-1);h=.22*r*r+.08*fbm(dx*900,dy*900,dz*900,3);}
 else h=.18*fbm(dx*700+3,dy*700,dz*700,4);
 if(s.kind==='mount')h+=3.2*Math.pow(clamp(fbm(dx*260,dy*260+5,dz*260,4)*1.4-.35,0,1),1.5);
 if(s.kind==='sietch')h+=.9*Math.pow(clamp(fbm(dx*1300,dy*1300,dz*1300+2,3)*1.6-.55,0,1),1.2);
 return h*fade;}
const CAP=.022;
function buildCap(s){
 const pl=s.pl,Rr=pl.R,N=170,n=s.dirL,t1=V(0,1,0).cross(n);if(t1.lengthSq()<1e-6)t1.set(1,0,0);t1.normalize();const t2=n.clone().cross(t1).normalize();const tn=Math.tan(CAP);
 const pos=new Float32Array((N+1)*(N+1)*3),col=new Float32Array((N+1)*(N+1)*3),idx=[];const d=V();const paint=PAINT[pl.type];
 const ox=n.x*Rr,oy=n.y*Rr,oz=n.z*Rr;
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
  const u=i/N*2-1,v=j/N*2-1,e=Math.max(Math.abs(u),Math.abs(v)),fade=1-clamp((e-.6)/.4,0,1);
  d.copy(n).addScaledVector(t1,u*tn).addScaledVector(t2,v*tn).normalize();
  const h=heightAt(pl,s,d.x,d.y,d.z,fade),rr=Rr+h-(1-fade)*1.2;
  const k=(j*(N+1)+i)*3;pos[k]=d.x*rr-ox;pos[k+1]=d.y*rr-oy;pos[k+2]=d.z*rr-oz;
  const lat=Math.asin(clamp(d.y,-1,1))/DEG;const c=paint(d.x,d.y,d.z,lat,7,pl);
  const sh=.8+.35*clamp(h/(s.kind==='mount'?3:.3),0,1)+.15*(fbm(d.x*5000,d.y*5000,d.z*5000,2)-.5);
  col[k]=clamp(c[0]*sh/255,0,1);col[k+1]=clamp(c[1]*sh/255,0,1);col[k+2]=clamp(c[2]*sh/255,0,1);
  if(i<N&&j<N){const a=j*(N+1)+i,b=a+1,c2=a+N+1,dd=c2+1;idx.push(a,c2,b,b,c2,dd);}
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95}));m.position.set(ox,oy,oz);pl.group.add(m);s.cap=m;
}
function buildProps(s,g0){
 let g=g0;if(s.cityOn){g=new THREE.Group();g.scale.setScalar(.2);g0.add(g);}
 const mat=new THREE.MeshStandardMaterial({color:s.dark?0x3b3636:s.gold?0xe8d6a6:0xd8c2a0,roughness:.8,metalness:s.dark?.3:0});
 const rr=i=>{const v=Math.sin(i*127.1+s.lat*31+s.lon*17)*43758.5;return v-Math.floor(v);};
 const box=(w,h,d,x,z,m)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m||mat);b.position.set(x,h/2-.02,z);g.add(b);return b;};
 if(s.kind==='castle'){
  box(.5,.55,.5,0,0);
  [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,.8,14),mat);t.position.set(a*.38,.38,b*.38);g.add(t);const r=new THREE.Mesh(new THREE.ConeGeometry(.12,.2,14),new THREE.MeshStandardMaterial({color:s.dark?0x8a2a1a:s.gold?0xc8a030:0x3d7a52}));r.position.set(a*.38,.88,b*.38);g.add(r);});
  const wall=new THREE.Mesh(new THREE.TorusGeometry(.75,.04,6,48),mat);wall.rotation.x=Math.PI/2;wall.position.y=.02;g.add(wall);
  if(!s.cityOn)for(let i=0;i<70;i++){const a=rr(i)*Math.PI*2,r=1+rr(i+50)*1.8,h=.06+rr(i+9)*.2;box(.12,h,.12,Math.cos(a)*r,Math.sin(a)*r);}
 }else if(s.kind==='city'){
  for(let i=0;i<180;i++){const a=rr(i)*Math.PI*2,r=Math.sqrt(rr(i+70))*4,h=.05+rr(i+9)*(.6-r*.12);box(.18,Math.max(.05,h),.18,Math.cos(a)*r,Math.sin(a)*r);}
 }else if(s.kind==='sietch'){
  const cave=new THREE.Mesh(new THREE.CircleGeometry(.12,16),new THREE.MeshBasicMaterial({color:0x120a06,side:THREE.DoubleSide}));cave.position.set(0,.45,.6);g.add(cave);
 }else if(s.kind==='worm'){
  const wm=new THREE.MeshStandardMaterial({color:0xa07850,roughness:.9});
  const w=new THREE.Mesh(new THREE.TorusGeometry(.22,.045,12,40,Math.PI),wm);w.position.set(-.1,-.01,0);g.add(w);
  const w2=new THREE.Mesh(new THREE.TorusGeometry(.12,.04,12,30,Math.PI),wm);w2.position.set(.26,-.01,.02);g.add(w2);
  const mouth=new THREE.Mesh(new THREE.CylinderGeometry(.06,.045,.09,16),wm);mouth.position.set(.38,.05,.02);mouth.rotation.z=-.9;g.add(mouth);
  box(.14,.06,.09,.2,-.5,new THREE.MeshStandardMaterial({color:0x6c6a66,metalness:.5}));
  const sp=new THREE.Mesh(new THREE.CircleGeometry(.35,24),new THREE.MeshBasicMaterial({color:0xd9692a,transparent:true,opacity:.5}));sp.rotation.x=-Math.PI/2;sp.position.set(.2,.03,-.5);g.add(sp);
 }else if(s.kind==='field'){
  const f=new THREE.MeshStandardMaterial({color:0x5f9a4a,roughness:1});
  for(let i=0;i<24;i++)box(.7,.01,.45,(i%6-2.5)*.8,(Math.floor(i/6)-1.5)*.55,f);
 }
}
PLANETS.forEach((pl,pi)=>{
 const st=SYS[pl.st];pl.sys=st;st.planets.push(pl);pl.R=6400;
 const ah=Math.max(.35,Math.sqrt(st.lum))*AU;const k0=pl.ord||Math.min(2,pl.count);pl.k=k0;pl.a=ah;pl.orbits=[];
 for(let k=1;k<=pl.count;k++){
  const a=ah*Math.pow(1.7,k-k0),ang=k*1.3+pi*.7;
  const orb=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(unitCircle),new THREE.LineBasicMaterial({color:0xe0a35a,transparent:true,opacity:k===k0?.5:.18}));orb.scale.setScalar(a);orb.frustumCulled=false;st.g.add(orb);pl.orbits.push(orb);
  const pos=V(Math.cos(ang)*a,0,Math.sin(ang)*a);
  if(k===k0)pl.local=pos;
  else{st.extra=st.extra||{};if(!st.extra[k]){st.extra[k]=1;const big=k>k0+1,pr=big?40000+((k*7)%3)*15000:3000+((k*5)%3)*1500;
   const m=new THREE.Mesh(new THREE.SphereGeometry(pr,32,20),new THREE.MeshStandardMaterial({map:big?bandTex:null,color:new THREE.Color().setHSL(((k*.17+pi*.07)%1),.25,.55),roughness:.9}));m.position.copy(pos);st.g.add(m);}}
 }
 const g=new THREE.Group();g.position.copy(pl.local);st.g.add(g);pl.group=g;
 const m=new THREE.Mesh(new THREE.SphereGeometry(pl.R,192,128),new THREE.MeshStandardMaterial({roughness:.92,metalness:0,emissive:0x000000}));g.add(m);pl.mesh=m;
 g.add(new THREE.Mesh(new THREE.SphereGeometry(pl.R*1.035,64,40),new THREE.MeshBasicMaterial({color:pl.type==='desert'?0xffb070:pl.type==='industrial'?0xff8040:0x7fb4ff,transparent:true,opacity:.14,side:THREE.BackSide,blending:THREE.AdditiveBlending,depthWrite:false})));
 if(pl.clouds){const cl=new THREE.Mesh(new THREE.SphereGeometry(pl.R*1.004,96,64),new THREE.MeshStandardMaterial({map:cloudTex,transparent:true,depthWrite:false,roughness:1,opacity:.85}));g.add(cl);pl.cloud=cl;}
 const toStar=pl.local.clone().negate();g.rotation.y=Math.atan2(-toStar.z,toStar.x)+.6;g.updateMatrix();
 pl.marker=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:new THREE.Color(F[pl.owner].c),sizeAttenuation:false,depthWrite:false,transparent:true}));pl.marker.scale.set(.014,.014,1);g.add(pl.marker);
 pl.sites.forEach(s=>{s.pl=pl;s.dirL=latLon(s.lat,s.lon);});pl.sd=pl.sites.map(s=>s.dirL);
 pl.sites.forEach(s=>{
  const h0=s.cityOn?0:heightAt(pl,s,s.dirL.x,s.dirL.y,s.dirL.z,1);s.baseL=s.dirL.clone().multiplyScalar(pl.R+h0);
  s.posS=s.baseL.clone().applyMatrix4(g.matrix);s.nS=s.dirL.clone().applyQuaternion(g.quaternion);
  const sg=new THREE.Group();sg.position.copy(s.baseL);sg.quaternion.setFromUnitVectors(V(0,1,0),s.dirL);g.add(sg);s.g=sg;s.qInv=sg.quaternion.clone().invert();buildProps(s,sg);
  if(s.in)s.people=s.in.map((p,i)=>{const a=i/s.in.length*Math.PI*2,r=s.cityOn?.16:.95;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffe0b0,transparent:true,depthWrite:false,sizeAttenuation:false}));sp.scale.set(.018,.018,1);sp.position.set(Math.cos(a)*r,(s.cityOn?.06:.55)+(i%2)*(s.cityOn?.025:.15),Math.sin(a)*r);sg.add(sp);return {p,sp};});
 });
 if(pl.sites.length){const ship=makeShip(20);const dir=pl.sites[0].dirL.clone().applyAxisAngle(V(0,1,0),.45);ship.position.copy(dir.clone().multiplyScalar(pl.R+3000));ship.quaternion.setFromUnitVectors(V(0,1,0),V(0,1,0).cross(dir).normalize());g.add(ship);pl.ship=ship;}
 pl.moonObjs=[];for(let i=0;i<(pl.moons||0);i++){const R0=i?1200:1737;const mm=new THREE.Mesh(new THREE.SphereGeometry(R0,48,32),new THREE.MeshStandardMaterial({color:i?0xb7a58e:0xcfc3b0,roughness:1}));st.g.add(mm);pl.moonObjs.push({m:mm,r:i?560000:384000,sp:.02-i*.007,a:i*2+1,R:R0});}
});
GHOSTS.forEach(gh=>{const st=SYS[gh.st];const a=Math.sqrt(st.lum)*AU*Math.pow(1.7,gh.k-3);gh.sys=st;gh.local=V(Math.cos(2.2)*a,0,Math.sin(2.2)*a);
 const orb=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(unitCircle),new THREE.LineBasicMaterial({color:0x777777,transparent:true,opacity:.25}));orb.scale.setScalar(a);orb.frustumCulled=false;st.g.add(orb);gh.orb=orb;});
SYSL.forEach(s=>{const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:s.c,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.g.add(gl);s.glow=gl;
 if(s.id!=='sol'){const ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(0,0,0),s.W.clone().divideScalar(LY)]),new THREE.LineBasicMaterial({color:0x4fd1c5,transparent:true,opacity:.35}));ln.scale.setScalar(LY);ln.frustumCulled=false;realG.add(ln);}
 s.amax=Math.max(AU,...s.planets.map(p=>p.a*Math.pow(1.7,p.count-p.k)));});

// ================= MARCOS DE REFERENCIA =================
// Todo se dibuja relativo a la estrella más cercana a la cámara ("ancla"), para no perder precisión.
let anchor=SYS.sol;
const camL=V(0,0,0),fwd=V(0,0,-1),up=V(0,1,0);
const tmp=V(),tmp2=V(),tmp3=V(),mtx=new THREE.Matrix4();
const relW=(Wp,out)=>out.copy(Wp).sub(anchor.W);
const relS=(st,local,out)=>out.copy(st.W).sub(anchor.W).add(local);
const sitePos=(s,out)=>relS(s.pl.sys,s.posS,out);
const plPos=(pl,out)=>relS(pl.sys,pl.local,out);
function rebase(){let best=anchor,bd=1e300;for(const s of SYSL){relW(s.W,tmp);const d=tmp.distanceTo(camL);if(d<bd){bd=d;best=s;}}
 if(best!==anchor){tmp.copy(anchor.W).sub(best.W);camL.add(tmp);T.add(tmp);anchor=best;}}

// ================= ETIQUETAS =================
const lbBox=$('labels');const LBS=[];
function label(html,cls,getPos,rule,act){const e=document.createElement('div');e.className='lb '+cls+(act?' act':'');e.innerHTML=html;if(act)e.dataset.act=act;lbBox.appendChild(e);const pr=/huge/.test(cls)?5:/big/.test(cls)?4:/site/.test(cls)?3:/ppl/.test(cls)?-1:/dist/.test(cls)?0:1;const o={e,getPos,rule,on:false,act,sx:0,sy:0,pr,w:0,h:0};LBS.push(o);return o;}
const facing=(pos,n)=>tmp2.copy(camL).sub(pos).normalize().dot(n);
const fmtLy=d=>d<1?'menos de 1 año luz':`${d<10?NF1.format(d):NF.format(d)} años luz`;
let realOn=false;
SYSL.forEach(s=>{
 if(s.id==='sol')return;const main=s.planets[0];if(!main)return;
 label(`<b><i style="background:${F[main.owner].c}"></i>${s.planets.map(p=>p.n).join(' · ')}</b><span>${s.n}${realOn?'':''}</span>`,'big',o=>relW(s.W,o),L=>L===4?1:0,'planet:'+main.id);
 label(`<span>${fmtLy(s.dist)} de la Tierra${s.real?'':' (inventada)'}</span>`,'dist',o=>relW(s.W,o),L=>L===4&&realOn?1:0).e.style.marginTop='0';
});
label('<b><i style="background:#7fc8ff"></i>Sol y la Tierra</b><span>aquí estamos nosotros</span>','big',o=>relW(ORIGIN,o),L=>L===4?1:0,'planet:tierra').pr=4.5;
PLANETS.forEach(pl=>{
 label(`<b>${pl.n}${pl.alt?' ('+pl.alt+')':''}</b><span>${F[pl.owner].n}</span>`,'big',o=>plPos(pl,o),(L,x)=>L===3&&x.sys===pl.sys?1:0,'planet:'+pl.id);
 if(pl.ship)label(`<b>Crucero de la Cofradía</b><span>en órbita · 20 km de largo (ilustrativo)</span>`,'',o=>plPos(pl,o).add(tmp3.copy(pl.ship.position).applyQuaternion(pl.group.quaternion)),(L,x)=>(L===1||L===2)&&x.pl===pl?.9:0,'ship:'+pl.id);
 pl.moonObjs.forEach((mo,i)=>label(`<b>${pl.id==='tierra'?'La Luna':'Luna '+(i?'segunda':'primera')}</b>`,'',o=>relS(pl.sys,mo.m.position,o),(L,x)=>L===2&&x.pl===pl?.8:0));
 pl.sites.forEach(s=>{
  label(`<b>${s.n}</b>`,'site',o=>sitePos(s,o).addScaledVector(s.nS,.3),(L,x)=>{if(x.pl!==pl||L>2)return 0;sitePos(s,tmp3);if(facing(tmp3,s.nS)<.05)return 0;if(L===0)return x.site===s?1:0;return 1;},'site:'+pl.id+':'+s.id);
  (s.people||[]).forEach(({p,sp})=>label(`<b>${p[0]}</b><span>${p[1]}</span>`,'ppl',o=>sitePos(s,o).add(tmp3.copy(sp.position).applyQuaternion(s.g.quaternion).applyQuaternion(pl.group.quaternion)),(L,x)=>L===0&&x.site===s&&(!s.cityOn||sitePos(s,tmp2).distanceTo(camL)<2.2)?1:0));
 });
});
{const sA=PLANETS[0].sites[0];CITY_D.forEach((d,i)=>label(`<b>${d[0]}</b>`,'site',o=>cityPos(sA,d[1],.04,d[2],o),(L,x)=>L===0&&x.site===sA&&sA.city?1:0,'cityd:'+i));}
SYSL.forEach(s=>label(`<b>${s.n}</b><span>${s.real?'estrella real':'estrella del libro'}</span>`,'',o=>relW(s.W,o),(L,x)=>L===3&&x.sys===s?1:0,'star:'+s.id));
GHOSTS.forEach(gh=>label(`<b style="color:#aaa">${gh.n}</b><span>${gh.txt}</span>`,'',o=>relS(gh.sys,gh.local,o),(L,x)=>L===3&&x.sys===gh.sys?1:0));
label('<b>Centro galáctico</b><span>agujero negro Sagitario A*</span>','big',o=>relW(GC_W,o),L=>L===5?1:0);
label('<b><i style="background:#7fc8ff"></i>El Sol y el Imperio de Dune</b><span>todas sus estrellas caben en este puntito</span>','big',o=>relW(ORIGIN,o),L=>L===5?1:0,'imperio');
label('<b>Vía Láctea</b><span>nuestra galaxia</span>','huge',o=>relW(GC_W,o),L=>L>=6?1:0,'galaxia');
GALS.forEach(g=>label(`<b>${g.n}</b><span>${fmtLy(g.d)}</span>`,'big',o=>relW(g.W,o),L=>L===6||(L===5&&g.d<3e5)?.95:0,'gal:'+g.n));
label('<b>Universo observable</b><span>unos 93.000 millones de años luz de diámetro</span>','huge',o=>relW(GC_W,o).add(tmp3.set(0,-UNI_R*1e6*LY*.8,0)),L=>L===7?1:0);
label('<b>Grupo Local</b><span>nuestra galaxia y sus vecinas</span>','big',o=>relW(GC_W,o),L=>L===7?1:0,'grupo');

const LBS_S=[...LBS].sort((a,b)=>b.pr-a.pr);
// ================= NAVEGACIÓN =================
let fly=null,locked=false,mult=1,L=4,ctx={pl:null,site:null,sys:anchor},lastPl=PLANETS[0];
const keys={};
const P={
 site:(s,lvl)=>({pt:o=>sitePos(s,o),d:lvl===0?(s.cityOn?.65:3.3):950,dir:()=>{const n=s.nS,t=V(0,1,0).sub(n.clone().multiplyScalar(n.y));if(t.lengthSq()<1e-6)t.set(1,0,0);t.normalize();return n.clone().multiplyScalar(lvl===0?.5:.85).addScaledVector(t,lvl===0?-.86:-.52).normalize();},name:s.n}),
 planet:pl=>({pt:o=>plPos(pl,o),d:pl.R*(cam.aspect<1?6.5:4.2),dir:()=>pl.local.clone().negate().normalize().multiplyScalar(.8).add(V(0,.5,0)).normalize(),name:pl.n}),
 star:s=>({pt:o=>relW(s.W,o),d:Math.max(s.amax*1.7,s.R*20),dir:()=>V(.25,.75,.6).normalize(),name:s.n}),
 imperio:()=>({pt:o=>relW(ORIGIN,o),d:700*LY,dir:()=>V(.15,.8,.58).normalize(),name:'el Imperio'}),
 galaxia:()=>({pt:o=>relW(GC_W,o),d:125000*LY,dir:()=>V(.05,.82,.57).normalize(),name:'la Vía Láctea'}),
 grupo:()=>({pt:o=>relW(GALS[0].W,o).multiplyScalar(.5).add(relW(GC_W,tmp3).multiplyScalar(.5)),d:6e6*LY,dir:()=>V(.3,.7,.65).normalize(),name:'el Grupo Local'}),
 universo:()=>({pt:o=>relW(GC_W,o),d:UNI_R*1e6*LY*2.6,dir:()=>V(.2,.6,.77).normalize(),name:'el universo observable'}),
 gal:g=>({pt:o=>relW(g.W,o),d:g.r*3*LY,dir:()=>V(.2,.8,.5).normalize(),name:g.n})
};
function travel(place){
 const d0=mode==='orbit'&&!fly?Math.max(OB.d,.01):Math.max(nearest().d,.5);const startPt=mode==='orbit'&&!fly?T.clone():camL.clone().addScaledVector(fwd,d0);
 const T1=place.pt(V());const trav=T1.distanceTo(startPt);const d1=place.d,peak=Math.max(d0,d1,trav*.7);
 fly={st:{sys:anchor,local:startPt},place,a:Math.log(d0),b:Math.log(peak),c:Math.log(d1),dir0:camL.clone().sub(startPt).normalize(),dir1:place.dir(),t:0,dur:reduce?.05:clamp(2+Math.log10(1+trav/Math.max(d0,d1))*.45,2,6)};
 if(locked)document.exitPointerLock();
}
function act(a){if(!a)return;const [k,id,sid]=a.split(':');const pl=PLANETS.find(p=>p.id===id);
 if(k==='site'){const s=pl.sites.find(x=>x.id===sid);travel(P.site(s,(ctx.site===s&&L===1&&s.in)?0:1));}
 else if(k==='site0'){travel(P.site(pl.sites.find(x=>x.id===sid),0));}
 else if(k==='planet')travel(P.planet(pl));
 else if(k==='ship')travel({pt:o=>plPos(pl,o).add(tmp3.copy(pl.ship.position).applyQuaternion(pl.group.quaternion)),d:45,dir:()=>V(.3,.5,.8).normalize(),name:'el crucero'});
 else if(k==='star')travel(P.star(SYS[id]));else if(k==='imperio')travel(P.imperio());else if(k==='galaxia')travel(P.galaxia());
 else if(k==='grupo')travel(P.grupo());else if(k==='gal')travel(P.gal(GALS.find(g=>g.n===id)));
 else if(k==='power')openSheet('power');else if(k==='book')openBook(id);else if(k==='lvl')goLevel(+id);
 else if(k==='real'){setReal(!realOn);}
 else if(k==='cityd'){const s=PLANETS[0].sites[0],d=CITY_D[+id];travel({pt:o=>cityPos(s,d[1],0,d[2],o),d:d[3]*2.4,dir:()=>s.nS.clone().multiplyScalar(.6).add(V().subVectors(cityPos(s,d[1],0,d[2]+1,V()),cityPos(s,d[1],0,d[2],V())).normalize().multiplyScalar(.8)).normalize(),name:d[0]});}
}
function goLevel(i){const pl=ctx.pl||lastPl;const s=(ctx.site&&ctx.site.pl===pl)?ctx.site:(pl.sites[0]||null);
 [()=>travel(s?P.site(s,0):P.planet(pl)),()=>travel(s?P.site(s,1):P.planet(pl)),()=>travel(P.planet(pl)),()=>travel(P.star(pl.sys)),()=>travel(P.imperio()),()=>travel(P.galaxia()),()=>travel(P.grupo()),()=>travel(P.universo())][i]();}
lbBox.addEventListener('click',e=>{const t=e.target.closest('[data-act]');if(t)act(t.dataset.act);});
document.addEventListener('click',e=>{const t=e.target.closest('button[data-act]');if(!t)return;const inSheet=t.closest('.sheet');act(t.dataset.act);if(inSheet&&!t.dataset.act.startsWith('book'))closeSheets();});

function nearest(){
 let best=1e300,pl=null,alt=1e300;const s=anchor;
 relW(s.W,tmp);best=tmp.distanceTo(camL)-s.R;
 for(const p of s.planets){plPos(p,tmp);const a=tmp.distanceTo(camL)-p.R;if(a<alt){alt=a;pl=p;}if(a<best)best=a;
  for(const mo of p.moonObjs){relS(s,mo.m.position,tmp);const dm=tmp.distanceTo(camL)-mo.R;if(dm<best)best=dm;}
  if(p.ship){plPos(p,tmp).add(tmp2.copy(p.ship.position).applyQuaternion(p.group.quaternion));const dsh=tmp.distanceTo(camL)-8;if(dsh<best)best=dsh;}}
 for(const o of SYSL){if(o===s)continue;relW(o.W,tmp);const dd=tmp.distanceTo(camL);if(dd<best)best=dd;}
 relW(GC_W,tmp);const dg=tmp.distanceTo(camL)-60000*LY;if(dg>0&&dg<best)best=dg;
 for(const g of GALS){relW(g.W,tmp);const dd=tmp.distanceTo(camL)-g.r*LY;if(dd>0&&dd<best)best=dd;}
 return {d:Math.max(best,.003),pl,alt};
}
const qi=new THREE.Quaternion();
function groundAlt(pl){plPos(pl,tmp);const rel=tmp2.copy(camL).sub(tmp);const dist=rel.length();qi.copy(pl.group.quaternion).invert();const dl=rel.normalize().applyQuaternion(qi).clone();
 return dist-pl.R-surfH(pl,dl);}

// ================= CONTROLES =================
// Dos modos: "explorar" (tipo Google Earth) y "volar" (tipo Minecraft). V cambia de modo.
let mode='orbit';const T=V(),OB={d:30000,az:0,el:.7};
const anySheet=()=>!!document.querySelector('.sheet:not([hidden])');
let drag=null,dragMoved=false;const ptrs=new Map();let pinch=null;
function toast(t,ms){const el=$('toast');el.textContent=t;el.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>el.style.display='none',ms||4500);}
function nearPl(Tp){let best=null,bd=1e300;for(const p of anchor.planets){plPos(p,tmp3);const d=tmp3.distanceTo(Tp);if(d<bd){bd=d;best=p;}}return best?{pl:best,d:bd}:null;}
function surfH(pl,dl){for(const s of pl.sites){if(dl.dot(s.dirL)>Math.cos(CAP*.9)){if(s.cityOn&&s.city){const lc=dl.clone().multiplyScalar(pl.R).sub(s.baseL).applyQuaternion(s.qInv);if(Math.abs(lc.x)<12&&lc.z>-10&&lc.z<15)return Math.max(valleyH(lc.x,lc.z),0);}return heightAt(pl,s,dl.x,dl.y,dl.z,1);}}return 0;}
function frameAt(Tp,dist){const U=V(0,1,0);const np=nearPl(Tp);
 if(np&&np.d<np.pl.R*4){const w=clamp((np.pl.R*60-dist)/(np.pl.R*40),0,1);if(w>0){const c=plPos(np.pl,V());U.lerp(V().subVectors(Tp,c).normalize(),w).normalize();}}
 const N=V(0,1,0).addScaledVector(U,-U.y);if(N.lengthSq()<1e-6)N.set(1,0,0).addScaledVector(U,-U.x);N.normalize();
 return {U,N,E:V().crossVectors(N,U).normalize()};}
function orbitCam(){const F=frameAt(T,OB.d),ce=Math.cos(OB.el),se=Math.sin(OB.el);
 const off=V().addScaledVector(F.N,-ce*Math.cos(OB.az)).addScaledVector(F.E,-ce*Math.sin(OB.az)).addScaledVector(F.U,se).multiplyScalar(OB.d);
 camL.copy(T).add(off);fwd.copy(off).negate().normalize();up.copy(F.U);}
function setOrbit(Tp,camPos){T.copy(Tp);const off=V().subVectors(camPos,Tp);OB.d=Math.max(off.length(),.01);const F=frameAt(T,OB.d);off.divideScalar(OB.d);
 OB.el=clamp(Math.asin(clamp(off.dot(F.U),-1,1)),.03,1.55);OB.az=Math.atan2(-off.dot(F.E),-off.dot(F.N));}
function onSurface(){const np=nearPl(T);return !!(np&&np.d<np.pl.R*1.05);}
function snapT(){const np=nearPl(T);if(np&&np.d<np.pl.R*1.2){const c=plPos(np.pl,V());const dir=V().subVectors(T,c).normalize();qi.copy(np.pl.group.quaternion).invert();T.copy(c).addScaledVector(dir,np.pl.R+surfH(np.pl,dir.clone().applyQuaternion(qi)));}}
function panBy(dx,dy){const F=frameAt(T,OB.d);const k=OB.d*.0016;
 if(onSurface()){const r=V().crossVectors(fwd,F.U).normalize(),fh=V().crossVectors(F.U,r).normalize();T.addScaledVector(r,-dx*k).addScaledVector(fh,dy*k);snapT();}
 else{const r=V().crossVectors(fwd,up).normalize(),u2=V().crossVectors(r,fwd).normalize();T.addScaledVector(r,-dx*k).addScaledVector(u2,dy*k);}}
function rotBy(dx,dy){OB.az-=dx*.005;OB.el=clamp(OB.el+dy*.004,.03,1.55);}
const ray=new THREE.Raycaster(),mv=new THREE.Vector2(),sph=new THREE.Sphere();
function pointUnder(cx,cy,useLabels){
 if(useLabels){const lab=pickAt(cx,cy,46);if(lab)return {P:lab.getPos(V()),lab};}
 mv.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);ray.setFromCamera(mv,cam);
 const np=nearPl(camL);if(np&&np.d<np.pl.R*300){sph.set(plPos(np.pl,V()),np.pl.R);const hit=V();if(ray.ray.intersectSphere(sph,hit))return {P:hit};}
 return null;}
function zoomAt(cx,cy,f){
 if(fly)fly=null;
 let P=null;const u=pointUnder(cx,cy,f<1);if(u)P=u.P;
 if(!P){mv.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);ray.setFromCamera(mv,cam);P=V().copy(ray.ray.origin).addScaledVector(ray.ray.direction,OB.d);}
 const minD=onSurface()?.012:.05;if(f<1&&OB.d*f<minD)f=minD/OB.d;
 const nc=V().subVectors(camL,P).multiplyScalar(f).add(P),nt=V().subVectors(T,P).multiplyScalar(f).add(P);
 T.copy(nt);snapT();setOrbit(T,nc);OB.d=clamp(OB.d,minD,4e24);}
function toOrbit(){const u=pointUnder(innerWidth/2,innerHeight/2,false);const P=u?u.P:V().copy(camL).addScaledVector(fwd,Math.max(nearest().d,1));setOrbit(P,camL);mode='orbit';updMode();}
function toFly(){mode='fly';vel.set(0,0,0);updMode();}
function updMode(){$('bMode').textContent=mode==='orbit'?'Modo: Explorar':'Modo: Volar';$('bMode').setAttribute('aria-pressed',mode==='fly');document.body.classList.toggle('flymode',mode==='fly');panelKey='';if(mode!=='fly'&&locked)document.exitPointerLock();}
$('bMode').onclick=()=>{mode==='orbit'?toFly():toOrbit();toast(mode==='orbit'?'Modo Explorar: arrastra para moverte, clic derecho para girar, rueda para acercar.':'Modo Volar: haz clic para capturar el ratón. W A S D para moverte, Espacio sube, Shift baja, rueda cambia la velocidad. Esc suelta el ratón.',4500);};
$('bComp').onclick=()=>{if(mode!=='orbit')toOrbit();OB.az=0;OB.el=Math.max(OB.el,.5);};

document.addEventListener('pointerlockerror',()=>toast('Aquí el navegador no deja capturar el ratón: arrastra con el clic presionado para mirar. En la versión de escritorio funciona completo.',6000));
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===cv;document.body.classList.toggle('locked',locked);});
document.addEventListener('mousemove',e=>{if(locked)look(e.movementX,e.movementY);});
cv.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('selectstart',e=>{if(!(e.target.closest&&e.target.closest('input,.card')))e.preventDefault();});
cv.addEventListener('pointerdown',e=>{e.preventDefault();try{cv.focus({preventScroll:true});}catch(_){}
 if(locked)return;ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});try{cv.setPointerCapture(e.pointerId);}catch(_){}
 if(fly&&mode==='orbit'){fly=null;setOrbit(T.copy(camL).addScaledVector(fwd,Math.max(nearest().d,1)),camL);}
 if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),ang:Math.atan2(b.y-a.y,b.x-a.x),my:(a.y+b.y)/2};drag=null;return;}
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,btn:(e.button===2||e.ctrlKey||e.altKey)?'rot':'main'};dragMoved=false;});
cv.addEventListener('pointermove',e=>{const p=ptrs.get(e.pointerId);if(!p)return;
 if(pinch&&ptrs.size===2){p.x=e.clientX;p.y=e.clientY;const [a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y),ang=Math.atan2(b.y-a.y,b.x-a.x),my=(a.y+b.y)/2;
  if(mode==='orbit'){zoomAt((a.x+b.x)/2,my,clamp(pinch.d/d,.5,2));rotBy(-(ang-pinch.ang)*200,(my-pinch.my));}
  pinch={d,ang,my};dragMoved=true;return;}
 if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>3)dragMoved=true;
 if(dragMoved){if(mode==='fly')look(dx*1.2,dy*1.2);else if(drag.btn==='rot'||!onSurface())rotBy(dx,dy);else panBy(dx,dy);}
 drag.x=e.clientX;drag.y=e.clientY;p.x=e.clientX;p.y=e.clientY;});
const endPtr=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2)pinch=null;if(drag&&drag.id===e.pointerId)drag=null;setTimeout(()=>dragMoved=false,0);};
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
cv.addEventListener('click',e=>{if(dragMoved)return;
 if(locked){aimAct();return;}
 const hit=pickAt(e.clientX,e.clientY,36);if(hit){act(hit.act);return;}
 if(mode==='fly'&&!touch&&cv.requestPointerLock){try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(()=>{});}catch(_){}}});
cv.addEventListener('dblclick',e=>{if(mode!=='orbit')return;const u=pointUnder(e.clientX,e.clientY,true);if(!u)return;const st=anchor,loc=u.P.clone();
 travel({pt:o=>relS(st,loc,o),d:Math.max(OB.d*.3,onSurface()?.15:1),dir:()=>V().subVectors(camL,u.P).normalize(),name:'ese punto'});});
function look(dx,dy){if(fly)return;const s=.0022;fwd.applyAxisAngle(up,-dx*s);const right=tmp.crossVectors(fwd,up).normalize();const f2=fwd.clone().applyAxisAngle(right,-dy*s);if(Math.abs(f2.dot(up))<.985)fwd.copy(f2);fwd.normalize();}
addEventListener('wheel',e=>{if(e.target.closest&&e.target.closest('.sheet,#panel,.tools,#ladder'))return;
 if(mode==='orbit'){const dy=clamp(e.deltaMode===1?e.deltaY*33:e.deltaY,-240,240);zoomAt(e.clientX,e.clientY,Math.exp(dy*.0014));}
 else{mult=clamp(mult*(e.deltaY<0?1.25:.8),1/256,256);showMult();}},{passive:true});
function showMult(){$('bSp').textContent='×'+(mult>=1?NF1.format(mult):'1/'+NF1.format(1/mult));}
const KD={};
addEventListener('keydown',e=>{if(anySheet()||(e.target.closest&&e.target.closest('input,select,textarea')))return;if(e.ctrlKey||e.metaKey)return;const kl=e.key.toLowerCase();
 if(['w','a','s','d','q','e','r','f','z','x',' ','shift','arrowup','arrowdown','arrowleft','arrowright','+','-'].includes(kl)){KD[kl]=1;if(fly&&kl!=='f')fly=null;if(kl===' '||kl.startsWith('arrow'))e.preventDefault();}
 if(kl==='v')$('bMode').click();
 if(kl==='f'&&mode==='fly')aimAct();
 if(kl==='n')$('bComp').click();});
addEventListener('keyup',e=>{KD[e.key.toLowerCase()]=0;});
addEventListener('keydown',e=>{if(e.key==='Escape')closeSheets();});
addEventListener('blur',()=>{for(const k in KD)KD[k]=0;});
const joy={x:0,y:0};{const j=$('joy'),kn=j.firstElementChild;let id=null;
 const set=e=>{const r=j.getBoundingClientRect();let x=(e.clientX-r.left-60)/50,y=(e.clientY-r.top-60)/50;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m;}joy.x=x;joy.y=y;kn.style.transform=`translate(${x*35}px,${y*35}px)`;};
 j.addEventListener('pointerdown',e=>{id=e.pointerId;j.setPointerCapture(id);set(e);fly=null;});
 j.addEventListener('pointermove',e=>{if(e.pointerId===id)set(e);});
 const end=()=>{id=null;joy.x=joy.y=0;kn.style.transform='';};j.addEventListener('pointerup',end);j.addEventListener('pointercancel',end);}
[['bUp',' '],['bDn','shift']].forEach(([b,k])=>{const el=$(b);el.addEventListener('pointerdown',e=>{KD[k]=1;try{el.setPointerCapture(e.pointerId);}catch(_){}fly=null;});['pointerup','pointercancel'].forEach(t=>el.addEventListener(t,()=>KD[k]=0));});
$('bSp').addEventListener('click',()=>{mult=mult>=64?1/8:mult*4;showMult();});
function pickAt(x,y,rad){let best=null,bd=rad;for(const o of LBS){if(!o.on||!o.act)continue;const d=Math.hypot(o.sx-x,o.sy-y);if(d<bd){bd=d;best=o;}}return best;}
let aimed=null;
function aimAct(){if(aimed)act(aimed.act);}
// teclado y joystick, cada cuadro
function inputStep(dt,n){
 const fwdK=(KD.w||KD.arrowup?1:0)-(KD.s||KD.arrowdown?1:0)-joy.y,side=(KD.d||KD.arrowright?1:0)-(KD.a||KD.arrowleft?1:0)+joy.x,vert=(KD[' ']?1:0)-(KD.shift?1:0);
 if(mode==='orbit'){
  const sp=600*dt;if(fwdK||side)panBy(-side*sp,fwdK*sp);
  if(KD.q||KD.e)rotBy(((KD.e?1:0)-(KD.q?1:0))*-400*dt,0);if(KD.r||KD.f)rotBy(0,((KD.r?1:0)-(KD.f?1:0))*300*dt);
  const z=(KD.x||KD['-']||KD.shift?1:0)-(KD.z||KD['+']||KD[' ']?1:0);if(z)zoomAt(innerWidth/2,innerHeight/2,Math.exp(z*1.6*dt));
  orbitCam();
 }else{
  const moving=fwdK||side||vert;const right=tmp.crossVectors(fwd,up).normalize();
  want.set(0,0,0).addScaledVector(fwd,fwdK).addScaledVector(right,side).addScaledVector(up,vert);
  if(want.lengthSq()>1)want.normalize();want.multiplyScalar(moving?n.d*mult:0);
  vel.lerp(want,1-Math.pow(.0005,dt));camL.addScaledVector(vel,dt);
 }}


// ================= PANEL =================
let panelKey='';
const bars=v=>`<div class="bars">${DIMS.map((d,i)=>`<div class="bar"><span>${d}</span><div><span style="width:${v[i]*10}%;background:${DIMC[i]}"></span></div><span>${v[i]}</span></div>`).join('')}</div>`;
const ordTxt=pl=>pl.ord?`${pl.ord}.º planeta de ${pl.sys.n}${pl.count===1?' (su único planeta)':''}`:`el libro no dice su posición`;
const sysDist=(a,b)=>a===b?0:a.W.distanceTo(b.W)/LY;
function yrs(y){if(y<1){const d=y*365.25;return d<1?`${NF.format(d*24)} horas`:`${NF.format(d)} días`;}if(y<1e6)return `${NF.format(y)} años`;if(y<1e9)return `${NF1.format(y/1e6)} millones de años`;return `${NF1.format(y/1e9)} mil millones de años`;}
function tripHTML(a,b){const d=sysDist(a.sys,b.sys);
 if(d===0)return `<div class="trip">${a.n} y ${b.n} giran alrededor de la misma estrella: están a unas ${NF1.format(a.local.distanceTo(b.local)/AU)} UA (veces la distancia Tierra-Sol).</div>`;
 return `<div class="trip">De <b>${a.n}</b> a <b>${b.n}</b>: <b>${fmtLy(d)}</b>${a.sys.real&&b.sys.real?'':' (ilustrativo)'}<br>La luz tarda ${yrs(d)} · una nave al 10% de la luz, ${yrs(d*10)} · la sonda Voyager 1, unos ${yrs(d*17600)} · <b>un crucero de la Cofradía: casi al instante</b>.</div>`;}
function libChips(pl){const es=BOOK.filter(b=>b[3].includes(pl.id));return es.length?`<h3>Del Libro del Imperio</h3><div class="chips">${es.map(b=>`<button class="chip book" data-act="book:${b[0]}">${b[1]}</button>`).join('')}</div>`:'';}
function panelHTML(){
 const pl=ctx.pl||lastPl,s=ctx.site;const own=F[pl.owner];const earth=PLANETS.find(p=>p.id==='tierra'),arr=PLANETS[0];
 const head=t=>`<div class="lv">Nivel ${L+1} de 8 · ${LEVELS[L].k}: ${LEVELS[L].s}</div><h2>${t}</h2>`;
 const nav=`<div class="row">${L>0?`<button data-act="lvl:${L-1}">Acercar ◀</button>`:''}${L<7?`<button data-act="lvl:${L+1}">Alejar ▶</button>`:''}</div>`;
 let h='';
 if(L===0&&s){h=head(s.n)+`<p class="sub">${pl.n} · ${pl.ownerTxt}</p><p>${s.desc}</p>`+(s.cityOn?(s.city?`<h3>La ciudad</h3><p>${NF.format(s.houseCount)} casas y edificios, ${NF.format(s.globeCount)} globos de luz sobre las calles, ornitópteros y una fragata en el campo de aterrizaje.</p><div class="chips">${CITY_D.map((d,i)=>`<button class="chip" data-act="cityd:${i}">${d[0]}</button>`).join('')}</div><p class="note">El libro no da un plano de Arrakeen: el trazado de calles está generado por código, con los lugares que sí menciona la historia.</p>`:'<p class="note">Cargando la ciudad…</p>'):'')+
  (s.in?`<h3>${s.court?'Quién está aquí':'Qué hay aquí'}</h3><ul>${s.in.map(p=>`<li><b>${p[0]}</b>: ${p[1]}</li>`).join('')}</ul>`:`<p class="note">En este lugar no hay una corte. Prueba Arrakeen, Sietch Tabr, el Castillo de Caladan, la Fortaleza Harkonnen o el Palacio Imperial.</p>`)+
  (s.court&&s.kind==='castle'?`<h3>Los cargos de una casa noble</h3><ul>${ROLES.map(r=>`<li><b>${r[0]}</b>: ${r[1]}</li>`).join('')}</ul>`:'')+libChips(pl);}
 else if(L<=1){h=head(`Lugares de ${pl.n}`)+(s?`<p><b style="color:var(--sand)">${s.n}</b>: ${s.desc}</p>`:'')+
  `<p class="note">Un planeta es enorme: unos 12.800 km de diámetro, como la Tierra. Aquí solo están los lugares clave de la historia. Baja a uno para entrar y ver quién vive ahí.</p><div class="chips">${pl.sites.map(x=>`<button class="chip${x===s?' on':''}" data-act="site:${pl.id}:${x.id}">${x.n}</button>`).join('')}</div>`+(s&&s.in?`<div class="row"><button data-act="site0:${pl.id}:${s.id}">Entrar a ${s.n}</button></div>`:'')+libChips(pl);}
 else if(L===2){h=head(pl.n+(pl.alt?` <span style="font-size:18px;color:var(--dim)">(${pl.alt})</span>`:''))+
  `<dl><dt>Manda</dt><dd><span style="color:${own.c}">●</span> ${pl.ownerTxt}</dd><dt>Estrella</dt><dd>${pl.sys.n}${pl.sys.note?` (${pl.sys.note})`:''}</dd><dt>Posición</dt><dd>${ordTxt(pl)}</dd><dt>Se dedica a</dt><dd>${pl.does}</dd></dl><p>${pl.desc}</p>${pl.moonTxt?`<p>${pl.moonTxt}</p>`:''}`+
  (pl.id!=='tierra'?tripHTML(earth,pl):'')+(pl.id!=='arrakis'&&pl.id!=='tierra'?tripHTML(pl,arr):'')+
  (pl.sites.length?`<h3>Lugares para visitar</h3><div class="chips">${pl.sites.map(x=>`<button class="chip" data-act="site:${pl.id}:${x.id}">${x.n}</button>`).join('')}</div>`:'')+libChips(pl)+
  ((POWER.find(r=>r[0]===pl.owner))?`<h3>Poder de ${own.n}</h3>${bars(POWER.find(r=>r[0]===pl.owner)[2])}`:'')+
  `<p><a href="https://dune.fandom.com/wiki/${pl.link}" target="_blank" rel="noopener">Ver imágenes de ${pl.n} en la wiki de Dune</a> <span class="note">(en inglés, pero las imágenes se entienden solas)</span></p>`;}
 else if(L===3){const st=ctx.sys;h=head(`Sistema de ${st.n}`)+(st.fact?`<p>${st.fact}</p>`:'')+
  (st.planets.length?`<p>${st.planets.map(p=>`${p.n}: ${ordTxt(p)}`).join('. ')}. Los demás planetas no tienen nombre en la historia; aquí aparecen como ilustración.</p>`:'')+
  `<p>${st.id==='sol'?'Nuestro sistema solar.':st.real?`${st.n} es una estrella real a ${fmtLy(st.dist)} de la Tierra.`:`${st.n} es una estrella inventada por el libro: su posición en este mapa es ilustrativa.`}</p>`+
  `<p class="note">Todo está a escala real: al lado de sus órbitas los planetas son puntitos. Por eso cada uno lleva un punto de color y su nombre.</p>`;}
 else if(L===4){h=head('El Imperio, alrededor de la Tierra')+`<p>Todas las estrellas que nombra el libro están a menos de unos 500 años luz de nosotros. Para la luz son siglos de viaje; para un crucero de la Cofradía, un salto.</p>`+
  `<div class="row"><button data-act="real">${realOn?'Ocultar':'Mostrar'} distancias desde la Tierra</button></div>`+
  `<p class="note">Muchas estrellas reales de Dune están a menos de 20 años luz del Sol, amontonadas. Si un nombre se esconde, acércate y aparece.</p><h3>Planetas misteriosos y tesoros</h3><ul><li><b>Arrakis</b>: la especia, la "fuente de la juventud" del Imperio.</li><li><b>Tupile</b>: planeta refugio de las Casas derrotadas. Solo la Cofradía sabe dónde está, por eso no aparece en el mapa.</li><li><b>Hagal</b>: el Planeta Joya, ya agotado por la minería.</li><li><b>Harmonthep</b>: un planeta de Delta Pavonis que ya no existe.</li><li><b>Ecaz</b>: madera niebla. <b>Salusa y III Delta Kaising</b>: hilo shiga. <b>Chusuk</b>: instrumentos.</li></ul>`+
  `<h3>Títulos de los jefes de Casa</h3><div class="rank"><div><span style="width:100%">Emperador Padishah</span></div><div><span style="width:88%">Archiduque</span></div><div><span style="width:76%">Duque · Leto</span></div><div><span style="width:64%">Conde · Fenring</span></div><div><span style="width:52%">Vizconde</span></div><div><span style="width:42%">Barón · Vladimir</span></div></div>`+
  `<h3>Planetas del mapa</h3><div class="chips">${PLANETS.map(p=>`<button class="chip" data-act="planet:${p.id}"><i style="background:${F[p.owner].c}"></i>${p.n}</button>`).join('')}</div>`;}
 else if(L===5){h=head('La Vía Láctea')+`<p>Nuestra galaxia mide unos 100.000 años luz de lado a lado y tiene cientos de miles de millones de estrellas. El Sol está a unos 26.000 años luz del centro.</p><p>Todo el Imperio de Dune, como lo cuenta el primer libro, cabe en una burbuja diminuta alrededor del Sol: a esta distancia es casi un solo punto.</p>`+
  `<h3>Los cinco poderes del Imperio</h3>`+['corrino','landsraad','guild','bg','choam'].map(k=>{const r=POWER.find(x=>x[0]===k);return `<p class="note"><b style="color:${F[k].c}">${r[1]}</b>: ${r[3]}</p>`;}).join('')+`<div class="row"><button data-act="power">Ver la tabla de poder</button></div>`;}
 else if(L===6){h=head('El Grupo Local')+`<p>Por encima de nuestra galaxia hay más: la Vía Láctea forma parte de un grupo de varias decenas de galaxias. La más grande es Andrómeda, a unos 2,5 millones de años luz. Las Nubes de Magallanes son pequeñas galaxias que giran alrededor de la nuestra.</p><p>En los libros de Dune nunca se habla de viajar a otras galaxias: toda la historia ocurre en la nuestra, y en un rincón muy pequeño.</p><div class="chips">${GALS.map(g=>`<button class="chip" data-act="gal:${g.n}">${g.n}</button>`).join('')}</div>`;}
 else{h=head('El universo observable')+`<p>Es todo lo que podemos ver desde la Tierra: una esfera de unos 93.000 millones de años luz de diámetro, con cientos de miles de millones de galaxias agrupadas en filamentos, como una telaraña cósmica.</p><p>Cada puntito de luz aquí es una galaxia entera. La Vía Láctea es uno de ellos, y el Imperio de Dune es una mota dentro de ese puntito.</p><p class="note">La forma exacta de la telaraña en este mapa es ilustrativa.</p>`;}
 const ctr=mode==='orbit'?`<p class="note" style="border-top:1px solid var(--line);margin-top:10px;padding-top:8px"><b>Modo Explorar</b>: ${touch?'un dedo mueve el mapa, dos dedos acercan y giran, toca un nombre para ir.':'arrastra para mover el mapa, clic derecho (o Ctrl + arrastrar) para girar e inclinar, rueda para acercarte a donde apuntas, doble clic para ir a un punto. Teclado: W A S D mueven, Q E giran, R F inclinan, Z X acercan. N mira al norte. V cambia a modo Volar.'}</p>`:`<p class="note" style="border-top:1px solid var(--line);margin-top:10px;padding-top:8px"><b>Modo Volar</b>: ${touch?'Joystick para moverte · arrastra para mirar · Subir/Bajar · el botón ×1 cambia la velocidad · toca un nombre para viajar.':'Haz clic en el espacio para volar: W A S D para moverte, ratón para mirar, Espacio sube, Shift baja, rueda cambia la velocidad, F viaja a lo que apuntas, Esc suelta el ratón. También puedes hacer clic en cualquier nombre.'}</p>`;
 return h+nav+ctr;
}
function crumbHTML(){const pl=ctx.pl||lastPl,s=ctx.site||pl.sites[0];const it=[['Universo',7],['Grupo Local',6],['Vía Láctea',5],['Imperio',4],['Sistema '+(ctx.sys||pl.sys).n,3],[pl.n,2]];if(s)it.push([s.n,1],['Casa',0]);return it.filter(x=>x[1]>=L).map((x,i)=>(i?'<span aria-hidden="true">›</span>':'')+`<button data-act="lvl:${x[1]}">${x[0]}</button>`).join('');}
$('ladder').innerHTML=LEVELS.map((l,i)=>i).reverse().map(i=>`<button id="lv${i}" data-act="lvl:${i}">${i+1}. ${LEVELS[i].k}<small>${LEVELS[i].s}</small></button>`).join('');
$('bMin').addEventListener('click',()=>{const p=$('panel');p.classList.toggle('min');const mn=p.classList.contains('min');$('bMin').textContent=mn?'▴':'▾';document.body.classList.toggle('pOpen',!mn);});
if(touch){$('panel').classList.add('min');$('bMin').textContent='▴';}

$('tlist').innerHTML=PLANETS.map(p=>`<section><h4><span style="color:${F[p.owner].c}">●</span> ${p.n}</h4><p class="note" style="margin:0 0 6px">${F[p.owner].n} · ${p.sys.n}</p><div class="chips"><button class="chip" data-act="planet:${p.id}">Planeta entero</button>${p.sites.map(s=>`<button class="chip" data-act="site:${p.id}:${s.id}">${s.n}</button>`).join('')}</div></section>`).join('')+
 `<section><h4>Escalas grandes</h4><div class="chips"><button class="chip" data-act="imperio">El Imperio</button><button class="chip" data-act="galaxia">Vía Láctea</button><button class="chip" data-act="grupo">Grupo Local</button><button class="chip" data-act="lvl:7">Universo</button></div></section>`;
$('pgrid').innerHTML=POWER.map(r=>{const t=r[2].reduce((a,b)=>a+b,0);return `<div class="pcard"><h4 style="color:${F[r[0]].c}">${r[1]}<span class="tot">${t}/50</span></h4><p>${r[3]}</p>${bars(r[2])}</div>`;}).join('');
function openSheet(id){closeSheets();$(id).hidden=false;if(locked)document.exitPointerLock();for(const k in KD)KD[k]=0;}
function closeSheets(){document.querySelectorAll('.sheet').forEach(s=>s.hidden=true);}
$('bTravel').onclick=()=>openSheet('travel');$('bPower').onclick=()=>openSheet('power');$('bDist').onclick=()=>{openSheet('dist');calc();};
$('bBook').onclick=()=>openBook();
$('bFull').onclick=()=>{const d=document;if(d.fullscreenElement){d.exitFullscreen&&d.exitFullscreen();return;}const el=d.documentElement;const r=el.requestFullscreen?el.requestFullscreen():null;if(r&&r.catch)r.catch(()=>toast('Aquí no se puede poner pantalla completa. Usa la versión descargable y ábrela en tu navegador.'));else if(!r)toast('Aquí no se puede poner pantalla completa. Usa la versión descargable.');};
document.addEventListener('fullscreenchange',()=>{$('bFull').textContent=document.fullscreenElement?'Salir de pantalla completa':'Pantalla completa';setTimeout(resize,50);});
document.querySelectorAll('.sheet').forEach(s=>s.addEventListener('click',e=>{if(e.target===s||e.target.closest('[data-close]'))closeSheets();}));
function setReal(v){realOn=v;$('bReal').setAttribute('aria-pressed',v);realG.visible=v;panelKey='';}
$('bReal').onclick=()=>{setReal(!realOn);if(realOn)travel(P.imperio());};
const opts=PLANETS.map(p=>`<option value="${p.id}">${p.n}</option>`).join('');$('dFrom').innerHTML=opts;$('dTo').innerHTML=opts;$('dFrom').value='tierra';$('dTo').value='arrakis';
function calc(){const a=PLANETS.find(p=>p.id===$('dFrom').value),b=PLANETS.find(p=>p.id===$('dTo').value);const d=sysDist(a.sys,b.sys);
 if(a===b){$('dOut').innerHTML='<p class="note">Elige dos planetas distintos.</p>';return;}
 if(d===0){$('dOut').innerHTML=tripHTML(a,b);return;}
 const rows=[['La luz','300.000 km por segundo','#ffd27a'],['Nave al 10% de la luz','una nave rapidísima imaginaria','#ff9f1c'],['Sonda Voyager 1','17 km por segundo, nuestra nave más lejana','#ff6b4a']];
 const vals=[d,d*10,d*17600],mx=Math.log10(vals[2]*10);
 $('dOut').innerHTML=`<p style="font-size:18px">De <b style="color:var(--sand)">${a.n}</b> a <b style="color:var(--sand)">${b.n}</b>: <b style="color:var(--teal)">${fmtLy(d)}</b> (unos ${NF.format(d*LY/1e12)} billones de km)${a.sys.real&&b.sys.real?'':'. <span class="note">Una de las dos estrellas es inventada, así que la distancia es ilustrativa.</span>'}</p>
 <div class="tbars">${rows.map((r,i)=>`<div class="tb"><div>${r[0]}<small>${r[1]}</small></div><div class="tr"><span style="width:${clamp(Math.log10(vals[i]*10)/mx*100,8,100)}%;background:${r[2]}">${yrs(vals[i])}</span></div></div>`).join('')}
 <div class="tb"><div>Crucero de la Cofradía<small>plegando el espacio con un Navegante</small></div><div class="tr"><span style="width:4%;background:var(--teal)"></span><em>casi al instante</em></div></div></div>
 <p class="note">El salto del crucero es casi instantáneo; lo que toma horas o días es subir las naves a bordo, las escalas y bajar al planeta.</p>`;}
$('dFrom').onchange=calc;$('dTo').onchange=calc;
$('dTab').innerHTML='<thead><tr><th>Planeta</th><th>Estrella</th><th>Distancia</th><th>La luz tarda</th></tr></thead><tbody>'+PLANETS.filter(p=>p.id!=='tierra').map(p=>({p,d:sysDist(p.sys,SYS.sol)})).sort((a,b)=>a.d-b.d).map(({p,d})=>`<tr><td>${p.n}</td><td>${p.sys.n}${p.sys.real?'':' *'}</td><td class="n">${fmtLy(d)}</td><td class="n">${yrs(d)}</td></tr>`).join('')+'</tbody>';
let bkCur=0,bkFilter='';
function bkRender(){const q=bkFilter.trim().toLowerCase();const here=(ctx.pl||lastPl);
 const list=BOOK.map((b,i)=>({b,i})).filter(({b})=>!q||(b[1]+' '+b[4]).toLowerCase().includes(q));
 const near=list.filter(({b})=>b[3].includes(here.id)),cats=[...new Set(BOOK.map(b=>b[2]))];
 let h='';if(near.length&&!q)h+=`<h5>Sobre ${here.n}</h5>`+near.map(({b,i})=>`<button data-bk="${i}" class="${i===bkCur?'on':''}">${b[1]}</button>`).join('');
 cats.forEach(c=>{const it=list.filter(({b})=>b[2]===c);if(it.length)h+=`<h5>${c}</h5>`+it.map(({b,i})=>`<button data-bk="${i}" class="${i===bkCur?'on':''}">${b[1]}</button>`).join('');});
 $('bkList').innerHTML=h||'<p class="note" style="padding:10px">No encontré nada con esa palabra.</p>';}
function bkShow(i,anim){bkCur=(i+BOOK.length)%BOOK.length;const b=BOOK[bkCur],a=$('bkArt');
 const draw=()=>{const pls=b[3].map(id=>PLANETS.find(p=>p.id===id)).filter(Boolean);
  a.innerHTML=`<div class="cat">${b[2]}</div><h3>${b[1]}</h3>${b[4].split('|').map(t=>`<p>${t}</p>`).join('')}${pls.length?`<div class="chips">${pls.map(p=>`<button class="chip" data-act="planet:${p.id}">Ir a ${p.n}</button>`).join('')}</div>`:''}<div class="pg"><button data-bkgo="-1">◀ Anterior</button><span>Página ${bkCur+1} de ${BOOK.length}</span><button data-bkgo="1">Siguiente ▶</button></div>`;
  a.classList.remove('flip');};
 if(anim&&!reduce){a.classList.add('flip');setTimeout(draw,230);}else draw();bkRender();}
function openBook(id){openSheet('book');const i=id?BOOK.findIndex(b=>b[0]===id):BOOK.findIndex(b=>b[3].includes((ctx.pl||lastPl).id));bkShow(i<0?0:i,false);}
$('bkList').addEventListener('click',e=>{const b=e.target.closest('[data-bk]');if(b)bkShow(+b.dataset.bk,true);});
$('bkArt').addEventListener('click',e=>{const b=e.target.closest('[data-bkgo]');if(b)bkShow(bkCur+(+b.dataset.bkgo),true);});
$('bkQ').addEventListener('input',e=>{bkFilter=e.target.value;bkRender();});
addEventListener('keydown',e=>{if($('book').hidden||(e.target.closest&&e.target.closest('input')))return;if(e.key==='ArrowRight')bkShow(bkCur+1,true);if(e.key==='ArrowLeft')bkShow(bkCur-1,true);});

// ================= BUCLE =================
function resize(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;if(w<860)cam.setViewOffset(w,h,0,touch?0:h*.18,w,h);else cam.setViewOffset(w,h,-Math.min(220,w*.12),0,w,h);cam.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
PLANETS.forEach(pl=>texJob(pl,128,20));runJobs(1e9);
PLANETS.forEach(pl=>texJob(pl,pl.main?1024:512,1));
camL.copy(V(.15,.8,.58).normalize().multiplyScalar(1300*LY));fwd.copy(camL).negate().normalize();setOrbit(V(0,0,0),camL);
setTimeout(()=>{const l=$('loading');l.style.opacity=0;setTimeout(()=>l.remove(),700);travel(P.planet(PLANETS[0]));},900);

function fmtSpeed(v){if(v<1)return `${NF.format(v*1000)} m/s`;if(v<1e6)return `${NF.format(v)} km/s`;if(v<.05*AU)return `${NF1.format(v/1e6)} millones de km/s`;if(v<.05*LY)return `${NF1.format(v/AU)} UA/s`;if(v<1e6*LY)return `${NF1.format(v/LY)} años luz/s`;return `${NF1.format(v/LY/1e6)} millones de años luz/s`;}
function fmtDist(d){if(d<1)return `${NF.format(d*1000)} m`;if(d<1e7)return `${NF.format(d)} km`;if(d<.1*LY)return `${NF1.format(d/AU)} UA`;return fmtLy(d/LY);}
function computeLevel(n){
 const sys=anchor;let lv;ctx={pl:null,site:null,sys};
 const pl=n.pl;let dpl=1e300;if(pl){plPos(pl,tmp);dpl=tmp.distanceTo(camL);}
 const dStar=relW(sys.W,tmp).distanceTo(camL),dSun=relW(ORIGIN,tmp).distanceTo(camL),dGC=relW(GC_W,tmp).distanceTo(camL);
 if(pl&&dpl<pl.R*125){ctx.pl=pl;const alt=dpl-pl.R;
  let bs=null,bd=1e300;for(const s of pl.sites){sitePos(s,tmp);const d=tmp.distanceTo(camL);if(d<bd){bd=d;bs=s;}}
  if(alt<12&&bd<14){lv=0;ctx.site=bs;}else if(alt<5000&&bs){lv=1;ctx.site=bd<9000?bs:null;}else lv=2;}
 else if(dStar<Math.max(sys.amax*6,40*AU))lv=3;
 else if(dSun<5000*LY)lv=4;else if(dGC<160000*LY)lv=5;else if(dSun<2.5e7*LY)lv=6;else lv=7;
 if(lv===3&&sys.planets[0])ctx.pl=sys.planets[0];
 if(ctx.pl)lastPl=ctx.pl;return lv;}
let last=performance.now(),time=0;const vel=V(),want=V(),upT=V();
function loop(now){
 const dt=Math.min((now-last)/1000,.05);last=now;time+=dt;
 runJobs(6);rebase();
 const n=nearest();
 if(fly){fly.t=Math.min(1,fly.t+dt/fly.dur);const k=fly.t<.5?4*fly.t**3:1-((-2*fly.t+2)**3)/2;
  const A=relS(fly.st.sys,fly.st.local,V()),B=fly.place.pt(V());
  const foc=A.lerp(B,k);const lnd=(1-k)*(1-k)*fly.a+2*k*(1-k)*fly.b+k*k*fly.c;
  tmp.copy(fly.dir0).lerp(fly.dir1,k).normalize();camL.copy(foc).addScaledVector(tmp,Math.exp(lnd));fwd.copy(tmp).negate();
  if(fly.t>=1){const pl0=fly.place;fly=null;vel.set(0,0,0);if(mode==='orbit')setOrbit(pl0.pt(V()),camL);}}
 else inputStep(dt,n);
 if(n.pl){const ga=groundAlt(n.pl);const mn=mode==='orbit'?.01:.04;if(ga<mn){plPos(n.pl,tmp);tmp2.copy(camL).sub(tmp).normalize();camL.addScaledVector(tmp2,mn-ga);if(mode==='orbit'&&!fly)fwd.copy(T).sub(camL).normalize();}}
 if(fly||mode==='fly'){upT.set(0,1,0);if(n.pl){plPos(n.pl,tmp);const dc=tmp.distanceTo(camL);const w=clamp((n.pl.R*5-dc)/(n.pl.R*2.5),0,1);if(w>0){tmp2.copy(camL).sub(tmp).normalize();upT.lerp(tmp2,w).normalize();}}
  up.lerp(upT,1-Math.pow(.02,dt)).normalize();if(Math.abs(fwd.dot(up))>.985)fwd.addScaledVector(up,-fwd.dot(up)*.03).normalize();}
 cam.position.copy(camL);mtx.lookAt(ORIGIN,fwd,up);cam.quaternion.setFromRotationMatrix(mtx);cam.updateMatrixWorld();
 SYSL.forEach(s=>relW(s.W,s.g.position));
 ROOT.forEach(o=>relW(o.userData.W,o.position));sky.position.copy(camL);
 sunL.position.set(0,0,0);
 L=computeLevel(n);
 const key=L+'|'+(ctx.pl&&ctx.pl.id)+'|'+(ctx.site&&ctx.site.id)+'|'+ctx.sys.id+'|'+realOn;
 if(key!==panelKey){panelKey=key;$('pbody').innerHTML=panelHTML();$('crumb').innerHTML=crumbHTML();document.querySelectorAll('#ladder button').forEach(b=>b.classList.toggle('on',b.id==='lv'+L));}
 if(ctx.pl&&L<=2)queueHi(ctx.pl);
 {const sA=PLANETS[0].sites[0];if(!sA.city&&ctx.pl===PLANETS[0]&&L<=1){sitePos(sA,tmp);if(tmp.distanceTo(camL)<4000){buildCity(sA,sA.g);panelKey='';}}
  if(sA.thopsF&&ctx.pl===PLANETS[0]&&L<=1&&!reduce)sA.thopsF.forEach(f=>{f.a+=f.sp*dt;f.o.position.set(f.cx+Math.cos(f.a)*f.r,f.h,f.cz+Math.sin(f.a)*f.r);f.o.rotation.y=-f.a+(f.sp>0?0:Math.PI);f.o.userData.w.forEach((w,i)=>w.rotation.z=Math.sin(time*40+i)*.35);});}
 if(ctx.pl&&L<=1)for(const s of ctx.pl.sites)if(!s.cap){sitePos(s,tmp);if(tmp.distanceTo(camL)<8000){buildCap(s);break;}}
 SYSL.forEach(s=>{relW(s.W,tmp);const d=tmp.distanceTo(camL);const gs=Math.max(s.R*7,d*(L>=5?.004:.018));s.glow.scale.set(gs,gs,1);s.glow.visible=L<=5;s.glow.material.opacity=L===5?.5:1;
  const inSys=s===anchor&&L<=3;s.planets.forEach(p=>{p.orbits.forEach(o=>o.visible=inSys);p.marker.visible=s===anchor&&(L===3||(L===2&&p!==ctx.pl));});});
 GHOSTS.forEach(gh=>gh.orb.visible=gh.sys===anchor&&L<=3);
 PLANETS.forEach(pl=>{if(pl.cloud&&!reduce)pl.cloud.rotation.y+=dt*.004;
  pl.moonObjs.forEach(mo=>{const b=(reduce?0:time)*mo.sp*.1+mo.a;mo.m.position.set(pl.local.x+Math.cos(b)*mo.r,pl.local.y+Math.sin(b)*mo.r*.1,pl.local.z+Math.sin(b)*mo.r);});
  pl.sites.forEach(st=>{if(st.people)st.people.forEach(q=>q.sp.visible=L===0&&ctx.site===st&&(!st.cityOn||sitePos(st,tmp2).distanceTo(camL)<2.2));});});
 milky.material.opacity=L<=4?.5:.85;hood.visible=L<=5;hood.material.opacity=L===4?.9:.45;
 sky.visible=L<=4;web.visible=L>=6;web.material.opacity=L===7?.85:.3;
 GALS.forEach(g=>{g.obj.visible=L>=5;g.core.visible=L>=5;});
 const Wd=innerWidth,H=innerHeight;let bestAim=null,ba=140;const placed=[];
 for(const o of LBS_S){let op=o.rule(L,ctx);
  if(op>0){o.getPos(tmp);tmp.project(cam);if(tmp.z>1||Math.abs(tmp.x)>1.1||Math.abs(tmp.y)>1.1)op=0;}
  if(op<=0){if(o.on){o.e.style.display='none';o.on=false;o.e.classList.remove('aim');}continue;}
  const sx=(tmp.x*.5+.5)*Wd,sy=(-tmp.y*.5+.5)*H;
  if(o.pr>=0){if(!o.w){o.e.style.display='block';o.w=o.e.offsetWidth;o.h=o.e.offsetHeight;if(!o.on)o.e.style.display='none';}const y0=o.pr===0?sy+4:sy-o.h,x0=sx-o.w/2;let hit=false;for(const r of placed){if(x0<r[2]&&x0+o.w>r[0]&&y0<r[3]&&y0+o.h>r[1]){hit=true;break;}}if(hit){if(o.on){o.e.style.display='none';o.on=false;}continue;}placed.push([x0,y0,x0+o.w,y0+o.h]);}
  if(!o.on){o.e.style.display='block';o.on=true;}
  o.sx=sx;o.sy=sy;
  o.e.style.opacity=op;o.e.style.transform=`translate(${o.sx}px,${o.sy}px) translate(-50%,${o.e.classList.contains('dist')?'4px':'-100%'})`;
  if(o.act){const d=Math.hypot(o.sx-Wd/2,o.sy-H/2);if(d<ba){ba=d;bestAim=o;}}}
 if(aimed!==bestAim){if(aimed)aimed.e.classList.remove('aim');aimed=bestAim;}
 if(aimed)aimed.e.classList.toggle('aim',locked);
 $('aim').textContent=aimed?`F o clic: viajar a ${aimed.e.querySelector('b')?aimed.e.querySelector('b').textContent:''}`:'';
 $('needle').style.transform=`rotate(${mode==="orbit"?-OB.az:-Math.atan2(-fwd.dot(V().crossVectors(V(0,1,0).addScaledVector(up,-up.y).normalize(),up)),fwd.dot(V(0,1,0).addScaledVector(up,-up.y).normalize()))}rad)`;
 const spd=n.d*mult;
 $('hud').innerHTML=fly?`<span>Viajando a <b>${fly.place.name}</b>…</span>`:mode==='orbit'?`<span><b>Explorar</b> · ${touch?'1 dedo: mover · 2 dedos: acercar y girar':'arrastra: mover · clic derecho: girar · rueda: acercar · doble clic: ir'}</span>`+(n.pl&&n.alt<n.pl.R*20?`<span>Altura <b>${fmtDist(Math.max(0,groundAlt(n.pl)))}</b></span>`:''):`<span><b>Volar</b> · Velocidad <b>${fmtSpeed(spd)}</b> ×${mult>=1?NF1.format(mult):'1/'+NF1.format(1/mult)}</span>`+(n.pl&&n.alt<n.pl.R*20?`<span>Altura <b>${fmtDist(Math.max(0,groundAlt(n.pl)))}</b> sobre ${n.pl.n}</span>`:`<span>Lo más cercano a <b>${fmtDist(n.d)}</b></span>`)+(L>=3&&L<=5?`<span>Tierra a <b>${fmtDist(relW(ORIGIN,tmp).distanceTo(camL))}</b></span>`:'');
 R.render(S,cam);requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
