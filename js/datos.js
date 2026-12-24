// Todo lo que cambia según el negocio y según la hora.
// Las conversaciones, productos y pedidos son ejemplos; los precios de VANTIA salen del catálogo.

export const WA = '523111390156';
export const CATALOGO = 'https://ikercordova.github.io/vantia-catalogo/';

export const COLORES = [
  { id: 'rojo', n: 'Rojo', c: '#d9122e' },
  { id: 'mostaza', n: 'Mostaza', c: '#e0a010' },
  { id: 'verde', n: 'Verde', c: '#1c7a4c' },
  { id: 'azul', n: 'Azul', c: '#1d4fd0' },
  { id: 'rosa', n: 'Rosa', c: '#d94f86' },
  { id: 'negro', n: 'Negro', c: '#1a1a1a' }
];

export const GIROS = {
  restaurante: {
    busca: 'Comida cerca de mí', campana: 'Hoy se cena aquí', n: 'Restaurante', lista: 'menú', Lista: 'Menú', accion: 'Reservar', frase: 'Comida hecha al momento',
    items: [['Tacos de camarón', 'Orden de tres', 129], ['Agua de jamaica', 'Vaso grande', 45], ['Salsa de la casa', 'Para llevar', 60], ['Orden mixta', 'Para compartir', 245]],
    dudas: ['¿Tienen mesa?', '¿A qué hora cierran?', '¿Dónde están?', '¿Hacen envíos?', '¿Me mandan el menú?', '¿Aceptan tarjeta?', '¿Abren el domingo?'],
    chat: [['c', 'Hola, ¿tienen mesa para 4 hoy?'], ['n', 'Hola, sí tenemos lugar. ¿A qué hora los esperamos?'], ['c', 'A las 8'], ['n', '¿A nombre de quién la dejo?'], ['c', 'Ana'], ['n', 'Listo, Ana. Mesa para 4, hoy a las 8:00 p.m.']],
    panel: ['Reservaciones de hoy', [['Ana', 'Mesa para 4', '20:00'], ['Luis', 'Mesa para 2', '20:30'], ['Sofía', 'Pedido para llevar', '20:45'], ['Marco', 'Mesa para 6', '21:15']]],
    noche: ['¿Abren mañana?', 'Sí, desde las 8:00 a.m. ¿Les aparto mesa?']
  },
  barberia: {
    busca: 'Barbería cerca de mí', campana: 'Hoy toca corte', n: 'Barbería', lista: 'lista de servicios', Lista: 'Servicios', accion: 'Agendar', frase: 'Corte y barba con cita',
    items: [['Corte clásico', '40 minutos', 180], ['Arreglo de barba', '30 minutos', 140], ['Cera para peinar', 'Frasco de 100 g', 190], ['Corte y barba', '60 minutos', 290]],
    dudas: ['¿Tienen lugar hoy?', '¿Cuánto cuesta el corte?', '¿Dónde están?', '¿Es con cita?', '¿Atienden niños?', '¿Aceptan tarjeta?', '¿Abren el domingo?'],
    chat: [['c', 'Hola, ¿tienen lugar hoy?'], ['n', 'Hola, sí. Hay espacio a las 5:00 y a las 7:30. ¿Cuál les acomoda?'], ['c', '7:30'], ['n', '¿Corte, barba o los dos?'], ['c', 'Los dos. Soy Luis'], ['n', 'Listo, Luis. Corte y barba, hoy a las 7:30 p.m.']],
    panel: ['Citas de hoy', [['Luis', 'Corte y barba', '19:30'], ['Marco', 'Corte clásico', '20:00'], ['Iván', 'Arreglo de barba', '20:30'], ['Diego', 'Corte clásico', '21:00']]],
    noche: ['¿Hay cita mañana?', 'Sí, a las 10:00 y a las 12:30. ¿Cuál les aparto?']
  },
  tienda: {
    busca: 'Regalos cerca de mí', campana: 'Llegó lo nuevo', n: 'Tienda', lista: 'catálogo', Lista: 'Catálogo', accion: 'Pedir', frase: 'Nuevos productos cada semana',
    items: [['Playera básica', 'Algodón, 4 tallas', 249], ['Bolsa de tela', 'Lona natural', 180], ['Caja de regalo', 'Con moño', 95], ['Paquete de dos', 'Playera y bolsa', 399]],
    dudas: ['¿Tienen talla M?', '¿Hacen envíos?', '¿Dónde están?', '¿Qué precio tiene?', '¿Hay otro color?', '¿Aceptan tarjeta?', '¿Abren el domingo?'],
    chat: [['c', 'Hola, ¿tienen la playera en talla M?'], ['n', 'Hola, sí. Hay en negro y en blanco. ¿Cuál les aparto?'], ['c', 'Negra'], ['n', '¿Pasan por ella o la enviamos?'], ['c', 'Paso hoy. Soy Sofía'], ['n', 'Listo, Sofía. Queda apartada hasta las 9:00 p.m.']],
    panel: ['Pedidos de hoy', [['Sofía', 'Playera negra, M', 'Apartado'], ['Ana', 'Bolsa de tela', 'Por enviar'], ['Marco', 'Paquete de dos', 'Pagado'], ['Luis', 'Caja de regalo', 'Entregado']]],
    noche: ['¿Me apartan una?', 'Claro. ¿Talla y color? Mañana se la tenemos lista.']
  },
  consultorio: {
    busca: 'Consultorio cerca de mí', campana: 'Hay cita esta semana', n: 'Consultorio', lista: 'lista de servicios', Lista: 'Servicios', accion: 'Agendar', frase: 'Atención con cita previa',
    items: [['Consulta general', '30 minutos', 500], ['Revisión de control', '20 minutos', 350], ['Consulta en línea', '30 minutos', 400], ['Certificado', 'El mismo día', 250]],
    dudas: ['¿Hay cita hoy?', '¿Cuánto cuesta?', '¿Dónde están?', '¿Qué horario tienen?', '¿Atienden niños?', '¿Aceptan tarjeta?', '¿Abren el sábado?'],
    chat: [['c', 'Hola, ¿hay cita esta semana?'], ['n', 'Hola, sí. Jueves a las 10:00 o viernes a las 5:00. ¿Cuál prefiere?'], ['c', 'Jueves'], ['n', '¿A nombre de quién la agendo?'], ['c', 'Marco'], ['n', 'Listo, Marco. Jueves a las 10:00. Un día antes le recordamos.']],
    panel: ['Citas de hoy', [['Marco', 'Consulta general', '16:00'], ['Ana', 'Revisión de control', '16:30'], ['Luis', 'Consulta en línea', '17:00'], ['Sofía', 'Consulta general', '17:30']]],
    noche: ['¿Qué horario tienen?', 'De 8:00 a 20:00. ¿Le agendo una cita?']
  }
};

// Todo lo que hace VANTIA. Precio: [cantidad, 'desde' o '', '/mes' o '']; null = se cotiza (no está en el catálogo publicado).
export const AREAS = [
  { id: 'marca', n: 'Marca y diseño', p: 1, d: 'Que los reconozcan antes de leer el nombre.', s: [
    ['Rebranding', 'Renovamos la imagen de un negocio que ya funciona, sin perder a quien ya lo conoce.', null],
    ['Logotipo', 'Dos propuestas, paleta de colores y archivos para fondo claro y oscuro.', [2999, 'desde', '']],
    ['Identidad visual', 'Logo con variantes, colores, tipografías y manual breve.', [5999, '', '']],
    ['Sistema de marca', 'Manual completo, papelería, plantillas y hasta 5 aplicaciones.', [11999, 'desde', '']],
    ['Empaque, uniformes y fachada', 'Vasos, bolsas, gorras, letreros y señalización con la misma marca.', null],
    ['Papelería y tarjetas', 'Hoja membretada, firma de correo y tarjetas de presentación.', null],
    ['Flyers y promociones', 'Para redes, WhatsApp o impresión.', [599, 'desde', '']],
    ['Campaña gráfica', 'Tres piezas coordinadas, cada una en tres formatos.', [2999, '', '']],
    ['Menú impreso y display de mesa', 'Listos para imprenta, con su QR integrado.', null]] },
  { id: 'web', n: 'Sitios y tiendas', p: 2, d: 'Que encuentren todo sin tener que preguntar.', s: [
    ['Landing page', 'Una página con lo esencial: servicios, galería, ubicación y WhatsApp.', [6999, '', '']],
    ['Sitio profesional', 'Hasta 5 páginas, formulario, catálogo integrado y medición de visitas.', [12999, '', '']],
    ['Sitio a la medida', 'Sucursales, versión en inglés, reservas o conexión con sus sistemas.', [22999, 'desde', '']],
    ['Tienda en línea', 'Catálogo, carrito, pago en línea, envíos y pedido por WhatsApp.', null],
    ['Reservas y citas', 'Su agenda abierta todo el día, sin llamadas.', null],
    ['Catálogo digital', 'Sus productos con fotos y precios, sin cobrar en línea.', null],
    ['Páginas para eventos', 'Bodas, XV años, conciertos y congresos.', null],
    ['Experiencias en 3D', 'Recorridos inmersivos como este, hechos para su marca.', null],
    ['Recorridos 360°', 'Sus espacios en un visor que se mueve con el dedo.', null],
    ['Plataformas a la medida', 'Paneles y sistemas hechos para su operación.', null],
    ['Plan de cuidado', 'Hospedaje, actualizaciones y soporte por WhatsApp.', [299, 'desde', '/mes']]] },
  { id: 'redes', n: 'Redes y contenido', p: 4, d: 'Que se antoje antes de que lleguen.', s: [
    ['Redes desde cero', 'Creamos sus cuentas con la misma imagen en Instagram, TikTok, Facebook, YouTube y Google.', null],
    ['Renovación de perfiles', 'Biografía, enlaces, destacadas, portadas y plantillas.', null],
    ['Manejo de redes', 'Calendario, publicaciones, respuesta a mensajes y reporte mensual.', [3900, 'desde', '/mes']],
    ['Producción de contenido', '8 reels y 12 diseños cada mes.', [4500, '', '/mes']],
    ['Reels y video', 'Grabación y edición en su negocio.', null],
    ['Guiones para video', 'Ideas escritas y listas para grabar, pensadas para su giro.', null],
    ['Fotografía de producto', 'Fotos para menú, redes y sitio web.', [1499, 'desde', '']],
    ['Publicaciones por paquete', '5 o 10 piezas con sus textos, listas para publicar.', [1499, 'desde', '']]] },
  { id: 'publicidad', n: 'Publicidad y Google', p: 5, d: 'Que lleguen los que todavía no los conocen.', s: [
    ['Anuncios en Instagram y Facebook', 'Campañas por zona con reporte mensual. La inversión en anuncios va aparte.', null],
    ['SEO y posicionamiento local', 'Que aparezcan en Google cuando buscan lo que ustedes venden.', null],
    ['Google Maps optimizado', 'Fotos, horarios, menú y publicaciones en su ficha.', null],
    ['Reseñas con IA', 'Cada reseña recibe respuesta con el tono de su negocio.', null],
    ['Diagnóstico y plan de 30 días', 'Revisamos sus perfiles y les decimos qué publicar cada día.', null],
    ['Medición', 'Google Analytics y píxel de Meta para saber qué anuncio vende.', null]] },
  { id: 'local', n: 'Dentro de su local', p: 6, d: 'Que la visita termine en otra visita.', s: [
    ['Menú digital QR', 'Abre al escanear y se actualiza sin reimprimir.', [2999, 'desde', '']],
    ['Tarjetas NFC', 'Un toque y el cliente deja su reseña o empieza a seguirlos.', null],
    ['Tarjeta de lealtad digital', 'Sellos en el celular del cliente para que regrese.', null],
    ['Cotizador de eventos', 'Eligen tipo, personas y fecha; la solicitud les llega por WhatsApp.', null],
    ['Invitaciones y pases digitales', 'Enlace personal, confirmación y acceso con QR.', null]] },
  { id: 'ia', n: 'IA y automatización', p: 7, d: 'Que nadie se quede esperando respuesta.', s: [
    ['WhatsApp Business listo', 'Perfil, catálogo, bienvenida y respuestas rápidas.', [1999, '', '']],
    ['Chatbot con flujos', 'Contesta lo que se repite y toma pedidos o citas. La plataforma tiene costo mensual aparte.', [6999, 'desde', '']],
    ['Asistente con IA', 'Responde con la información de su negocio y se conecta con sus sistemas.', [14999, 'desde', '']],
    ['Atención de llamadas con IA', 'Resuelve dudas por teléfono cuando nadie puede contestar.', null],
    ['Recordatorios y seguimiento', 'Citas, pedidos y clientes que hace tiempo no vuelven.', null],
    ['Panel de ventas', 'Ventas por día, por sucursal y por producto en su celular.', null],
    ['Sistema de cobro', 'Efectivo, tarjeta o transferencia, con cada venta registrada.', null]] }
];

export const MENSUALES = [
  ['Cuidado Starter', 299, 'Hospedaje, hasta 2 actualizaciones al mes y soporte por WhatsApp.'],
  ['Cuidado Professional', 599, 'Hospedaje y dominio, hasta 10 cambios al mes y reporte de visitas.'],
  ['Cuidado Business', 1199, 'Todas las sucursales, cambios el mismo día hábil y respaldo mensual.'],
  ['Redes Esencial', 3900, '12 publicaciones al mes, calendario, mensajes y reporte. Mínimo 3 meses.'],
  ['Producción de contenido', 4500, '8 reels y 12 diseños al mes. Mínimo 3 meses.'],
  ['Redes Crecimiento', 5900, '20 publicaciones al mes, 8 historias por semana y Google. Mínimo 3 meses.']
];

export const FORMULARIO = 'https://ikercordova.github.io/VANTIAFORUMULARIO/';

// Música en dominio público (CC0). g = ajuste de volumen para que todas suenen igual de fuerte.
export const PISTAS = [
  ['funky-pop', 'Funky Pop', 'HoliznaCC0', 0.74], ['midnight-cruiser', 'Midnight Cruiser', 'Zane Little', 1.01], ['happy-dance', 'Happy Dance', 'HoliznaCC0', 1.07],
  ['windows-down', 'Windows Down', 'HoliznaCC0', 1.22], ['detour', 'Detour', 'Zane Little', 0.79], ['barriers', 'Barriers', 'Zane Little', 0.88], ['blue-skies', 'Blue Skies', 'HoliznaCC0', 0.78]
];

export const PAQUETES = [
  ['Lanzamiento Starter', 5999, 'Abrir con marca, menú QR y primeras publicaciones.', ['Logo esencial', 'Menú QR esencial', '5 publicaciones']],
  ['Lanzamiento Professional', 11999, 'Relanzar un negocio que ya funciona.', ['Identidad visual', 'Menú QR a la medida', 'Fotos, sesión básica', '10 piezas para redes']],
  ['Lanzamiento Business', 26999, 'Abrir sucursal o presentar una marca completa.', ['Sistema de marca', 'Menú QR multisucursal', 'Fotos, sesión completa', 'Sitio web landing', '1 mes de manejo de redes']]
];

export const PASOS = [
  ['Diagnóstico', 'Platicamos qué necesita el negocio y elegimos el nivel adecuado.'],
  ['Cotización por escrito', 'Les enviamos el alcance, los tiempos y el precio final.'],
  ['Anticipo del 50%', 'Con el anticipo y la información completa, empezamos.'],
  ['Revisión', 'Ajustamos con las rondas incluidas en su nivel.'],
  ['Entrega', 'Liquidan el 50% restante y reciben sus archivos.']
];

// QR real: abre el catálogo de VANTIA. 33 × 33 módulos.
export const QR = { n: 33, d: '111111100110010001111001001111111100000100001111111001010001000001101110101111010011111111101011101101110101010001010001000101011101101110101000110101100001001011101100000101101111110101010001000001111111101010101010101010101111111000000001110001100000111000000000101111100111111101000010101111100110011001101001010011011001101111000011111010000110100010100010110101101011011101100011111110011101001001101100100000110100110111011001100011101111110001101011001111000010100001100000010000011010110110101000111001010111101011101100010100111110001001010011010110001100100000100111011110001001101101100011100100111101001010010110110010011011001010011100000000111110101111110001100010001110110111000110011010111011101100101001000001100011111010100110101110101001110100111001101110100100100010011101100010110011011101000011111110011000000001111110000011100100010101111111100100110100100101101010110100000101100000000011111100011101101110101110110100100100111111010101110101111110110001011010010101101110101110011000010010001101100100000100110001010011110000010100111111101010110001011011110100010' };
