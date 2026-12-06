// Datos demostrativos realistas de YariApp México (precios en MXN, ciudades de México, pagos SPEI/OXXO/Mercado Pago/PayPal)

export const CONFIG_DEMO = {
  nombreApp: 'YariApp',
  slogan: 'Academia & Marketplace de Belleza Profesional en México',
  comisionPct: 15,
  whatsapp: '525548219034',
  correo: 'hola@yariapp.mx',
  bannerPromo: '✨ Academia de Belleza en México · Aprende uñas, pestañas, cabello y maquillaje con estilistas certificadas',
  pago: {
    spei: {
      activo: true,
      banco: 'BBVA México',
      clabe: '012180015489203418',
      beneficiario: 'YariApp Academia México S.A. de C.V.',
      concepto: 'Tu nombre + curso'
    },
    oxxo: {
      activo: true,
      tarjeta: '4152 3138 9045 2210',
      banco: 'BBVA / Spin by OXXO',
      titular: 'YariApp México',
      nota: 'Envía foto de tu ticket de depósito en caja OXXO'
    },
    mercadoPago: {
      activo: true,
      alias: 'yariapp.mexico.mp',
      clabe: '722969010482910452',
      titular: 'YariApp Beauty MX'
    },
    paypal: {
      activo: true,
      correo: 'pagos@yariapp.mx',
      nota: 'Acepta tarjeta de débito, crédito y saldo PayPal'
    },
    efectivo: {
      activo: false,
      nota: 'Pago presencial en estudio aliado'
    }
  }
};

export const CATEGORIAS_DEMO = [
  {
    id: 'unas',
    nombre: 'Uñas, Manicure & Pedicure',
    slug: 'unas',
    icono: '💅',
    descripcion: 'Manicure ruso, gelish, acrílico, polygel, soft gel, nail art 3D y pedicure spa/clínico.',
    subcategorias: ['Manicure Ruso', 'Acrílico & Escultural', 'Polygel / Dual System', 'Soft Gel & Gelish', 'Nail Art & 3D', 'Pedicure Spa & Clínico'],
    imagen: '/img/cat-unas.jpg',
    orden: 1,
    activa: true
  },
  {
    id: 'pestanas-cejas',
    nombre: 'Pestañas & Cejas',
    slug: 'pestanas-cejas',
    icono: '👁️',
    descripcion: 'Extensiones 1x1, volumen ruso, efecto foxy, lash lifting, laminado de cejas y diseño con henna.',
    subcategorias: ['Clásicas 1x1', 'Volumen Ruso & Mega', 'Lash Lifting', 'Laminado de Cejas', 'Diseño & Henna', 'Microblading'],
    imagen: '/img/cat-pestanas.jpg',
    orden: 2,
    activa: true
  },
  {
    id: 'cabello',
    nombre: 'Cabello & Colorimetría',
    slug: 'cabello',
    icono: '💇‍♀️',
    descripcion: 'Colorimetría avanzada, balayage, babylights, alaciado orgánico, cortes, peinados y trenzas.',
    subcategorias: ['Colorimetría', 'Balayage & Babylights', 'Alaciado & Keratina', 'Corte & Estilismo', 'Peinados de Novia & XV', 'Extensiones & Trenzas'],
    imagen: '/img/cat-cabello.jpg',
    orden: 3,
    activa: true
  },
  {
    id: 'maquillaje',
    nombre: 'Maquillaje Profesional',
    slug: 'maquillaje',
    icono: '💄',
    descripcion: 'Maquillaje social, novias y XV años, piel blindada, editorial glam y automaquillaje.',
    subcategorias: ['Maquillaje Social', 'Novias & Piel Blindada', 'Editorial & Glam', 'Automaquillaje', 'Piel Madura'],
    imagen: '/img/cat-maquillaje.jpg',
    orden: 4,
    activa: true
  },
  {
    id: 'estetica',
    nombre: 'Estética Facial & Corporal',
    slug: 'estetica',
    icono: '🧖‍♀️',
    descripcion: 'Limpieza facial profunda, dermaplaning, depilación con cera/hilo, maderoterapia y spa.',
    subcategorias: ['Limpieza Facial', 'Dermaplaning', 'Depilación Cera & Hilo', 'Masajes & Spa', 'Skincare Profesional'],
    imagen: '/img/hero-salon.jpg',
    orden: 5,
    activa: true
  },
  {
    id: 'negocio',
    nombre: 'Negocio & Marca Personal',
    slug: 'negocio',
    icono: '✨',
    descripcion: 'Costos y precios en salón, captación de clientas por Instagram/TikTok y fotografía macro.',
    subcategorias: ['Costos & Precios', 'Instagram para Estilistas', 'Fotografía de Belleza', 'Abre tu Estudio'],
    imagen: '/img/hero-salon.jpg',
    orden: 6,
    activa: true
  }
];

export const USUARIOS_DEMO = [
  {
    id: 'demo-admin',
    nombre: 'Yari Administración',
    email: 'admin@yariapp.com',
    rol: 'admin',
    telefono: '55 4821 9034',
    ciudad: 'Ciudad de México',
    estado: 'Ciudad de México',
    estudio: 'YariApp México HQ',
    verificado: true,
    activo: true,
    creadoEn: '2026-10-01T10:00:00.000Z'
  },
  {
    id: 'est-yari',
    nombre: 'Yarimar González',
    email: 'estilista@yariapp.com',
    rol: 'estilista',
    telefono: '55 6120 8841',
    ciudad: 'Ciudad de México',
    estado: 'Ciudad de México',
    estudio: 'Yari Nails Couture · Roma Norte',
    especialidad: 'Master en Manicure Ruso & Estructuras',
    especialidades: ['Manicure Ruso', 'Soft Gel & Gelish', 'Pedicure Spa & Clínico'],
    bio: 'Técnica master en uñas con más de 9 años formando manicuristas exitosas en CDMX y toda la República Mexicana. Especialista en limpieza combinada segura y nivelación anatómica.',
    instagram: '@yarinailscouture.mx',
    foto: '/img/cat-unas.jpg',
    verificado: true,
    activo: true,
    datosPago: 'SPEI BBVA · CLABE 012180015678901234 · Yarimar González',
    creadoEn: '2026-10-05T12:00:00.000Z'
  },
  {
    id: 'est-valeria',
    nombre: 'Valeria Mendoza',
    email: 'valeria.lashes@yariapp.com',
    rol: 'estilista',
    telefono: '33 2190 4512',
    ciudad: 'Guadalajara',
    estado: 'Jalisco',
    estudio: 'Valeria Lash Atelier · Providencia',
    especialidad: 'Lash & Brow Artist Certificada',
    especialidades: ['Volumen Ruso & Mega', 'Lash Lifting', 'Laminado de Cejas'],
    bio: 'Especialista tapatía en diseño de mirada personalizada, retención extrema de 6 semanas y técnica de abanicos hechos a mano sin dañar la pestaña natural.',
    instagram: '@valerialash.gdl',
    foto: '/img/cat-pestanas.jpg',
    verificado: true,
    activo: true,
    datosPago: 'SPEI Santander · CLABE 014320605123456789 · Valeria Mendoza',
    creadoEn: '2026-10-08T14:30:00.000Z'
  },
  {
    id: 'est-camila',
    nombre: 'Camila Delgado',
    email: 'camila.color@yariapp.com',
    rol: 'estilista',
    telefono: '81 1940 7721',
    ciudad: 'Monterrey',
    estado: 'Nuevo León',
    estudio: 'Maison Camila Hair · San Pedro',
    especialidad: 'Colorista Master en Balayage & Alaciados',
    especialidades: ['Balayage & Babylights', 'Colorimetría', 'Alaciado & Keratina'],
    bio: 'Estilista y colorista regia formada en técnicas brasileñas y europeas de aclarado saludable, diagnóstico capilar y alaciados orgánicos libres de formol.',
    instagram: '@maisoncamilamty',
    foto: '/img/cat-cabello.jpg',
    verificado: true,
    activo: true,
    datosPago: 'SPEI Banorte · CLABE 072580004912345678 · Camila Delgado',
    creadoEn: '2026-10-12T09:15:00.000Z'
  },
  {
    id: 'est-sofia',
    nombre: 'Sofía Herrera',
    email: 'sofia.glam@yariapp.com',
    rol: 'estilista',
    telefono: '222 419 0034',
    ciudad: 'Puebla',
    estado: 'Puebla',
    estudio: 'Sofía Bridal Makeup · Angelópolis',
    especialidad: 'Makeup Artist Bridal & Piel Blindada',
    especialidades: ['Novias & Piel Blindada', 'Maquillaje Social', 'Editorial & Glam'],
    bio: 'Maquilladora profesional especializada en novias y XV años, acabados de larga duración a prueba de calor, fotografía HD y preparación dermatológica de la piel.',
    instagram: '@sofiabridal.mx',
    foto: '/img/cat-maquillaje.jpg',
    verificado: true,
    activo: true,
    datosPago: 'Mercado Pago · sofiamua.mx',
    creadoEn: '2026-10-15T16:40:00.000Z'
  },
  {
    id: 'est-daniela',
    nombre: 'Daniela Rivas',
    email: 'daniela.spa@yariapp.com',
    rol: 'estilista',
    telefono: '442 772 3410',
    ciudad: 'Querétaro',
    estado: 'Querétaro',
    estudio: 'Aura Estética & Pedicure',
    especialidad: 'Cosmetóloga & Pedicure Clínico',
    especialidades: ['Pedicure Spa & Clínico', 'Limpieza Facial', 'Dermaplaning'],
    bio: 'Cosmetóloga integral dedicada a protocolos seguros de higiene facial, rejuvenecimiento no invasivo y pedicure estético-clínico de alta rentabilidad.',
    instagram: '@auraestetica.qro',
    foto: '/img/hero-salon.jpg',
    verificado: true,
    activo: true,
    datosPago: 'SPEI Nu México · CLABE 638180000123456789 · Daniela Rivas',
    creadoEn: '2026-10-20T11:20:00.000Z'
  },
  {
    id: 'demo-usuario',
    nombre: 'Mariana López',
    email: 'usuario@yariapp.com',
    rol: 'usuario',
    telefono: '55 8893 2104',
    ciudad: 'Ciudad de México',
    estado: 'Ciudad de México',
    favoritos: ['curso-manicure-ruso', 'curso-volumen-ruso'],
    activo: true,
    creadoEn: '2026-11-01T15:00:00.000Z'
  }
];

export const CURSOS_DEMO = [
  {
    id: 'curso-manicure-ruso',
    titulo: 'Masterclass Manicure Ruso Combinado + Nivelación con Gelish',
    subtitulo: 'Domina el manejo seguro del drill, corte limpio de cutícula y aplicación de gel semipermanente bajo cutícula.',
    categoriaId: 'unas',
    subcategoria: 'Manicure Ruso',
    estilistaId: 'est-yari',
    estilistaNombre: 'Yarimar González',
    estilistaFoto: '/img/cat-unas.jpg',
    estilistaVerificada: true,
    precioMxn: 690,
    precioAntesMxn: 1090,
    nivel: 'Todos los niveles',
    modalidad: 'Online grabado',
    duracionHoras: 8.5,
    portada: '/img/cat-unas.jpg',
    videoPreview: 'https://www.youtube.com/embed/jfKfPfyJRdk',
    descripcion: 'Aprende paso a paso la técnica más solicitada en los estudios de uñas en México. Desde la anatomía de la uña y selección de puntas de diamante por gramaje, hasta el corte continuo sin heridas, nivelación con base rubber y sellado espejo con duración de más de 28 días.',
    queAprenderas: [
      'Identificar los tipos de piel y elegir las revoluciones y puntas correctas sin lastimar',
      'Ejecutar apertura de bolsillo y corte continuo con tijera de precisión',
      'Crear ápice y nivelación anatómica con base rubber y kapping gel',
      'Aplicación de gelish bajo cutícula con acabado fotográfico profesional'
    ],
    requisitos: ['Drill eléctrico (mínimo 25,000 RPM)', 'Lámpara UV/LED de 48W', 'Ganas de practicar y elevar tu técnica'],
    incluye: ['Acceso ilimitado 24/7', 'Guía PDF de puntas y protocolos', 'Certificado digital YariApp', 'Soporte por WhatsApp con la instructora'],
    modulos: [
      {
        id: 'm1',
        titulo: 'Módulo 1 · Bioseguridad, Anatomía y Puntas',
        lecciones: [
          { id: 'l1', titulo: 'Anatomía de la lámina ungueal y tipos de cutícula', duracionMin: 18, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Conoce la estructura exacta del eponiquio, matriz y placa ungueal para trabajar con 100% seguridad clínica.', vistaPrevia: true },
          { id: 'l2', titulo: 'Guía de gramajes: flama, esfera y pulidor de silicón', duracionMin: 24, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Cómo elegir entre banda roja, azul y amarilla según la sensibilidad de cada clienta.', vistaPrevia: false },
          { id: 'l3', titulo: 'Protocolo de desinfección y esterilización en cabina', duracionMin: 15, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Paso a paso para esterilizar herramientas y proyectar confianza profesional.', vistaPrevia: false }
        ]
      },
      {
        id: 'm2',
        titulo: 'Módulo 2 · Limpieza Combinada y Nivelación',
        lecciones: [
          { id: 'l4', titulo: 'Retiro seguro sin calentar la uña natural', duracionMin: 22, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Ángulos del drill, presión ideal y velocidad recomendada para retiro rápido.', vistaPrevia: false },
          { id: 'l5', titulo: 'Apertura de bolsillo y corte continuo con tijera', duracionMin: 35, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Demostración macro en cámara lenta de cada movimiento alrededor de los senos laterales.', vistaPrevia: false },
          { id: 'l6', titulo: 'Nivelación perfecta con Base Rubber y reflejo de luz', duracionMin: 28, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Cómo lograr una superficie impecable usando pincel liner y control de gravedad.', vistaPrevia: false }
        ]
      }
    ],
    estado: 'aprobado',
    destacado: true,
    ventasCount: 148,
    ratingPromedio: 4.9,
    ratingCount: 38,
    creadoEn: '2026-10-10T10:00:00.000Z',
    aprobadoEn: '2026-10-11T14:00:00.000Z'
  },
  {
    id: 'curso-volumen-ruso',
    titulo: 'Extensiones de Pestañas: Clásicas 1x1, Volumen Ruso & Efecto Foxy',
    subtitulo: 'Crea abanicos simétricos a mano, domina el mapping según cada tipo de ojo y logra retención de 5 a 6 semanas.',
    categoriaId: 'pestanas-cejas',
    subcategoria: 'Volumen Ruso & Mega',
    estilistaId: 'est-valeria',
    estilistaNombre: 'Valeria Mendoza',
    estilistaFoto: '/img/cat-pestanas.jpg',
    estilistaVerificada: true,
    precioMxn: 850,
    precioAntesMxn: 1290,
    nivel: 'Principiante',
    modalidad: 'Online grabado',
    duracionHoras: 10,
    portada: '/img/cat-pestanas.jpg',
    videoPreview: 'https://www.youtube.com/embed/jfKfPfyJRdk',
    descripcion: 'Formación completa para convertirte en Lash Artist profesional. Aprenderás química del adhesivo (humedad y temperatura), aislamiento perfecto sin stickies, armado de abanicos 2D a 6D y los diseños más pedidos en México: Wispy, Wet Look y Foxy Eye.',
    queAprenderas: [
      'Controlar temperatura y humedad para que el adhesivo no cristalice ni pierda retención',
      'Diseñar mapas personalizados para ojos almendrados, encapotados, caídos y redondos',
      'Armar abanicos simétricos en 3 segundos con técnica pinching y en tira',
      'Aplicar efectos tendencia: Foxy Eye, Wet Look y Kim K'
    ],
    requisitos: ['Pinza recta y pinza curva', 'Blister de pestañas 0.07 y 0.15', 'Maniquí de práctica o modelo'],
    incluye: ['18 lecciones HD macro', 'Plantillas descargables de Mapping', 'Certificado digital YariApp', 'Lista de proveedores en México'],
    modulos: [
      {
        id: 'm1',
        titulo: 'Módulo 1 · Ciencia de la Pestaña y Retención Extrema',
        lecciones: [
          { id: 'v1', titulo: 'Ciclo de crecimiento y pesos seguros para cada pestaña', duracionMin: 20, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Calcula el peso exacto para no debilitar jamás la pestaña natural de tu clienta.', vistaPrevia: true },
          { id: 'v2', titulo: 'Química del cianoacrilato: humedad, temperatura y gota fresca', duracionMin: 26, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'El secreto real detrás de una retención de 6 semanas en cualquier clima.', vistaPrevia: false }
        ]
      },
      {
        id: 'm2',
        titulo: 'Módulo 2 · Mapping, Abanicos y Efectos Tendencia',
        lecciones: [
          { id: 'v3', titulo: 'Armado de abanicos 3D–5D paso a paso en macro', duracionMin: 32, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Postura de manos, ángulo de agarre y bases finas cerradas.', vistaPrevia: false },
          { id: 'v4', titulo: 'Diseño Foxy Eye & Wet Look paso a paso en modelo real', duracionMin: 40, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Combinación de curvaturas C, CC y L para elevar visualmente la mirada.', vistaPrevia: false }
        ]
      }
    ],
    estado: 'aprobado',
    destacado: true,
    ventasCount: 112,
    ratingPromedio: 4.9,
    ratingCount: 29,
    creadoEn: '2026-10-14T11:00:00.000Z',
    aprobadoEn: '2026-10-15T09:30:00.000Z'
  },
  {
    id: 'curso-balayage-color',
    titulo: 'Colorimetría Avanzada & Balayage Sin Manchas (Rubios Saludables)',
    subtitulo: 'Domina fondos de aclaración, fórmulas de matización exactas, difuminado en raíz y protección de la fibra.',
    categoriaId: 'cabello',
    subcategoria: 'Balayage & Babylights',
    estilistaId: 'est-camila',
    estilistaNombre: 'Camila Delgado',
    estilistaFoto: '/img/cat-cabello.jpg',
    estilistaVerificada: true,
    precioMxn: 990,
    precioAntesMxn: 1490,
    nivel: 'Intermedio',
    modalidad: 'Online grabado',
    duracionHoras: 12,
    portada: '/img/cat-cabello.jpg',
    videoPreview: 'https://www.youtube.com/embed/jfKfPfyJRdk',
    descripcion: 'Deja de adivinar fórmulas. Aprende matemáticas del color aplicadas a cabellos latinos oscuros, técnicas de cardado (AirTouch y Babylights), neutralización de naranjas y amarillos, y protocolos de reconstrucción post-decoloración.',
    queAprenderas: [
      'Diagnosticar elasticidad y porosidad antes de aplicar decolorante',
      'Ejecutar secciones limpias de Balayage, Babylights y Money Piece',
      'Formular matices perlados, miel, arena y cenizos sin sobre-oscurecer',
      'Crear falso crecimiento (Shadow Root) con transición invisible'
    ],
    requisitos: ['Conocimientos básicos de aplicación de tinte', 'Peine de cola, brochas y papel aluminio'],
    incluye: ['Recetario PDF con 45 fórmulas probadas', 'Demostración completa en 3 bases distintas', 'Certificado digital YariApp'],
    modulos: [
      {
        id: 'm1',
        titulo: 'Módulo 1 · Leyes del Color y Fondos de Aclaración',
        lecciones: [
          { id: 'c1', titulo: 'Estrella de Oswald aplicada a cabellos latinos (alturas 1 a 10)', duracionMin: 30, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Entiende los pigmentos residuales y cómo neutralizarlos con precisión milimétrica.', vistaPrevia: true },
          { id: 'c2', titulo: 'Prueba de mechón y proporciones de decolorante + peróxido', duracionMin: 25, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Cómo llegar a altura 9 sin comprometer la fibra capilar.', vistaPrevia: false }
        ]
      },
      {
        id: 'm2',
        titulo: 'Módulo 2 · Montaje Balayage Miel-Caramelo y Matización',
        lecciones: [
          { id: 'c3', titulo: 'Diagrama de divisiones y técnica de cardado sin marcas', duracionMin: 45, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Montaje completo de principio a fin con control de saturación.', vistaPrevia: false },
          { id: 'c4', titulo: 'Shadow Root y sellado ácido para brillo espejo', duracionMin: 28, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Acabado de salón de lujo y ondas editoriales para fotografiar tu trabajo.', vistaPrevia: false }
        ]
      }
    ],
    estado: 'aprobado',
    destacado: true,
    ventasCount: 94,
    ratingPromedio: 4.8,
    ratingCount: 24,
    creadoEn: '2026-10-18T09:00:00.000Z',
    aprobadoEn: '2026-10-19T12:00:00.000Z'
  },
  {
    id: 'curso-piel-blindada',
    titulo: 'Maquillaje Novias, XV Años & Piel Blindada de Larga Duración',
    subtitulo: 'Técnica brasileña a prueba de lágrimas y calor, visagismo, ojos ahumados luminosos y preparación pro.',
    categoriaId: 'maquillaje',
    subcategoria: 'Novias & Piel Blindada',
    estilistaId: 'est-sofia',
    estilistaNombre: 'Sofía Herrera',
    estilistaFoto: '/img/cat-maquillaje.jpg',
    estilistaVerificada: true,
    precioMxn: 750,
    precioAntesMxn: 1150,
    nivel: 'Todos los niveles',
    modalidad: 'Online grabado',
    duracionHoras: 7.5,
    portada: '/img/cat-maquillaje.jpg',
    videoPreview: 'https://www.youtube.com/embed/jfKfPfyJRdk',
    descripcion: 'Aprende a blindar cualquier tipo de piel (grasa, mixta o seca) para que el maquillaje resista 16 horas intacto sin transferirse ni acartonarse. Incluye técnica de ojos Soft Glam para novias y XV años, y guía para armar tu kit rentable en México.',
    queAprenderas: [
      'Preparación química de la piel y uso correcto de diluyentes impermeables',
      'Corrección de ojeras, manchas y textura sin exceso de producto',
      'Difuminado de ojos Soft Glam que luce increíble en fotografía con flash',
      'Cómo cotizar paquetes de novias, XV años y pruebas de maquillaje'
    ],
    requisitos: ['Kit básico de brochas y maquillaje social'],
    incluye: ['Lista de productos accesibles y de alta gama en México', 'Checklist de contrato para novias', 'Certificado digital YariApp'],
    modulos: [
      {
        id: 'm1',
        titulo: 'Módulo 1 · Ciencia de la Piel Blindada',
        lecciones: [
          { id: 'mk1', titulo: 'Skin prep según tipo de piel y control de brillo', duracionMin: 22, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Capas ligeras que sellan la hidratación y multiplican la duración.', vistaPrevia: true },
          { id: 'mk2', titulo: 'Mezcla blindada: base, diluyente y sellado en capas', duracionMin: 34, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Demostración real con prueba de agua y fricción con pañuelo.', vistaPrevia: false }
        ]
      }
    ],
    estado: 'aprobado',
    destacado: true,
    ventasCount: 87,
    ratingPromedio: 5.0,
    ratingCount: 19,
    creadoEn: '2026-10-22T15:00:00.000Z',
    aprobadoEn: '2026-10-23T11:00:00.000Z'
  },
  {
    id: 'curso-pedicure-clinico',
    titulo: 'Pedicure Clínico & Spa de Lujo (Smart Disc + Hidratación Profunda)',
    subtitulo: 'Ofrece un servicio premium de pedicure en seco con discos podológicos, limpieza segura y spa relajante.',
    categoriaId: 'unas',
    subcategoria: 'Pedicure Spa & Clínico',
    estilistaId: 'est-daniela',
    estilistaNombre: 'Daniela Rivas',
    estilistaFoto: '/img/hero-salon.jpg',
    estilistaVerificada: true,
    precioMxn: 590,
    precioAntesMxn: 890,
    nivel: 'Principiante',
    modalidad: 'Online grabado',
    duracionHoras: 6,
    portada: '/img/cat-unas.jpg',
    videoPreview: 'https://www.youtube.com/embed/jfKfPfyJRdk',
    descripcion: 'Eleva el ticket promedio de tu estudio con el Pedicure Smart en seco: más rápido, más higiénico y con talones sedosos por semanas. Aprende manejo de durezas, grietas superficiales, uñas encarnadas leves y ritual spa.',
    queAprenderas: [
      'Uso seguro de discos podológicos y lijas desechables por granulometría',
      'Limpieza profunda de canales laterales sin dolor ni sangrado',
      'Ritual de exfoliación, mascarilla térmica y masaje podal',
      'Aplicación segura de gelish en pies evitando onicólisis'
    ],
    requisitos: ['Drill eléctrico y mandril para discos podológicos'],
    incluye: ['Manual de higiene y ficha clínica descargable', 'Certificado digital YariApp'],
    modulos: [
      {
        id: 'm1',
        titulo: 'Módulo 1 · Técnica Smart Disc y Protocolo Spa',
        lecciones: [
          { id: 'pd1', titulo: 'Selección de discos 80, 180 y 320 según tipo de talón', duracionMin: 19, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Cómo pulir talones agrietados sin generar efecto rebote.', vistaPrevia: true },
          { id: 'pd2', titulo: 'Limpieza de uñas y esmaltado ultradelgado en pies', duracionMin: 27, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Acabado natural, elegante y sin sobrecargar la uña del pie.', vistaPrevia: false }
        ]
      }
    ],
    estado: 'aprobado',
    destacado: false,
    ventasCount: 73,
    ratingPromedio: 4.9,
    ratingCount: 16,
    creadoEn: '2026-10-26T13:00:00.000Z',
    aprobadoEn: '2026-10-27T10:00:00.000Z'
  },
  {
    id: 'curso-cejas-laminado',
    titulo: 'Diseño de Cejas, Visagismo con Hilo, Henna & Brow Lamination',
    subtitulo: 'Crea cejas simétricas y orgánicas en 30 minutos con alta rentabilidad desde tu casa o estudio.',
    categoriaId: 'pestanas-cejas',
    subcategoria: 'Laminado de Cejas',
    estilistaId: 'est-valeria',
    estilistaNombre: 'Valeria Mendoza',
    estilistaFoto: '/img/cat-pestanas.jpg',
    estilistaVerificada: true,
    precioMxn: 490,
    precioAntesMxn: 750,
    nivel: 'Principiante',
    modalidad: 'Online grabado',
    duracionHoras: 5.5,
    portada: '/img/cat-pestanas.jpg',
    videoPreview: 'https://www.youtube.com/embed/jfKfPfyJRdk',
    descripcion: 'El curso ideal para empezar a generar ingresos rápidos en el mundo de la belleza. Domina el mapeo geométrico con hilo pigmentado, depilación con cera y pinza, degradado natural en henna y laminado orgánico con nutrición de keratina.',
    queAprenderas: [
      'Mapeo exacto de puntos clave según la estructura ósea de cada rostro',
      'Preparación y degradado de henna sin efecto tatuaje artificial',
      'Tiempos exactos de laminado de cejas sin quemar el vello'
    ],
    requisitos: ['Kit básico de cejas, hilo pigmentado y pinza biselada'],
    incluye: ['Guía de tiempos de exposición', 'Certificado digital YariApp'],
    modulos: [
      {
        id: 'm1',
        titulo: 'Módulo 1 · Visagismo y Laminado Seguro',
        lecciones: [
          { id: 'cj1', titulo: 'Diseño con hilo y corrección de asimetrías reales', duracionMin: 21, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Práctica en cejas delgadas, pobladas y rebeldes.', vistaPrevia: true },
          { id: 'cj2', titulo: 'Paso a paso de Brow Lamination + Botox de cejas', duracionMin: 29, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Fijación direccional y cuidado posterior para tus clientas.', vistaPrevia: false }
        ]
      }
    ],
    estado: 'aprobado',
    destacado: false,
    ventasCount: 131,
    ratingPromedio: 4.8,
    ratingCount: 31,
    creadoEn: '2026-11-01T10:00:00.000Z',
    aprobadoEn: '2026-11-01T17:00:00.000Z'
  },
  {
    id: 'curso-keratina-alisado',
    titulo: 'Alaciados Orgánicos, Nanoplastia & Keratina Sin Formol',
    subtitulo: 'Protocolos seguros para lograr cabellos lisos, brillantes y sin frizz cuidando tu salud y la de tu clienta.',
    categoriaId: 'cabello',
    subcategoria: 'Alaciado & Keratina',
    estilistaId: 'est-camila',
    estilistaNombre: 'Camila Delgado',
    estilistaFoto: '/img/cat-cabello.jpg',
    estilistaVerificada: true,
    precioMxn: 650,
    precioAntesMxn: 980,
    nivel: 'Todos los niveles',
    modalidad: 'Online grabado',
    duracionHoras: 6.5,
    portada: '/img/cat-cabello.jpg',
    videoPreview: 'https://www.youtube.com/embed/jfKfPfyJRdk',
    descripcion: 'Aprende a seleccionar el activo adecuado (ácido glioxílico, nanoplastia, taninos, aminoácidos) para cada tipo de onda o cabello decolorado, controlar temperaturas de plancha y garantizar resultados de 4 a 6 meses sin barrer el color.',
    queAprenderas: [
      'Diferenciar alaciados ácidos, nanoplastia y botox capilar',
      'Temperaturas exactas y número de pasadas según grosor y decoloración',
      'Cómo evitar el barrido de color en cabellos rubios o teñidos'
    ],
    requisitos: ['Plancha de titanio con control digital de temperatura y secadora'],
    incluye: ['Tabla de temperaturas PDF', 'Certificado digital YariApp'],
    modulos: [
      {
        id: 'm1',
        titulo: 'Módulo 1 · Diagnóstico y Sellado Térmico Perfecto',
        lecciones: [
          { id: 'kr1', titulo: 'Diagnóstico capilar y selección de activo', duracionMin: 20, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Cómo evaluar porosidad y elegir el protocolo sin riesgos.', vistaPrevia: true }
        ]
      }
    ],
    estado: 'aprobado',
    destacado: false,
    ventasCount: 64,
    ratingPromedio: 4.9,
    ratingCount: 14,
    creadoEn: '2026-11-05T09:00:00.000Z',
    aprobadoEn: '2026-11-05T15:00:00.000Z'
  },
  {
    id: 'curso-limpieza-facial',
    titulo: 'Limpieza Facial Profunda, Dermaplaning & Protocolos Glass Skin',
    subtitulo: 'Domina extracciones atraumáticas, aparatología básica y rituales de hidratación efecto porcelana.',
    categoriaId: 'estetica',
    subcategoria: 'Limpieza Facial',
    estilistaId: 'est-daniela',
    estilistaNombre: 'Daniela Rivas',
    estilistaFoto: '/img/hero-salon.jpg',
    estilistaVerificada: true,
    precioMxn: 680,
    precioAntesMxn: 990,
    nivel: 'Principiante',
    modalidad: 'Online grabado',
    duracionHoras: 7,
    portada: '/img/hero-salon.jpg',
    videoPreview: 'https://www.youtube.com/embed/jfKfPfyJRdk',
    descripcion: 'Convierte la limpieza facial en tu servicio más recurrente del mes. Aprenderás a diagnosticar biotipos cutáneos, usar skin scrubber ultrasónico, alta frecuencia y técnicas de dermaplaning seguro para una piel luminosa desde la primera sesión.',
    queAprenderas: [
      'Evaluar biotipo cutáneo y contraindicaciones dermatológicas',
      'Protocolo completo de limpieza facial profunda en 60 minutos',
      'Técnica segura de dermaplaning y mascarillas hidroplásticas calmantes'
    ],
    requisitos: ['Camilla o sillón reclinable y cosmética facial básica'],
    incluye: ['Ficha cosmetológica editable', 'Certificado digital YariApp'],
    modulos: [
      {
        id: 'm1',
        titulo: 'Módulo 1 · Protocolo Profesional Paso a Paso',
        lecciones: [
          { id: 'ef1', titulo: 'Historia clínica facial y preparación de cabina', duracionMin: 17, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Crea una experiencia de spa 5 estrellas desde el primer contacto.', vistaPrevia: true }
        ]
      }
    ],
    estado: 'aprobado',
    destacado: false,
    ventasCount: 52,
    ratingPromedio: 4.8,
    ratingCount: 11,
    creadoEn: '2026-11-10T11:00:00.000Z',
    aprobadoEn: '2026-11-11T16:00:00.000Z'
  },
  // ---- 2 CURSOS EN REVISIÓN (para probar el flujo de aprobación en el Panel Admin) ----
  {
    id: 'curso-polygel-revision',
    titulo: 'Polygel & Dual System Express: Estructuras en 45 Minutos',
    subtitulo: 'Reduce tus tiempos en mesa a la mitad logrando uñas almond, coffin y cuadradas sin exceso de limado.',
    categoriaId: 'unas',
    subcategoria: 'Polygel / Dual System',
    estilistaId: 'est-yari',
    estilistaNombre: 'Yarimar González',
    estilistaFoto: '/img/cat-unas.jpg',
    estilistaVerificada: true,
    precioMxn: 550,
    precioAntesMxn: 790,
    nivel: 'Principiante',
    modalidad: 'Online grabado',
    duracionHoras: 5,
    portada: '/img/cat-unas.jpg',
    videoPreview: 'https://www.youtube.com/embed/jfKfPfyJRdk',
    descripcion: 'Curso práctico enfocado en velocidad comercial sin sacrificar estructura. Aprende a seleccionar moldes duales según curvatura C, controlar el líquido deslizante y sellar el reverso limpio en minutos.',
    queAprenderas: [
      'Elegir el tamaño exacto de molde dual sin filtraciones laterales',
      'Controlar perlas de polygel sin burbujas ni desprendimientos',
      'Técnica de limado express en 5 pasos'
    ],
    requisitos: ['Kit básico de polygel y moldes duales'],
    incluye: ['6 lecciones en HD', 'Certificado digital YariApp'],
    modulos: [
      {
        id: 'm1',
        titulo: 'Módulo 1 · Control de Producto y Moldes Duales',
        lecciones: [
          { id: 'pg1', titulo: 'Preparación química y selección exacta de molde', duracionMin: 18, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Evita levantamientos prematuros en zona de cutícula.', vistaPrevia: true }
        ]
      }
    ],
    estado: 'en_revision',
    destacado: false,
    ventasCount: 0,
    ratingPromedio: 0,
    ratingCount: 0,
    creadoEn: '2026-12-04T18:30:00.000Z'
  },
  {
    id: 'curso-instagram-estilistas',
    titulo: 'Agenda Llena: Marketing, Reels y Precios Rentables para Estilistas',
    subtitulo: 'Aprende a fotografiar tus trabajos de uñas, pestañas o cabello y convertir seguidores en citas con anticipo.',
    categoriaId: 'negocio',
    subcategoria: 'Instagram para Estilistas',
    estilistaId: 'est-sofia',
    estilistaNombre: 'Sofía Herrera',
    estilistaFoto: '/img/cat-maquillaje.jpg',
    estilistaVerificada: true,
    precioMxn: 390,
    precioAntesMxn: 590,
    nivel: 'Todos los niveles',
    modalidad: 'En vivo (Zoom)',
    duracionHoras: 4,
    portada: '/img/hero-salon.jpg',
    videoPreview: 'https://www.youtube.com/embed/jfKfPfyJRdk',
    descripcion: 'Deja de malbaratar tu trabajo por miedo a perder clientas. Te enseño nuestra calculadora de costos por servicio en pesos mexicanos, guiones de Reels que atraen clientas locales y sistema de agenda con anticipo del 50%.',
    queAprenderas: [
      'Calcular tu costo real por servicio y margen de ganancia en MXN',
      'Iluminación con celular para fotos macro que venden solas',
      'Mensajes de WhatsApp para cerrar citas con anticipo por transferencia SPEI'
    ],
    requisitos: ['Celular con Instagram y WhatsApp'],
    incluye: ['Plantilla de costos de estudio', 'Certificado digital YariApp'],
    modulos: [
      {
        id: 'm1',
        titulo: 'Módulo 1 · Precios, Fotografía y Cierre de Citas',
        lecciones: [
          { id: 'ng1', titulo: 'Fórmula exacta para fijar tus precios sin competir por barato', duracionMin: 24, videoUrl: 'https://www.youtube.com/embed/jfKfPfyJRdk', contenido: 'Estructura de costos fijos, insumos y ganancia neta.', vistaPrevia: true }
        ]
      }
    ],
    estado: 'en_revision',
    destacado: false,
    ventasCount: 0,
    ratingPromedio: 0,
    ratingCount: 0,
    creadoEn: '2026-12-05T11:15:00.000Z'
  }
];

export const COMPRAS_DEMO = [
  {
    id: 'comp-demo-1',
    usuarioId: 'demo-usuario',
    usuarioNombre: 'Mariana López',
    usuarioEmail: 'usuario@yariapp.com',
    usuarioTelefono: '55 8893 2104',
    cursoId: 'curso-manicure-ruso',
    cursoTitulo: 'Masterclass Manicure Ruso Combinado + Nivelación con Gelish',
    cursoPortada: '/img/cat-unas.jpg',
    estilistaId: 'est-yari',
    estilistaNombre: 'Yarimar González',
    montoMxn: 690,
    comisionPct: 15,
    comisionMxn: 103.5,
    netoEstilistaMxn: 586.5,
    metodo: 'spei',
    referencia: 'SPEI-8492014',
    titular: 'Mariana López',
    fechaPago: '2026-12-01',
    estado: 'aprobado',
    progreso: { l1: true, l2: true, l3: true },
    completado: false,
    creadoEn: '2026-12-01T14:20:00.000Z',
    revisadoEn: '2026-12-01T14:45:00.000Z'
  },
  {
    id: 'comp-demo-2',
    usuarioId: 'demo-usuario',
    usuarioNombre: 'Mariana López',
    usuarioEmail: 'usuario@yariapp.com',
    usuarioTelefono: '55 8893 2104',
    cursoId: 'curso-volumen-ruso',
    cursoTitulo: 'Extensiones de Pestañas: Clásicas 1x1, Volumen Ruso & Efecto Foxy',
    cursoPortada: '/img/cat-pestanas.jpg',
    estilistaId: 'est-valeria',
    estilistaNombre: 'Valeria Mendoza',
    montoMxn: 850,
    comisionPct: 15,
    comisionMxn: 127.5,
    netoEstilistaMxn: 722.5,
    metodo: 'oxxo',
    referencia: 'OXXO-994012',
    titular: 'Mariana López',
    fechaPago: '2026-12-05',
    estado: 'pendiente',
    progreso: {},
    completado: false,
    creadoEn: '2026-12-05T16:10:00.000Z'
  },
  {
    id: 'comp-demo-3',
    usuarioId: 'alumna-claudia',
    usuarioNombre: 'Claudia Pérez',
    usuarioEmail: 'claudia@correo.mx',
    usuarioTelefono: '33 3391 0021',
    cursoId: 'curso-manicure-ruso',
    cursoTitulo: 'Masterclass Manicure Ruso Combinado + Nivelación con Gelish',
    cursoPortada: '/img/cat-unas.jpg',
    estilistaId: 'est-yari',
    estilistaNombre: 'Yarimar González',
    montoMxn: 690,
    comisionPct: 15,
    comisionMxn: 103.5,
    netoEstilistaMxn: 586.5,
    metodo: 'mercadoPago',
    referencia: 'MP-77102938',
    titular: 'Claudia Pérez',
    fechaPago: '2026-12-03',
    estado: 'aprobado',
    progreso: { l1: true, l2: true, l3: true, l4: true, l5: true, l6: true },
    completado: true,
    codigoCertificado: 'YARI-MR-8910',
    creadoEn: '2026-12-03T10:12:00.000Z',
    revisadoEn: '2026-12-03T10:30:00.000Z'
  }
];

export const RESENAS_DEMO = [
  {
    id: 'res-1',
    cursoId: 'curso-manicure-ruso',
    usuarioId: 'demo-usuario',
    usuarioNombre: 'Mariana López',
    rating: 5,
    comentario: 'Increíble la claridad de las tomas macro. Desde la primera práctica mejoré el corte de cutícula y mis clientas en CDMX notaron el cambio de inmediato.',
    creadoEn: '2026-12-02T18:00:00.000Z'
  },
  {
    id: 'res-2',
    cursoId: 'curso-manicure-ruso',
    usuarioId: 'alumna-claudia',
    usuarioNombre: 'Claudia Pérez',
    rating: 5,
    comentario: 'Recuperé la inversión del curso con mis primeras dos clientas. Súper recomendado y el certificado quedó padrísimo.',
    creadoEn: '2026-12-04T12:00:00.000Z'
  },
  {
    id: 'res-3',
    cursoId: 'curso-volumen-ruso',
    usuarioId: 'alumna-paola',
    usuarioNombre: 'Paola Ramírez',
    rating: 5,
    comentario: 'Por fin entendí la humedad del adhesivo y mis sets están durando más de un mes. Valeria explica con muchísima paciencia.',
    creadoEn: '2026-11-28T15:00:00.000Z'
  },
  {
    id: 'res-4',
    cursoId: 'curso-balayage-color',
    usuarioId: 'alumna-andrea',
    usuarioNombre: 'Andrea Silva',
    rating: 5,
    comentario: 'El recetario de matices vale oro. Logré un rubio arena limpio en altura 9 sin manchas en la raíz.',
    creadoEn: '2026-11-25T20:00:00.000Z'
  }
];

export const RETIROS_DEMO = [
  {
    id: 'ret-demo-1',
    estilistaId: 'est-yari',
    estilistaNombre: 'Yarimar González',
    montoMxn: 1173,
    metodo: 'Transferencia SPEI',
    datosPago: 'BBVA · CLABE 012180015678901234 · Yarimar González',
    estado: 'pendiente',
    creadoEn: '2026-12-05T14:00:00.000Z'
  }
];
