const PROYECTO = {
  nombre: 'ALTÉRIA RESIDENCES',
  bienvenida: 'Una nueva perspectiva de vivir la ciudad',
  descripcion: 'Arquitectura contemporánea, espacios diseñados para disfrutar y vistas panorámicas que transforman tu experiencia de vivir.',
  pisos: [5, 35],
  precios: 'Desde US$ 195,000 hasta US$ 315,000, según tipología',
  velocidadVideos: 2.4,   // videos 1 y 2; 1 es la velocidad original
  velocidadGiros: 1.7,    // giro hacia los lados del edificio
  velocidadVuelo: 1.4,    // bajada del edificio a la planta
  aviso: 'Superficies, precios y disponibilidad referenciales.'
};

// Completa lo que tengas y "Agenda tu visita" lo muestra solo.
// whatsapp: número con código de país y sin signos, por ejemplo '51999999999'.
const CONTACTO = { whatsapp: '', correo: '', direccion: '' };

// Aquí se cambian las fichas, las zonas de la planta y las fotos de cada tipología.
// La tipología con fotos abre el recorrido interior. Con "fotos: []" solo muestra su ficha.
// "dia" es la misma foto de día, para el botón Día / Noche. Si falta, el botón no aparece.
// "encuadre" es la parte de la foto que siempre se ve completa: izquierda, arriba, derecha y abajo, de 0 a 1.
// "foco" es el punto donde empieza la foto en el celular, de 0 (izquierda) a 1 (derecha). Los dos son opcionales.
// Las fotos deben ser horizontales de 16:9.
// Para abrir otra: fotos: [{ nombre: 'Sala', src: 'media/b-sala.jpg' }, ...]
const FOTOS = [
  { nombre: 'Sala', src: 'media/sala.jpg', dia: 'media/sala-dia.jpg', encuadre: [.02, .05, .98, .92], foco: .5 },
  { nombre: 'Kitchenette', src: 'media/kitchenette.jpg', dia: 'media/kitchenette-dia.jpg', encuadre: [.03, .02, .98, .9], foco: .52 },
  { nombre: 'Dormitorio', src: 'media/dormitorio.jpg', dia: 'media/dormitorio-dia.jpg', encuadre: [.01, .03, .98, .92], foco: .3 }
];

// "zona" es el contorno en coordenadas de la planta (2000 x 1125). "centro" es donde va el nombre.
const TIPOLOGIAS = [
  // letra: identifica el departamento, por ejemplo 12A. precio: escribe el monto, por ejemplo 'US$ 230,000'.
  { letra: 'A', precio: '', nombre: 'ALTÉRIA SIGNATURE', corto: 'Signature', dormitorios: 3, techado: 120, terraza: 18, banos: 3, estacionamientos: 2, color: '#e0bd86',
     centro: [985, 350], fotos: FOTOS,
    zona: '732,228 750,221 800,208 850,201 900,197 950,195 1000,194 1050,196 1100,199 1150,205 1200,213 1250,222 1268,227 1270,268 1271,457 1030,457 1027,452 970,452 968,457 729,457 729,268' },
  { letra: 'B', precio: '', nombre: 'ALTÉRIA URBAN', corto: 'Urban', dormitorios: 2, techado: 105, terraza: 12, banos: 2, estacionamientos: 1, color: '#93b8cf',
     centro: [1410, 505], fotos: [],
    zona: '1280,228 1300,234 1350,251 1400,272 1450,296 1482,304 1484,345 1489,347 1496,368 1508,410 1517,445 1520,465 1558,464 1566,500 1571,540 1572,590 1569,640 1564,674 1520,675 1517,678 1284,678 1284,455 1285,300 1297,274 1281,266' },
  { letra: 'C', precio: '', nombre: 'ALTÉRIA FAMILY', corto: 'Family', dormitorios: 4, techado: 155, terraza: 22, banos: 3, estacionamientos: 2, color: '#3d68ad',
     centro: [1060, 820], fotos: [],
    zona: '733,684 968,684 968,693 1012,694 1030,692 1030,685 1518,685 1516,692 1505,735 1494,790 1490,813 1470,812 1396,849 1396,898 1350,918 1300,932 1278,939 1250,943 1200,952 1150,960 1100,966 1050,968 1000,969 950,967 900,963 850,955 800,943 750,930 732,924' },
  { letra: 'D', precio: '', nombre: 'ALTÉRIA GRAND', corto: 'Grand', dormitorios: 4, techado: 145, terraza: 20, banos: 3, estacionamientos: 2, color: '#f3ead8',
     centro: [592, 570], fotos: [],
    zona: '719,232 650,254 600,276 552,298 524,308 526,344 512,347 503,370 492,420 482,447 480,463 437,466 430,540 431,600 434,640 440,667 480,666 482,690 490,730 500,770 507,790 512,813 527,826 550,843 600,871 650,895 700,914 721,922 721,683 713,683 713,455 714,300 719,268' }
];
