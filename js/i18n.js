/* Entre Nieblas — textos ES/EN y contenido (borrador editable) */
window.EN_CONFIG = {
  whatsapp: '573232318334',   // Solo dígitos con indicativo de país. Confirmado por el cliente (323 231 8334); también se cambia desde /admin
  email: 'gerenciaentrenieblas@gmail.com',
  // TODO(cliente): enlaces reales a las redes (URL completa). Las que queden vacías no se muestran en el pie.
  social: { instagram: '', facebook: '', tiktok: '', youtube: '' },
  // TODO(cliente): cifras de impacto reales para la sección Comunidad. Formato: { n: 120, es: 'familias beneficiadas', en: 'families benefited' }
  impact: []
};

// Descripciones (alt) de lo que muestra cada imagen. Si cambias la foto, cambia también este texto.
window.EN_ALT = {
  c1: { es: 'Bosque tropical denso con claros de niebla', en: 'Dense tropical forest with patches of mist' },
  c2: { es: 'Copas de árboles sobre una cordillera cubierta de niebla', en: 'Treetops above a mist-covered mountain range' },
  c3: { es: 'Niebla subiendo entre árboles de la montaña', en: 'Mist rising among mountain trees' },
  c4: { es: 'Picos iluminados por el amanecer entre las nubes', en: 'Sunrise-lit peaks among the clouds' },
  c5: { es: 'Ladera verde con casas rurales y niebla bajo un pico', en: 'Green hillside with farmhouses and mist beneath a peak' },
  c6: { es: 'Luz del amanecer sobre una ladera con niebla', en: 'Sunrise light over a misty hillside' },
  c7: { es: 'Pinos y colinas verdes entre las nubes', en: 'Pines and green hills among the clouds' },
  c8: { es: 'Bandada de aves sobre los picos entre las nubes', en: 'Flock of birds above peaks among the clouds' },
  c9: { es: 'Valle de montaña visto desde una ventana de madera', en: 'Mountain valley seen through a wooden window' },
  'wide-a': { es: 'Cordillera con casas rurales entre la niebla al amanecer', en: 'Mountain range with farmhouses in the mist at sunrise' },
  'wide-b': { es: 'Aves sobre picos de montaña vistos desde una ventana abierta', en: 'Birds above mountain peaks seen from an open window' },
  'wide-c': { es: 'Bosque tropical y niebla sobre la cordillera', en: 'Tropical forest and mist over the mountain range' }
};

window.EN_T = {
  es: {
    'a11y.skip': 'Saltar al contenido',
    'nav.exp': 'Experiencias', 'nav.imm': 'Inmersiones', 'nav.route': 'Ruta del Casao', 'nav.home': 'Inicio', 'nav.more': 'Más', 'intro.skip': 'Saltar', 'nav.prop': 'Propuestas', 'nav.com': 'Comunidad', 'nav.about': 'Nosotros', 'nav.book': 'Arma tu viaje',
    'menu.label': 'Menú', 'menu.close': 'Cerrar', 'menu.hint': 'Escríbenos', 'menu.place': 'La Merced, Caldas · Colombia',
    'trip.cta': 'Reservar', 'trip.aria': 'Mi viaje', 'nav.label': 'Principal',
    'hero.eyebrow': 'La Merced, Caldas · Colombia',
    'hero.fog.touch': 'Toca y arrastra para despejar la niebla', 'hero.greet.am': 'Buenos días desde La Merced, Caldas', 'hero.greet.pm': 'Buenas tardes desde La Merced, Caldas', 'hero.greet.nt': 'Buenas noches desde La Merced, Caldas',
    'stats.label': 'Entre Nieblas en cifras', 'stat.exp': 'experiencias para vivir', 'stat.imm': 'inmersiones de varios días', 'stat.prov': 'aliados locales en la Ruta del Casao',
    'foot.about': 'Conócenos', 'foot.top': 'Volver arriba', 'foot.follow': 'Redes sociales', 'casao.at': 'Hora ≈ {t} del recorrido',
    'hero.title': 'Abre la ventana.<br><em>El territorio</em> te espera.',
    'hero.lead': 'Diseñamos experiencias junto a las comunidades del noroccidente de Caldas: caminatas al amanecer, cocina de fogón, café de finca y noches de fogata.',
    'hero.cta1': 'Ver experiencias', 'hero.cta1.s': 'Medio día o día completo, con gente del territorio', 'hero.cta2.s': 'Cuatro preguntas y un plan a tu medida', 'hero.cta2': 'Arma tu viaje', 'hero.featured': 'Experiencias destacadas', 'hero.place': 'Noroccidente de Caldas',
    'search.label': 'Buscar experiencias', 'search.ph': '¿Qué quieres vivir? Aves, café, fogón…', 'search.type': 'Todo tipo', 'search.btn': 'Buscar', 'search.none': 'No encontramos experiencias con esa búsqueda. Prueba con otra palabra o quita el filtro.', 'search.note': 'Resultados para “{q}”', 'search.clear': 'Quitar búsqueda', 'hero.scroll': 'Desliza', 'hero.fog': 'Mueve el cursor para despejar la niebla', 'hero.alt': 'Bosque de montaña entre la niebla',
    'manifest.tag': 'Nuestro propósito',
    'manifest.text': 'Creemos que el turismo puede devolverle algo al territorio: recuperar tradiciones, fortalecer la identidad local y mejorar la vida de quienes habitan la montaña.',
    'cat.all': 'Todas', 'cat.nature': 'Respirar', 'cat.adventure': 'Moverme', 'cat.culture': 'Aprender', 'cat.food': 'Saborear', 'cat.community': 'Aportar',
    'cat.nature.full': 'Naturaleza', 'cat.adventure.full': 'Aventura', 'cat.culture.full': 'Cultura y tradición', 'cat.food.full': 'Gastronomía', 'cat.community.full': 'Comunidad',
    'exp.eyebrow': 'Experiencias', 'exp.title': '¿Qué te mueve?',
    'exp.sub': 'Elige por interés y desliza. Cada experiencia la guía gente del territorio.', 'exp.all': 'Arma tu viaje →', 'exp.tip': 'Cada experiencia se puede adaptar a tu grupo.', 'ecard.link': 'Ver experiencia →', 'ecard.place': 'Caldas, Colombia',
    'route.eyebrow': 'Tu ruta', 'route.title': 'Del amanecer a la fogata', 'route.sub': 'Recorre las paradas en orden. Toca o pasa el cursor sobre cada una.', 'route.g1': 'Experiencias de un día', 'route.g2': 'Inmersiones con noche',
    'rail.prev': 'Anterior', 'rail.next': 'Siguiente', 'exp.count': '{n} experiencias', 'exp.drag': 'Arrastra o desliza',
    'btn.details': 'Ver detalles', 'btn.add': 'Agregar a mi viaje', 'btn.added': 'En mi viaje', 'btn.remove': 'Quitar de mi viaje',
    'imm.eyebrow': 'Inmersiones', 'imm.title': 'Quédate entre la niebla',
    'imm.sub': 'Viajes de varios días para vivir el territorio con calma: dormir en el campo, cocinar, trabajar la tierra y escuchar a quienes la habitan.',
    'imm.itin': 'Itinerario', 'btn.imm': 'Quiero esta inmersión',
    'prop.eyebrow': 'Propuestas', 'prop.title': 'Un plan para cada grupo',
    'prop.sub': 'La ruta cambia según quién viaja y qué quiere sentir.', 'prop.ideal': 'Experiencias ideales', 'prop.cta': 'Armar este plan',
    'custom.title': '¿Imaginas algo distinto?', 'custom.text': 'Como operadora de turismo y eventos, diseñamos itinerarios a la medida: celebraciones, retiros, rodajes, viajes de estudio.', 'custom.cta': 'Cuéntanos tu idea',
    'com.eyebrow': 'Comunidad', 'com.title': 'Cuando tú viajas, el territorio crece',
    'com.lead': 'Trabajamos con emprendimientos, guías y familias locales para que el turismo sea una oportunidad real y duradera.',
    'about.eyebrow': 'Nosotros', 'about.title': 'Aventura y tradición',
    'about.sub': 'Entre Nieblas S.A.S. visibiliza el potencial natural, cultural y humano del noroccidente de Caldas.',
    'about.values': 'Valores institucionales', 'about.values.eyebrow': 'Lo que nos guía', 'about.mission': 'Misión', 'about.vision': 'Visión', 'about.purpose': 'Propósito',
    'about.mission.txt': 'Desarrollar el potencial turístico de nuestra zona de influencia mediante experiencias sostenibles, auténticas y memorables, apoyando a los habitantes del territorio en la visibilización de sus emprendimientos, productos y conocimientos.',
    'about.vision.txt': 'Ser la operadora turística con mayor crecimiento y reconocimiento del noroccidente de Caldas, destacada por su compromiso con la sostenibilidad, su impacto social y la calidad de sus experiencias.',
    'about.purpose.txt': 'Conectar a las personas con la esencia del territorio, impulsando el desarrollo local a través de experiencias que rescatan la memoria, la cultura y la biodiversidad.',
    'wiz.eyebrow': 'Arma tu viaje', 'wiz.title': 'Cuéntanos y armamos tu plan',
    'wiz.sub': 'Cuatro preguntas rápidas. Al final te mostramos una propuesta y la enviamos por WhatsApp.',
    'wiz.step': 'Paso {n} de {t}', 'wiz.progress': 'Progreso', 'wiz.next': 'Siguiente', 'wiz.back': 'Atrás', 'wiz.finish': 'Ver mi plan', 'wiz.restart': 'Empezar de nuevo', 'wiz.edit': 'Editar respuestas',
    'wiz.q1': '¿Quién viaja?', 'wiz.q2': '¿Cuánto tiempo tienen?', 'wiz.q3': '¿Qué te mueve? (elige uno o varios)', 'wiz.q4': 'Últimos datos',
    'who.solo': 'Solo/a', 'who.pareja': 'En pareja', 'who.familia': 'En familia', 'who.amigos': 'Con amigos', 'who.empresa': 'Equipo de trabajo', 'who.educativo': 'Colegio o universidad',
    'days.1': 'Un día', 'days.2': 'Fin de semana · 2 días', 'days.3': 'Tres días o más', 'days.0': 'Aún no sé',
    'days.1d': 'Una experiencia de medio día o día completo', 'days.2d': 'Una noche en el campo', 'days.3d': 'Inmersión de dos noches', 'days.0d': 'Recomiéndenme',
    'form.name': 'Nombre', 'form.contact': 'Tu WhatsApp o correo', 'form.date': 'Fecha aproximada', 'form.people': 'Personas', 'form.msg': 'Algo más que debamos saber (opcional)', 'form.msg.ph': 'Niños, movilidad reducida, celebraciones…',
    'form.err.name': 'Cuéntanos tu nombre.', 'form.err.contact': 'Escribe un correo (ana@correo.com) o un celular (300 123 4567).', 'form.err.date': 'Elige una fecha de hoy en adelante.', 'form.err.people': 'Entre 1 y 200 personas.', 'form.err.interest': 'Elige al menos una opción.', 'form.err.who': 'Elige una opción.', 'form.err.days': 'Elige una opción.',
    'res.title': 'Tu plan Entre Nieblas', 'res.who': 'Viajan', 'res.days': 'Duración', 'res.mood': 'Te mueve', 'res.immersion': 'Inmersión sugerida', 'res.exps': 'Experiencias sugeridas', 'res.mine': 'Elegidas por ti',
    'res.send': 'Enviar por WhatsApp', 'res.copy': 'Copiar mensaje', 'res.copied': '¡Copiado!', 'res.demo': 'Modo demostración: aún no hay número de WhatsApp configurado. Este es el mensaje que se enviaría:',
    'msg.body': 'Hola Entre Nieblas, soy {name}. Grupo: {who} ({people} personas). Fecha aproximada: {date}. Duración: {days}. Nos mueve: {mood}. Plan sugerido: {plan}.{notes} Contacto: {contact}.',
    'msg.nodate': 'por definir', 'msg.notes': ' Comentarios: {msg}.', 'msg.hi': 'Hola Entre Nieblas, quiero información.', 'msg.imm': 'Hola Entre Nieblas, me interesa la {t}. ¿Me comparten fechas y tarifas?',
    'faq.title': 'Preguntas frecuentes',
    'cta.eyebrow': 'Reserva tu experiencia', 'quote.text': 'Cada experiencia que diseñamos busca tejer lazos entre las personas, las montañas y las tradiciones.', 'foot.blurb': 'Experiencias de viaje con propósito en el noroccidente de Caldas.', 'wa.bubble': '¿Te ayudamos a elegir tu experiencia?',
    'cta.title': '¿Abrimos la ventana?', 'cta.text': 'Escríbenos y te respondemos con disponibilidad, tarifas y detalles.', 'cta.btn': 'Escribir por WhatsApp',
    'foot.explore': 'Explora', 'foot.contact': 'Contacto', 'foot.place': 'La Merced, Caldas<br>Colombia', 'foot.wa': 'Escríbenos por WhatsApp',
    'detail.inc': 'Incluye', 'detail.cta': 'Reservar esta experiencia', 'detail.close': 'Cerrar',
    'casao.eyebrow': 'Inmersión de 1 día', 'casao.facts.mod': 'Modalidad', 'casao.facts.dur': 'Duración', 'casao.facts.loc': 'Ubicación', 'casao.facts.type': 'Tipo de turismo',
    'casao.clock': 'Tu día va en {t}', 'casao.clock.of': 'de 5 a 6 horas', 'casao.steps': 'Tu día, paso a paso', 'casao.who': 'Quiénes hacen posible la ruta', 'casao.tel': 'Tel.', 'casao.book': 'Reservar esta ruta',
    'casao.start': 'Aquí empieza tu día', 'casao.end': 'Fin del recorrido', 'detail.more': 'Ver la ruta completa →',
    'home.eyebrow': 'Explora', 'home.title': 'Todo lo que puedes vivir con nosotros', 'home.sub': 'Elige una sección para ver los detalles.',
    'tile.exp': 'Medio día o día completo, guiadas por gente del territorio.', 'tile.feat': 'Inmersión de 1 día', 'tile.casao': 'Parapente, Jeep, miradores, templo y café con casao en un solo día.', 'tile.imm': 'Viajes de varios días para quedarte entre la niebla.', 'tile.prop': 'Un plan para familias, parejas, empresas, colegios y grupos.', 'tile.com': 'Turismo que deja valor en el territorio.', 'tile.about': 'Misión, visión y propósito.', 'tile.book': 'Cuéntanos qué te mueve y armamos tu plan.',
    'trip.title': 'Mi viaje', 'trip.fab': 'Mi viaje', 'trip.empty': 'Aún no has guardado nada. Toca el corazón en una experiencia para sumarla.', 'trip.count.one': '1 experiencia guardada', 'trip.count.many': '{n} experiencias guardadas', 'trip.book': 'Reservar estas experiencias', 'trip.clear': 'Vaciar', 'trip.remove': 'Quitar', 'wiz.selected': 'Tu selección:',
    'detail.share': 'Copiar enlace', 'detail.copied': '¡Enlace copiado!',
    'exp.empty.t': 'Eso aún no está en el mapa', 'exp.empty.d': 'Prueba con otra palabra o con una de estas ideas:', 'exp.empty.all': 'Ver todas las experiencias', 'ecard.from': 'Desde',
    'wiz.s1': 'Quién', 'wiz.s2': 'Tiempo', 'wiz.s3': 'Intereses', 'wiz.s4': 'Datos', 'wiz.s5': 'Resumen',
    'res.review': 'Revisa tu plan antes de enviarlo', 'res.msg': 'Mensaje de WhatsApp (puedes editarlo)', 'res.when': 'Fecha', 'res.contact': 'Contacto', 'res.change': 'Cambiar',
    'res.demo2': 'Modo demostración: aún no hay un número de WhatsApp configurado. Copiamos el mensaje para que lo pegues y lo envíes tú.',
    'lvl.easy': 'Nivel fácil', 'lvl.mid': 'Nivel moderado', 'lvl.calm': 'Ritmo tranquilo', 'people': 'personas',
    'toast.added': 'Agregada a tu viaje', 'toast.removed': 'Quitada de tu viaje',
    'story.vids.eyebrow': 'En su voz', 'story.vids.title': 'Escúchanos, con sonido', 'story.watch': 'Ver y escuchar', 'story.play': 'Reproducir', 'story.pause': 'Pausar', 'story.mute': 'Silenciar', 'story.unmute': 'Activar sonido', 'story.full': 'Pantalla completa', 'story.again': 'Ver otra vez', 'story.next': 'Siguiente video →', 'story.err': 'No se pudo cargar el video.', 'story.open': 'Abrir el archivo', 'story.seek': 'Progreso del video', 'story.state.play': 'Reproduciendo', 'story.state.pause': 'En pausa', 'story.state.end': 'Terminó', 'story.lang': '', 'story.stage': 'Fotos del territorio',
    'meta.title': 'Entre Nieblas — Aventura y tradición | Operadora turística en La Merced, Caldas',
    'meta.desc': 'Operadora turística en La Merced, Caldas. Experiencias, inmersiones y propuestas creadas desde el territorio y con su comunidad.'
  },
  en: {
    'a11y.skip': 'Skip to content',
    'nav.exp': 'Experiences', 'nav.imm': 'Immersions', 'nav.route': 'Casao Route', 'nav.home': 'Home', 'nav.more': 'More', 'intro.skip': 'Skip', 'nav.prop': 'Packages', 'nav.com': 'Community', 'nav.about': 'About us', 'nav.book': 'Plan your trip',
    'menu.label': 'Menu', 'menu.close': 'Close', 'menu.hint': 'Write to us', 'menu.place': 'La Merced, Caldas · Colombia',
    'trip.cta': 'Book', 'trip.aria': 'My trip', 'nav.label': 'Main',
    'hero.eyebrow': 'La Merced, Caldas · Colombia',
    'hero.fog.touch': 'Touch and drag to clear the mist', 'hero.greet.am': 'Good morning from La Merced, Caldas', 'hero.greet.pm': 'Good afternoon from La Merced, Caldas', 'hero.greet.nt': 'Good evening from La Merced, Caldas',
    'stats.label': 'Entre Nieblas in numbers', 'stat.exp': 'experiences to live', 'stat.imm': 'multi-day immersions', 'stat.prov': 'local partners on the Casao Route',
    'foot.about': 'About us', 'foot.top': 'Back to top', 'foot.follow': 'Social media', 'casao.at': 'About {t} into the route',
    'hero.title': 'Open the window.<br><em>The land</em> is waiting.',
    'hero.lead': 'We design experiences with the communities of north-western Caldas: sunrise hikes, wood-fire cooking, farm-grown coffee and bonfire nights.',
    'hero.cta1': 'See experiences', 'hero.cta1.s': 'Half-day or full-day, with people from the land', 'hero.cta2.s': 'Four questions and a plan made for you', 'hero.cta2': 'Plan your trip', 'hero.featured': 'Featured experiences', 'hero.place': 'North-western Caldas',
    'search.label': 'Search experiences', 'search.ph': 'What do you want to live? Birds, coffee, hearth…', 'search.type': 'Any type', 'search.btn': 'Search', 'search.none': 'We found no experiences for that search. Try another word or clear the filter.', 'search.note': 'Results for “{q}”', 'search.clear': 'Clear search', 'hero.scroll': 'Scroll', 'hero.fog': 'Move your cursor to clear the mist', 'hero.alt': 'Mountain forest among the mist',
    'manifest.tag': 'Our purpose',
    'manifest.text': 'We believe tourism can give something back to the land: recover traditions, strengthen local identity and improve the lives of the people who live in the mountains.',
    'cat.all': 'All', 'cat.nature': 'Breathe', 'cat.adventure': 'Move', 'cat.culture': 'Learn', 'cat.food': 'Taste', 'cat.community': 'Give back',
    'cat.nature.full': 'Nature', 'cat.adventure.full': 'Adventure', 'cat.culture.full': 'Culture & tradition', 'cat.food.full': 'Food', 'cat.community.full': 'Community',
    'exp.eyebrow': 'Experiences', 'exp.title': 'What moves you?',
    'exp.sub': 'Pick by interest and slide. Every experience is led by people from the land.', 'exp.all': 'Plan your trip →', 'exp.tip': 'Every experience can be adapted to your group.', 'ecard.link': 'See experience →', 'ecard.place': 'Caldas, Colombia',
    'route.eyebrow': 'Your route', 'route.title': 'From sunrise to bonfire', 'route.sub': 'Follow the stops in order. Tap or hover over each one.', 'route.g1': 'Day experiences', 'route.g2': 'Overnight immersions',
    'rail.prev': 'Previous', 'rail.next': 'Next', 'exp.count': '{n} experiences', 'exp.drag': 'Drag or swipe',
    'btn.details': 'See details', 'btn.add': 'Add to my trip', 'btn.added': 'In my trip', 'btn.remove': 'Remove from my trip',
    'imm.eyebrow': 'Immersions', 'imm.title': 'Stay among the mist',
    'imm.sub': 'Multi-day journeys to live the land slowly: sleep in the countryside, cook, work the soil and listen to the people who live here.',
    'imm.itin': 'Itinerary', 'btn.imm': 'I want this immersion',
    'prop.eyebrow': 'Packages', 'prop.title': 'A plan for every group',
    'prop.sub': 'The route changes with who travels and what they want to feel.', 'prop.ideal': 'Ideal experiences', 'prop.cta': 'Build this plan',
    'custom.title': 'Imagining something different?', 'custom.text': 'As a tourism and events operator, we design tailor-made itineraries: celebrations, retreats, film shoots, study trips.', 'custom.cta': 'Tell us your idea',
    'com.eyebrow': 'Community', 'com.title': 'When you travel, the land grows',
    'com.lead': 'We work with local businesses, guides and families so tourism becomes a real and lasting opportunity.',
    'about.eyebrow': 'About us', 'about.title': 'Adventure and tradition',
    'about.sub': 'Entre Nieblas S.A.S. showcases the natural, cultural and human potential of north-western Caldas.',
    'about.values': 'Institutional values', 'about.values.eyebrow': 'What guides us', 'about.mission': 'Mission', 'about.vision': 'Vision', 'about.purpose': 'Purpose',
    'about.mission.txt': 'To develop the tourism potential of our area through sustainable, authentic and memorable experiences, supporting local people in showcasing their businesses, products and knowledge.',
    'about.vision.txt': 'To be the fastest-growing and most recognised tour operator in north-western Caldas, known for its commitment to sustainability, social impact and the quality of its experiences.',
    'about.purpose.txt': 'To connect people with the essence of the land, driving local development through experiences that preserve memory, culture and biodiversity.',
    'wiz.eyebrow': 'Plan your trip', 'wiz.title': "Tell us and we'll build your plan",
    'wiz.sub': 'Four quick questions. At the end we show you a proposal and send it via WhatsApp.',
    'wiz.step': 'Step {n} of {t}', 'wiz.progress': 'Progress', 'wiz.next': 'Next', 'wiz.back': 'Back', 'wiz.finish': 'See my plan', 'wiz.restart': 'Start over', 'wiz.edit': 'Edit answers',
    'wiz.q1': 'Who is travelling?', 'wiz.q2': 'How much time do you have?', 'wiz.q3': 'What moves you? (pick one or more)', 'wiz.q4': 'Last details',
    'who.solo': 'Solo', 'who.pareja': 'As a couple', 'who.familia': 'With family', 'who.amigos': 'With friends', 'who.empresa': 'Work team', 'who.educativo': 'School or university',
    'days.1': 'One day', 'days.2': 'Weekend · 2 days', 'days.3': 'Three days or more', 'days.0': 'Not sure yet',
    'days.1d': 'A half-day or full-day experience', 'days.2d': 'One night in the countryside', 'days.3d': 'Two-night immersion', 'days.0d': 'Recommend something',
    'form.name': 'Name', 'form.contact': 'Your WhatsApp or email', 'form.date': 'Approximate date', 'form.people': 'People', 'form.msg': 'Anything else we should know (optional)', 'form.msg.ph': 'Children, reduced mobility, celebrations…',
    'form.err.name': 'Please tell us your name.', 'form.err.contact': 'Enter an email (ana@mail.com) or a phone number (300 123 4567).', 'form.err.date': 'Choose today or a later date.', 'form.err.people': 'Between 1 and 200 people.', 'form.err.interest': 'Pick at least one option.', 'form.err.who': 'Please choose an option.', 'form.err.days': 'Please choose an option.',
    'res.title': 'Your Entre Nieblas plan', 'res.who': 'Travelling', 'res.days': 'Length', 'res.mood': 'Moves you', 'res.immersion': 'Suggested immersion', 'res.exps': 'Suggested experiences', 'res.mine': 'Chosen by you',
    'res.send': 'Send via WhatsApp', 'res.copy': 'Copy message', 'res.copied': 'Copied!', 'res.demo': 'Demo mode: no WhatsApp number is configured yet. This is the message that would be sent:',
    'msg.body': 'Hello Entre Nieblas, I am {name}. Group: {who} ({people} people). Approximate date: {date}. Length: {days}. We are into: {mood}. Suggested plan: {plan}.{notes} Contact: {contact}.',
    'msg.nodate': 'to be defined', 'msg.notes': ' Comments: {msg}.', 'msg.hi': 'Hello Entre Nieblas, I would like some information.', 'msg.imm': 'Hello Entre Nieblas, I am interested in the {t}. Could you share dates and rates?',
    'faq.title': 'Frequently asked questions',
    'cta.eyebrow': 'Book your experience', 'quote.text': 'Every experience we design weaves bonds between people, mountains and traditions.', 'foot.blurb': 'Travel experiences with purpose in north-western Caldas.', 'wa.bubble': 'Shall we help you choose your experience?',
    'cta.title': 'Shall we open the window?', 'cta.text': 'Write to us and we will reply with availability, rates and details.', 'cta.btn': 'Write on WhatsApp',
    'foot.explore': 'Explore', 'foot.contact': 'Contact', 'foot.place': 'La Merced, Caldas<br>Colombia', 'foot.wa': 'Message us on WhatsApp',
    'detail.inc': 'Includes', 'detail.cta': 'Book this experience', 'detail.close': 'Close',
    'casao.eyebrow': 'One-day immersion', 'casao.facts.mod': 'Format', 'casao.facts.dur': 'Duration', 'casao.facts.loc': 'Location', 'casao.facts.type': 'Type of tourism',
    'casao.clock': 'Your day so far: {t}', 'casao.clock.of': 'of 5 to 6 hours', 'casao.steps': 'Your day, step by step', 'casao.who': 'Who makes the route possible', 'casao.tel': 'Tel.', 'casao.book': 'Book this route',
    'casao.start': 'Your day starts here', 'casao.end': 'End of the route', 'detail.more': 'See the full route →',
    'home.eyebrow': 'Explore', 'home.title': 'Everything you can live with us', 'home.sub': 'Pick a section to see the details.',
    'tile.exp': 'Half-day or full-day, led by people from the land.', 'tile.feat': 'One-day immersion', 'tile.casao': 'Paragliding, Jeep, viewpoints, church and coffee with casao in a single day.', 'tile.imm': 'Multi-day journeys to stay among the mist.', 'tile.prop': 'A plan for families, couples, companies, schools and groups.', 'tile.com': 'Tourism that leaves value in the territory.', 'tile.about': 'Mission, vision and purpose.', 'tile.book': 'Tell us what moves you and we build your plan.',
    'trip.title': 'My trip', 'trip.fab': 'My trip', 'trip.empty': 'Nothing saved yet. Tap the heart on an experience to add it.', 'trip.count.one': '1 experience saved', 'trip.count.many': '{n} experiences saved', 'trip.book': 'Book these experiences', 'trip.clear': 'Clear all', 'trip.remove': 'Remove', 'wiz.selected': 'Your selection:',
    'detail.share': 'Copy link', 'detail.copied': 'Link copied!',
    'exp.empty.t': 'That is not on the map yet', 'exp.empty.d': 'Try another word or one of these ideas:', 'exp.empty.all': 'See all experiences', 'ecard.from': 'From',
    'wiz.s1': 'Who', 'wiz.s2': 'Time', 'wiz.s3': 'Interests', 'wiz.s4': 'Details', 'wiz.s5': 'Summary',
    'res.review': 'Review your plan before sending it', 'res.msg': 'WhatsApp message (you can edit it)', 'res.when': 'Date', 'res.contact': 'Contact', 'res.change': 'Edit',
    'res.demo2': 'Demo mode: no WhatsApp number is configured yet. We copied the message so you can paste and send it yourself.',
    'lvl.easy': 'Easy level', 'lvl.mid': 'Moderate level', 'lvl.calm': 'Relaxed pace', 'people': 'people',
    'toast.added': 'Added to your trip', 'toast.removed': 'Removed from your trip',
    'story.vids.eyebrow': 'In their voice', 'story.vids.title': 'Hear us out, with sound on', 'story.watch': 'Watch and listen', 'story.play': 'Play', 'story.pause': 'Pause', 'story.mute': 'Mute', 'story.unmute': 'Sound on', 'story.full': 'Full screen', 'story.again': 'Watch again', 'story.next': 'Next video →', 'story.err': 'The video could not be loaded.', 'story.open': 'Open the file', 'story.seek': 'Video progress', 'story.state.play': 'Playing', 'story.state.pause': 'Paused', 'story.state.end': 'Ended', 'story.lang': 'Spanish audio and captions', 'story.stage': 'Photos of the region',
    'meta.title': 'Entre Nieblas — Adventure and tradition | Tour operator in La Merced, Caldas',
    'meta.desc': 'Tour operator in La Merced, Caldas, Colombia. Experiences, immersions and packages created from the land and with its community.'
  }
};


/* ---- La Ruta del Casao (contenido del documento) ---- */
window.EN_CASAO = {
  id: 'casao', img: 'wide-b.jpg',
  es: {
    title: 'La Ruta del Casao', sub: 'Paisajismo, historia y sabor',
    types: ['Naturaleza', 'Cultural', 'Patrimonial', 'Gastronómico', 'Comunitario'],
    mod: 'Recorrido turístico integral de 1 día, con visita a la pista de parapente como experiencia principal, recorrido en Jeep desde una de las veredas al casco urbano y experiencias gastronómicas, de historia y de cultura.',
    dur: '5 a 6 horas · experiencia de 1 día',
    loc: 'La Merced, Caldas, Colombia · vereda Alto del Tambor y casco urbano',
    desc: [
      'La Ruta del Casao es una experiencia turística integral operada por Entre Nieblas S.A.S., que invita a descubrir La Merced, Caldas, a través de la aventura, sus paisajes, su historia y su gastronomía.',
      'La experiencia inicia con una emocionante visita a la pista de parapente desde la vereda Alto del Tambor, donde los visitantes podrán contemplar la cordillera occidental y los vecinos municipios de Marmato, Riosucio, Filadelfia, Caramanta y el corregimiento de Bonafont, así como el imponente paisaje del cañón del río Cauca.',
      'Posteriormente, se realiza un recorrido en el tradicional Jeep hacia el casco urbano, visitando los miradores Marmato y La Virgen, donde se disfruta de los paisajes y se conocen historias y particularidades del territorio. El recorrido incluye la visita al Templo Nuestra Señora de las Mercedes, referente histórico, arquitectónico y religioso del municipio.',
      'La jornada culmina con un delicioso almuerzo tradicional en el Restaurante La Locha y una parada en Sacramento Café para disfrutar de un auténtico café colombiano acompañado del tradicional casao mercedeño, producto gastronómico que nos representa a nivel nacional.',
      'Es una propuesta que integra aventura, patrimonio, naturaleza y gastronomía, mientras genera oportunidades económicas para los prestadores locales y fortalece la identidad turística de La Merced.'
    ],
    stops: [
      { t: 'Recepción, traslado e inducción', dur: '30 min', mid: 30, who: 'Entre Nieblas S.A.S.', d: 'Recibimiento por parte del equipo de Entre Nieblas, traslado a la vereda Alto del Tambor e inducción a la experiencia.' },
      { t: 'Vuelo en parapente', dur: '60–90 min', mid: 75, who: 'Parapente La Merced', d: 'La experiencia principal, desde la pista de la vereda Alto del Tambor: cordillera occidental, Marmato, Riosucio, Filadelfia, Caramanta, Bonafont y el imponente cañón del río Cauca.' },
      { t: 'Recorrido en Jeep y miradores', dur: '40 min', mid: 40, who: 'Mirador Marmato · Mirador La Virgen', d: 'En el tradicional Jeep hacia el casco urbano, con paradas en los miradores Marmato y La Virgen para contemplar, fotografiar y escuchar las historias y particularidades del territorio.' },
      { t: 'Visita al templo e historia', dur: '35 min', mid: 35, who: 'Templo Nuestra Señora de las Mercedes', d: 'Referente histórico, arquitectónico y religioso de La Merced.' },
      { t: 'Almuerzo en La Locha', dur: '45 min', mid: 45, who: 'Restaurante La Locha', d: 'Un delicioso almuerzo tradicional.' },
      { t: 'Café en Sacramento Café', dur: '25 min', mid: 25, who: 'Sacramento Café', d: 'Un auténtico café colombiano con el tradicional casao mercedeño, el producto gastronómico que representa a La Merced a nivel nacional, y una mirada a la cultura cafetera de la región.' }
    ],
    transit: 'Desplazamientos y transiciones: 30–45 min', total: 'Total estimado: 5–6 horas',
    providers: [
      { n: 'Entre Nieblas S.A.S.', s: 'Operación turística, guía, coordinación y acompañamiento' },
      { n: 'Parapente La Merced', s: 'Pista de parapente', c: '314 810 1819' },
      { n: 'Mirador Marmato', s: 'Contemplación paisajística y fotografía', c: '' },
      { n: 'Mirador La Virgen', s: 'Contemplación paisajística e interpretación', c: '' },
      { n: 'Templo Nuestra Señora de las Mercedes', s: 'Visita histórica, arquitectónica y religiosa', c: '' },
      { n: 'Restaurante La Locha', s: 'Almuerzo típico', c: '310 747 2514' },
      { n: 'Sacramento Café', s: 'Degustación de café colombiano', c: '322 563 6938' }
    ],
    operator: 'Operador responsable: Entre Nieblas S.A.S., encargado de comercializar, coordinar y acompañar toda la experiencia, articulando los prestadores turísticos y gastronómicos participantes.',
    note: 'La programación está sujeta a las condiciones meteorológicas, la disponibilidad del operador de parapente y la logística de los desplazamientos.'
  },
  en: {
    title: 'The Casao Route', sub: 'Landscape, history and flavour',
    types: ['Nature', 'Cultural', 'Heritage', 'Gastronomic', 'Community-based'],
    mod: 'A full one-day tour with a visit to the paragliding launch as the main experience, a Jeep ride from one of the villages to the town centre, and food, history and culture experiences.',
    dur: '5 to 6 hours · one-day experience',
    loc: 'La Merced, Caldas, Colombia · Alto del Tambor village and town centre',
    desc: [
      'The Casao Route is a full tourism experience operated by Entre Nieblas S.A.S. that invites you to discover La Merced, Caldas, through adventure, its landscapes, its history and its food.',
      'It starts with an exciting visit to the paragliding launch in the Alto del Tambor village, where visitors can take in the western Andes range and the neighbouring towns of Marmato, Riosucio, Filadelfia, Caramanta and the district of Bonafont, as well as the striking landscape of the Cauca River canyon.',
      'Next comes a ride in the traditional Jeep to the town centre, stopping at the Marmato and La Virgen viewpoints, where you enjoy the views and learn stories and peculiarities of the territory. The route includes a visit to Nuestra Señora de las Mercedes church, a historic, architectural and religious landmark of the town.',
      'The day ends with a delicious traditional lunch at Restaurante La Locha and a stop at Sacramento Café for authentic Colombian coffee served with the traditional casao of La Merced, a food product that represents the town nationwide.',
      'It is a proposal that brings together adventure, heritage, nature and gastronomy, while creating economic opportunities for local providers and strengthening the tourism identity of La Merced.'
    ],
    stops: [
      { t: 'Welcome, transfer and briefing', dur: '30 min', mid: 30, who: 'Entre Nieblas S.A.S.', d: 'Welcome by the Entre Nieblas team, transfer to the Alto del Tambor village and an introduction to the experience.' },
      { t: 'Paragliding flight', dur: '60–90 min', mid: 75, who: 'Parapente La Merced', d: 'The main experience, from the launch in Alto del Tambor: the western Andes, Marmato, Riosucio, Filadelfia, Caramanta, Bonafont and the striking Cauca River canyon.' },
      { t: 'Jeep ride and viewpoints', dur: '40 min', mid: 40, who: 'Marmato Viewpoint · La Virgen Viewpoint', d: 'In the traditional Jeep to the town centre, stopping at the Marmato and La Virgen viewpoints to look, take photos and hear the stories and peculiarities of the territory.' },
      { t: 'Church visit and history', dur: '35 min', mid: 35, who: 'Nuestra Señora de las Mercedes church', d: 'A historic, architectural and religious landmark of La Merced.' },
      { t: 'Lunch at La Locha', dur: '45 min', mid: 45, who: 'Restaurante La Locha', d: 'A delicious traditional lunch.' },
      { t: 'Coffee at Sacramento Café', dur: '25 min', mid: 25, who: 'Sacramento Café', d: 'Authentic Colombian coffee with the traditional casao of La Merced, the food product that represents the town nationwide, and a glimpse of the region’s coffee culture.' }
    ],
    transit: 'Transfers and transitions: 30–45 min', total: 'Estimated total: 5–6 hours',
    providers: [
      { n: 'Entre Nieblas S.A.S.', s: 'Tour operation, guide, coordination and support' },
      { n: 'Parapente La Merced', s: 'Paragliding launch', c: '314 810 1819' },
      { n: 'Marmato Viewpoint', s: 'Scenery and photography', c: '' },
      { n: 'La Virgen Viewpoint', s: 'Scenery and interpretation', c: '' },
      { n: 'Nuestra Señora de las Mercedes church', s: 'Historic, architectural and religious visit', c: '' },
      { n: 'Restaurante La Locha', s: 'Traditional lunch', c: '310 747 2514' },
      { n: 'Sacramento Café', s: 'Colombian coffee tasting', c: '322 563 6938' }
    ],
    operator: 'Responsible operator: Entre Nieblas S.A.S., in charge of selling, coordinating and accompanying the whole experience, bringing together the participating tourism and food providers.',
    note: 'The schedule depends on weather conditions, the availability of the paragliding operator and transfer logistics.'
  }
};

/* ---- Experiencias (map: posición ilustrativa en el mapa, viewBox 1000x620) ---- */
// TODO(fotos): TODAS las imágenes son provisionales (recortes de fotogramas de video generado con IA; muestran montañas alpinas,
// no el paisaje real de Caldas). Para cambiarlas: pon las fotos reales en una carpeta y corre
//   python3 tools/optimize-images.py <carpeta-con-las-fotos>   (genera assets/img/*.webp|avif)
// y actualiza EN_ALT (abajo) con lo que muestre cada foto.
// TODO(precios): agrega price: <COP por persona> a cada experiencia para mostrar «Desde $…» en las tarjetas (hoy no hay precios).
window.EN_EXPERIENCES = [
  { id: 'casao', slug: 'ruta-del-casao', short: { es: 'Ruta del Casao', en: 'Casao Route' }, cats: ['adventure', 'culture', 'food', 'community'], img: 'wide-b.jpg', dur: '5–6 h', route: true,
    es: { t: 'La Ruta del Casao', d: 'Parapente en Alto del Tambor, recorrido en Jeep por los miradores, el templo del pueblo, almuerzo tradicional y café con casao mercedeño. Paisajismo, historia y sabor en un día.', inc: ['Operación, guía y acompañamiento de Entre Nieblas', 'Vuelo en parapente (Parapente La Merced)', 'Recorrido en Jeep y miradores Marmato y La Virgen', 'Visita al Templo Nuestra Señora de las Mercedes', 'Almuerzo típico en el Restaurante La Locha', 'Café y casao mercedeño en Sacramento Café'] },
    en: { t: 'The Casao Route', d: 'Paragliding at Alto del Tambor, a Jeep ride through the viewpoints, the town church, a traditional lunch and coffee with the local casao. Landscape, history and flavour in one day.', inc: ['Operation, guide and support by Entre Nieblas', 'Paragliding flight (Parapente La Merced)', 'Jeep ride and Marmato and La Virgen viewpoints', 'Visit to Nuestra Señora de las Mercedes church', 'Traditional lunch at Restaurante La Locha', 'Coffee and local casao at Sacramento Café'] } },
  { id: 'amanecer', slug: 'amanecer-entre-nieblas', short: { es: 'Amanecer', en: 'Sunrise' }, cats: ['nature', 'adventure'], img: 'c1.jpg', dur: '4 h', lvl: 'mid', grp: [2, 12], map: [290, 160],
    es: { t: 'Amanecer entre nieblas', d: 'Salimos antes del sol por caminos veredales para ver cómo la niebla se levanta de la montaña. Termina con un desayuno campesino.', inc: ['Guía local', 'Desayuno campesino', 'Hidratación', 'Seguro de la actividad'] },
    en: { t: 'Sunrise among the mist', d: 'We set out before dawn along rural paths to watch the mist lift off the mountain. It ends with a farmhouse breakfast.', inc: ['Local guide', 'Farmhouse breakfast', 'Water', 'Activity insurance'] } },
  { id: 'aves', slug: 'observacion-de-aves', short: { es: 'Aves', en: 'Birds' }, cats: ['nature'], img: 'c2.jpg', dur: '3 h', lvl: 'calm', grp: [1, 10], map: [175, 300],
    es: { t: 'Observación de aves', d: 'Un recorrido pausado con guía del territorio para escuchar y reconocer las aves que viven en el bosque nublado.', inc: ['Guía local', 'Recorrido interpretativo', 'Refrigerio', 'Seguro de la actividad'] },
    en: { t: 'Birdwatching', d: 'A slow walk with a local guide to listen for and identify the birds that live in the cloud forest.', inc: ['Local guide', 'Interpretive walk', 'Snack', 'Activity insurance'] } },
  { id: 'cabalgata', slug: 'cabalgata-caminos-de-herradura', short: { es: 'Cabalgata', en: 'Horse ride' }, cats: ['adventure', 'culture'], img: 'c4.jpg', dur: '3 h', lvl: 'easy', grp: [2, 10], map: [720, 235],
    es: { t: 'Cabalgata por caminos de herradura', d: 'Recorremos a caballo los caminos que usaron arrieros y campesinos, entre cafetales, pastos y miradores.', inc: ['Caballo y equipo', 'Guía local', 'Hidratación', 'Seguro de la actividad'] },
    en: { t: 'Horseback ride on old mule trails', d: 'We ride the paths once used by muleteers and farmers, among coffee farms, pastures and viewpoints.', inc: ['Horse and gear', 'Local guide', 'Water', 'Activity insurance'] } },
  { id: 'miradores', slug: 'ruta-de-miradores', short: { es: 'Miradores', en: 'Viewpoints' }, cats: ['adventure', 'nature'], img: 'c5.jpg', dur: '6 h', lvl: 'mid', grp: [2, 14], map: [830, 120],
    es: { t: 'Ruta de miradores', d: 'Un día de caminata por senderos rurales hasta miradores con vista a la montaña y al mar de nubes, con almuerzo en finca.', inc: ['Guía local', 'Almuerzo campesino', 'Hidratación', 'Seguro de la actividad'] },
    en: { t: 'Viewpoint trail', d: 'A day hike along rural trails to lookouts over the mountains and the sea of clouds, with lunch at a farm.', inc: ['Local guide', 'Farm lunch', 'Water', 'Activity insurance'] } },
  { id: 'cafe', slug: 'del-grano-a-la-taza', short: { es: 'Café', en: 'Coffee' }, cats: ['culture', 'food'], img: 'c6.jpg', dur: '3 h', lvl: 'calm', grp: [2, 15], map: [650, 455],
    es: { t: 'Del grano a la taza', d: 'Una familia caficultora te enseña el camino del café: del cafetal al secado, el tostado y una cata guiada.', inc: ['Recorrido por la finca', 'Cata guiada', 'Bebida y bocado local', 'Anfitriones del territorio'] },
    en: { t: 'From bean to cup', d: 'A coffee-farming family shows you the path of coffee: from the plantation to drying, roasting and a guided tasting.', inc: ['Farm tour', 'Guided tasting', 'Local drink and bite', 'Local hosts'] } },
  { id: 'cocina', slug: 'cocina-de-fogon', short: { es: 'Fogón', en: 'Hearth' }, cats: ['food', 'culture'], img: 'c7.jpg', dur: '3 h', lvl: 'calm', grp: [2, 12], map: [400, 485],
    es: { t: 'Cocina de fogón', d: 'Cocinamos con una familia campesina platos de la tradición local y nos sentamos juntos a la mesa.', inc: ['Taller de cocina', 'Comida compartida', 'Receta para llevar', 'Anfitriones del territorio'] },
    en: { t: 'Wood-fire cooking', d: 'We cook traditional local dishes with a farming family and sit down together at the table.', inc: ['Cooking workshop', 'Shared meal', 'Recipe to take home', 'Local hosts'] } },
  { id: 'oficios', slug: 'oficios-y-saberes', short: { es: 'Oficios', en: 'Crafts' }, cats: ['culture', 'community'], img: 'c3.jpg', dur: '2.5 h', lvl: 'calm', grp: [2, 12], map: [505, 200],
    es: { t: 'Tejiendo memoria: oficios y saberes', d: 'Talleres con artesanas y artesanos del territorio. Aprendes un oficio y escuchas las historias detrás de cada pieza.', inc: ['Taller guiado', 'Materiales', 'Pieza para llevar', 'Artesanos locales'] },
    en: { t: 'Weaving memory: crafts and knowledge', d: 'Workshops with local artisans. You learn a craft and hear the stories behind each piece.', inc: ['Guided workshop', 'Materials', 'Piece to take home', 'Local artisans'] } },
  { id: 'mercado', slug: 'mercado-campesino', short: { es: 'Mercado', en: 'Market' }, cats: ['community', 'food'], img: 'c8.jpg', dur: '2 h', lvl: 'easy', grp: [2, 20], map: [425, 365],
    es: { t: 'Mercado campesino y emprendimientos', d: 'Conoce a quienes producen lo que comes: encuentros con emprendimientos locales y productos agroecológicos.', inc: ['Recorrido guiado', 'Degustaciones', 'Encuentro con emprendedores', 'Compras directas al productor'] },
    en: { t: 'Farmers’ market and local ventures', d: 'Meet the people who produce what you eat: visits to local businesses and agroecological products.', inc: ['Guided tour', 'Tastings', 'Meet the entrepreneurs', 'Buy directly from producers'] } },
  { id: 'siembra', slug: 'siembra-un-arbol', short: { es: 'Siembra', en: 'Planting' }, cats: ['community', 'nature'], img: 'c9.jpg', dur: '3 h', lvl: 'easy', grp: [2, 25], map: [785, 400],
    es: { t: 'Siembra un árbol', d: 'Participa en la reforestación local con la comunidad y compensa tu huella de viaje con un árbol que seguirá creciendo.', inc: ['Plántula y herramientas', 'Educación ambiental', 'Acompañamiento comunitario', 'Refrigerio'] },
    en: { t: 'Plant a tree', d: 'Join local reforestation with the community and offset your travel footprint with a tree that will keep growing.', inc: ['Sapling and tools', 'Environmental education', 'Community support', 'Snack'] } }
];

window.EN_IMMERSIONS = [
  { id: 'casa', short: { es: 'Casa de Montaña', en: 'Mountain House' }, img: 'wide-c.jpg', suggest: ['nature', 'adventure'],
    es: { t: 'Inmersión Casa de Montaña', d: 'Un fin de semana para bajar el ritmo: dormir en el campo, comer lo que da la finca y despertar entre la niebla.', pill: '2 días · 1 noche',
      itin: [['Día 1', 'Recibimiento, almuerzo campesino, caminata de atardecer, cena y noche de fogata con relatos.'], ['Día 2', 'Amanecer entre nieblas, desayuno, taller de oficios y despedida.']] },
    en: { t: 'Mountain House Immersion', d: 'A weekend to slow down: sleep in the countryside, eat what the farm gives and wake up among the mist.', pill: '2 days · 1 night',
      itin: [['Day 1', 'Welcome, farm lunch, sunset walk, dinner and a bonfire night with stories.'], ['Day 2', 'Sunrise among the mist, breakfast, crafts workshop and farewell.']] } },
  { id: 'cafetera', short: { es: 'Cafetera', en: 'Coffee' }, img: 'wide-a.jpg', suggest: ['culture', 'food'],
    es: { t: 'Inmersión Cafetera', d: 'Vive el ciclo del café junto a una familia caficultora y entiende cuánto trabajo y cuánta tradición hay en cada taza.', pill: '3 días · 2 noches',
      itin: [['Día 1', 'Llegada, recorrido por el cafetal y cena con la familia anfitriona.'], ['Día 2', 'Labores del día en la finca, beneficio y secado, cocina de fogón y cata.'], ['Día 3', 'Caminata por los alrededores, desayuno y cierre con compras directas a productores.']] },
    en: { t: 'Coffee Immersion', d: 'Live the coffee cycle with a coffee-growing family and see how much work and tradition goes into every cup.', pill: '3 days · 2 nights',
      itin: [['Day 1', 'Arrival, coffee-farm tour and dinner with the host family.'], ['Day 2', 'A day of farm work, processing and drying, wood-fire cooking and tasting.'], ['Day 3', 'Walk around the area, breakfast and a farewell with direct purchases from producers.']] } },
  { id: 'raices', short: { es: 'Raíces', en: 'Roots' }, img: 'wide-b.jpg', suggest: ['community', 'nature'],
    es: { t: 'Inmersión Raíces', d: 'Un viaje regenerativo: siembra, educación ambiental y trabajo junto a la comunidad para dejar el territorio mejor de como lo encontraste.', pill: '3 días · 2 noches',
      itin: [['Día 1', 'Bienvenida, recorrido de reconocimiento y charla con líderes comunitarios.'], ['Día 2', 'Jornada de siembra y reforestación, almuerzo comunitario y taller de educación ambiental.'], ['Día 3', 'Observación de aves, balance de la experiencia y despedida.']] },
    en: { t: 'Roots Immersion', d: 'A regenerative trip: planting, environmental education and work alongside the community to leave the land better than you found it.', pill: '3 days · 2 nights',
      itin: [['Day 1', 'Welcome, orientation walk and a talk with community leaders.'], ['Day 2', 'Tree-planting and reforestation day, community lunch and an environmental education workshop.'], ['Day 3', 'Birdwatching, a look back at the experience and farewell.']] } }
];

window.EN_PROPS = [
  { id: 'familias', who: 'familia', exps: ['cafe', 'cocina', 'siembra'],
    es: { t: 'Familias', d: 'Planes para compartir entre generaciones, con ritmo flexible y comida hecha en casa.', li: ['Actividades para todas las edades', 'Ritmo flexible y descansos', 'Almuerzos y meriendas locales'] },
    en: { t: 'Families', d: 'Plans to share across generations, with a flexible pace and home-cooked food.', li: ['Activities for all ages', 'Flexible pace and breaks', 'Local lunches and snacks'] } },
  { id: 'parejas', who: 'pareja', exps: ['amanecer', 'cocina', 'aves'],
    es: { t: 'Parejas', d: 'Escapadas lentas entre la niebla: amaneceres, cena de fogón, silencio y café.', li: ['Amaneceres y atardeceres', 'Cena de fogón', 'Silencio, café y montaña'] },
    en: { t: 'Couples', d: 'Slow getaways among the mist: sunrises, wood-fire dinner, silence and coffee.', li: ['Sunrises and sunsets', 'Wood-fire dinner', 'Silence, coffee and mountains'] } },
  { id: 'empresas', who: 'empresa', exps: ['casao', 'miradores', 'siembra'],
    es: { t: 'Empresas y equipos', d: 'Retiros y bienestar en la montaña, con impacto social que se puede medir.', li: ['Dinámicas de integración', 'Retiros de planeación', 'Impacto social medible'] },
    en: { t: 'Companies and teams', d: 'Retreats and wellbeing in the mountains, with measurable social impact.', li: ['Team-building activities', 'Planning retreats', 'Measurable social impact'] } },
  { id: 'educativos', who: 'educativo', exps: ['aves', 'siembra', 'oficios'],
    es: { t: 'Colegios y universidades', d: 'Salidas pedagógicas y educación ambiental guiadas por gente del territorio.', li: ['Guías con enfoque educativo', 'Siembra y observación de aves', 'Material para el aula'] },
    en: { t: 'Schools and universities', d: 'Field trips and environmental education led by people from the land.', li: ['Educational guides', 'Tree planting and birdwatching', 'Classroom material'] } },
  { id: 'eventos', who: 'amigos', exps: ['casao', 'cabalgata', 'cocina'],
    es: { t: 'Grupos y eventos', d: 'Celebraciones y encuentros con identidad: aniversarios, reuniones, viajes entre amigos.', li: ['Aniversarios y reuniones', 'Logística y operación', 'Experiencias a la medida'] },
    en: { t: 'Groups and events', d: 'Celebrations and gatherings with identity: anniversaries, reunions, trips with friends.', li: ['Anniversaries and reunions', 'Logistics and operations', 'Tailor-made experiences'] } }
];

window.EN_COMMIT = {
  es: ['Política “Cero plástico de un solo uso”', 'Educación ambiental con turistas y comunidades', 'Compensación de emisiones con reforestación local', 'Productos locales y agroecológicos en cada ruta', 'Prioridad a guías y proveedores del territorio', 'Participación de mujeres, jóvenes y grupos étnicos'],
  en: ['“Zero single-use plastic” policy', 'Environmental education for tourists and communities', 'Emissions offset through local reforestation', 'Local and agroecological products on every route', 'Priority to local guides and suppliers', 'Participation of women, young people and ethnic groups']
};
window.EN_VALUES = {
  es: [['Compromiso con la comunidad', 'Fomentamos la participación activa de los habitantes del territorio, fortaleciendo sus capacidades y generando beneficios compartidos.'],
    ['Respeto por la naturaleza', 'Promovemos un turismo consciente, responsable con el medio ambiente y comprometido con la conservación.'],
    ['Autenticidad', 'Ofrecemos experiencias genuinas que reflejan la identidad cultural y las tradiciones del territorio.'],
    ['Sostenibilidad', 'Integramos lo social, ambiental y económico en cada acción para garantizar un desarrollo armónico y duradero.'],
    ['Innovación y calidad', 'Buscamos mejorar continuamente nuestros procesos y productos turísticos, apostando por la creatividad y la excelencia.'],
    ['Trabajo en equipo', 'Valoramos la cooperación entre comunidades, instituciones y aliados estratégicos para construir un turismo solidario y eficiente.']],
  en: [['Commitment to the community', 'We encourage the active participation of the people of the territory, strengthening their capacities and generating shared benefits.'],
    ['Respect for nature', 'We promote conscious tourism that is environmentally responsible and committed to conservation.'],
    ['Authenticity', 'We offer genuine experiences that reflect the cultural identity and traditions of the territory.'],
    ['Sustainability', 'We integrate the social, environmental and economic in every action to ensure harmonious and lasting development.'],
    ['Innovation and quality', 'We continuously improve our processes and tourism products, betting on creativity and excellence.'],
    ['Teamwork', 'We value cooperation between communities, institutions and strategic partners to build supportive and efficient tourism.']]
};
window.EN_FAQ = {
  es: [['¿Cómo funciona la reserva?', 'Nos escribes por WhatsApp con la fecha y el número de personas. Te respondemos para confirmar disponibilidad, tarifas y detalles del plan.'],
    ['¿Qué pasa si llueve?', 'La lluvia y la niebla hacen parte de la montaña. Ajustamos el recorrido y la hora para que disfrutes con seguridad, o reprogramamos contigo.'],
    ['¿Qué debo llevar?', 'Ropa por capas, impermeable, calzado cerrado cómodo, protector solar y ganas de caminar despacio.'],
    ['¿Hay planes para niños o personas mayores?', 'Sí. Cuéntanos quiénes viajan y adaptamos el ritmo y las actividades.']],
  en: [['How does booking work?', 'Message us on WhatsApp with your date and number of people. We reply to confirm availability, rates and plan details.'],
    ['What if it rains?', 'Rain and mist are part of the mountain. We adjust the route and timing so you can enjoy it safely, or reschedule with you.'],
    ['What should I bring?', 'Layered clothing, a rain jacket, comfortable closed shoes, sunscreen and a will to walk slowly.'],
    ['Are there plans for children or older adults?', 'Yes. Tell us who is travelling and we adapt the pace and activities.']]
};

/* ---- Fotos y videos reales (assets/img/story, assets/video). Los pies describen solo lo que se ve. Ver js/story.js ---- */
window.EN_STORY = {
  photos: {
    'feria': { w: 960, h: 1280, s: [480, 800], c: '#989993', lq: 'data:image/webp;base64,UklGRkoBAABXRUJQVlA4ID4BAABwBgCdASoYACAAPuFgp02opaOiMAwBEBwJagDBDvUqvn/UvDv1Hkz3rXKuD4BXJ9dDljUp5+4HiU56xyAA94fbEvPwRqbf3M8p+XdZU+wbUUIjDCNIw3TD7jbs9TmQr5CxM2TziA8XyquBDEm1XipFBZvO8mQc5LEM/hi9sHau98yW3tuHeQC77UZKBtetR/WqF6XocNdXEkw6HgVrVZdkon0tPz2wL7bvlqcsgXWgeTOAdAdrDSctNxRwteQPTJ4M9wl8SzUbM6A8m6FHpxyhq9QIpj5PxjqgAXjlbV2ArnV2dO7SIFBbVx+DIVdcTCxNna4fosvDsRi+wyVy9iwEfRGwScOUnFJ3C+Yqgb4Yvs9zOMcgZUH4mRcXrCAFlW9g3qQp0PAjqauKxehd1QmyNAere7ePPQInL9EAAAA=', ar: '4/5', pos: '45% 62%', zoom: 1,
      alt: { es: "El equipo de Entre Nieblas, con chaleco y gorra, atiende un puesto en una feria en la plaza junto a personas con trajes típicos.", en: "The Entre Nieblas team, in vests and caps, staffs a stand at a plaza fair beside people in traditional dress." }, cap: { es: "Feria en la plaza: el equipo con anfitriones en traje típico.", en: "Plaza fair: the team with hosts in traditional dress." }, tag: { es: "Lo que nos identifica", en: "What makes us who we are" } },
    'finca-rosada': { w: 1200, h: 1600, s: [480, 800, 1200], c: '#8c8483', lq: 'data:image/webp;base64,UklGRuAAAABXRUJQVlA4INQAAABQBQCdASoYACAAPtlgpE2oJiOiN/qoAQAbCUAZZYruBv65bNNXOhTux++xCwQakUiBMHgA/vcCwF40ZovHC1UdEoBOfmLTqt0BxHFBIZ2mrrNf2fwfnWUFuxdmFv3VhY0iU4vYBFyOyPH/2dIF5HHMmFWzJpt+z9i/SZTJOPXTLGZbi0U0t0Q7W/XLs9VrpD6iHrOI+7Af8Jz8ZvVLSsqoIEATGvylnEoPu5xPdm8hRY6SfiIdW4AdzfUuUVr5/DQKwmakkVlOCy6jtN0H+2D4hHgAAA==', ar: '4/5', pos: '50% 64%', zoom: 1.3, origin: '48% 60%',
      alt: { es: "Un grupo escucha a una anfitriona frente a una casa rural pintada de fucsia y amarillo; el guía la acompaña con un bastón.", en: "A group listens to a host in front of a rural house painted fuchsia and yellow; the guide stands beside her with a walking stick." }, cap: { es: "Una anfitriona recibe al grupo frente a su casa.", en: "A host welcomes the group outside her home." }, tag: { es: "Quienes te reciben", en: "Those who welcome you" } },
    'fiambre': { w: 1200, h: 1600, s: [480, 800, 1200], c: '#afaca1', lq: 'data:image/webp;base64,UklGRiwBAABXRUJQVlA4ICABAAAQBgCdASoYACAAPu1qrFEppaQiqAqpMB2JZgDA/MH9UJti3h5mAReZUcpfAVLsCpoIdepxeE/IdwAA/vx6NV03/tLdmGPbeTLINN3f+5rtjxuodQZyF10O+dFrHMJHf4iD0t2J7P9Tt6QjSCxtQJuFmRhfHmOFYKUbe5XpkvlhCZAGeOylKvCt6HI+Dn2C8LKsUJhaH7DlhfgQm5Yc+wiCGoyFyiBw/JyCy8k6wJxxOcVdyobN955p7cE8zVtP/wu8tliO6OGL+N+mJP9Sl2iq7ole2ogcWOMELQ2FqyjNIQWMzpsvm0RABRLREyaKqCAUMh+h8zOh9xvHg56wwITrNgmIDS/dUhXfBFs0ydDlQPafTuM/DgBs7ZC8lHF8AAA=', ar: '4/5', pos: '50% 55%', zoom: 1,
      alt: { es: "Mesa al aire libre con almuerzo servido sobre hojas de plátano, vasos de bebida y varias personas comiendo.", en: "Outdoor table with lunch served on banana leaves, cups of drink and several people eating." }, cap: { es: "Almuerzo servido sobre hoja de plátano, con la montaña al fondo.", en: "Lunch served on a banana leaf, mountains beyond." }, tag: { es: "A la mesa", en: "At the table" } },
    'sendero-flores': { w: 1200, h: 1600, s: [480, 800, 1200], c: '#6e6c5a', lq: 'data:image/webp;base64,UklGRigBAABXRUJQVlA4IBwBAADQBgCdASoYACAAPu1sqk8ppiOiMBgIATAdiWIAv2rfqQGuSYcjVSZMLbSo/nASOBHGTyqe1Ue0BlCDXkJroyAA/tmZCp2GazX5L6arM363xIfJGEQBGwjIf3EImo2wK7rovT17wFSuT2L/YY6TwqCu+nYs6KicA/AO49DXo1f77e/7TS/7Zmkp1ewT9vQ2q3DyaUJO+9CuVjfMX3Bfos5/ew0/d4/Y++Oo4Jln6UfZ/em2wvLuRJ1dV26t6jAIcOQsmABK+3J7F/1hrkeDJO3vA7rRzAc//hU1pIHNsckSKviQo1HvFS1F4yJaBk586pIEi1KtqxOcFNn9a9zfNb7nm8yRf9waFcKTQfULS6tLw97mkX/+fBYwJfoAAA==', ar: '4/5', pos: '50% 50%', zoom: 1,
      alt: { es: "Un grupo camina de espaldas por un sendero entre vegetación y flores rojas.", en: "A group walks away from the camera along a path among greenery and red flowers." }, cap: { es: "Caminar es la forma de llegar.", en: "Walking is how you arrive." }, tag: { es: "Paso a paso", en: "Step by step" } },
    'artesano': { arch: true, w: 1200, h: 1600, s: [480, 800, 1200], c: '#847e79', lq: 'data:image/webp;base64,UklGRg4BAABXRUJQVlA4IAIBAADQBQCdASoYACAAPu1oqU+ppaOiMBgIATAdiWQAuwGNDHBR9142mNFQgVEigJYEkR7/ouvP6XYAAP6tkMyx08rfcflG6Fu90dhqbVmDZwy5SoA+oNtcGogOfdNmsybTzFyPHgukvPJCssnBlKbo/izmWJ3CqM8ZnXsuHyi7jo3yWkboPuC/158tVW6Fno0zvamxqXPEvLOoOJgZM63IdvRpPpCcYyFkRE9vilGeGQHfzHo6cRqhzdKy4mWdGDUlAJ9AMk9mFrmlh6eV+w9x0+t1pQsATiT9R3e8OVMdYSKLG+zHr8i2ZBvAhCyQpVYbs5NbNR/XS2XpUMu1RKZpj9R0cAA=', ar: '4/5', pos: '42% 40%', zoom: 1.15, origin: '45% 38%',
      alt: { es: "Un artesano mayor sostiene una canasta tejida de colores bajo un corredor de casa rural; el guía, con bastón, lo escucha en primer plano.", en: "An older artisan holds up a colourful woven basket under a farmhouse porch; the guide, with a walking stick, listens in the foreground." }, cap: { es: "Un artesano mayor muestra una canasta tejida de colores.", en: "An older artisan shows a colourful woven basket." }, tag: { es: "Oficios que se heredan", en: "Crafts passed down" } },
    'camino-montana': { w: 1200, h: 1600, s: [480, 800, 1200], c: '#7d7a69', lq: 'data:image/webp;base64,UklGRu4AAABXRUJQVlA4IOIAAABwBQCdASoYACAAPu1kqU2ppaOiMAgBMB2JQBdgBA/wvWsv4w44RVLVAIXT/GerZUqozJqgAP6oaWfZlOe8/JTDh6ermzmx6SIU7nmc71WcQvZFOfA5/CSZ6ro3kcAZJY85YsTJhSInFIVmbnIuApjEwnzLfyjO04nRwiYJ0rdYkThvNWFkucRq3XSS/ZoRqvKfTWewwy3shj5Tk3m0oMTwLj1NfMg9dpUOI3eUt7FVJLc2Hx2WzXivdm8twemFWCwH6T5R4caXZczhh7ctQvzwLSM0+4BpWrCJY51Bv/FDc2AA', ar: '4/5', pos: '55% 46%', zoom: 1,
      alt: { es: "Un grupo camina por un camino de finca con cerca de alambre y montañas al fondo.", en: "A group walks along a farm track with a wire fence and mountains behind." }, cap: { es: "Entre cercas y montañas, el grupo avanza junto al guía.", en: "Between fences and mountains, the group walks with the guide." }, tag: { es: "Con guía local", en: "With a local guide" } },
    'reconocimiento': { w: 1500, h: 2000, s: [480, 800, 1200], c: '#827b69', lq: 'data:image/webp;base64,UklGRiYBAABXRUJQVlA4IBoBAADQBQCdASoYACAAPu1kq06ppaQiKA1RMB2JaACdMoAvgbRhHNhhbFcPb0Cjjikm+e18k9I+gDqAAPvQVUhDMDEC7hOyViOMaDN8k5D+rzuvPfd97260XZ+NoVNjgxAbVZ2PC4g3quu1ZZnrXDlli4bHXp8mdN3s3Na7/4cbIsFU9CDB5lL5SOPf/FalQeVQRHJDpRyyyofsqEcskOkS3OGCipR3TSMKNcJioAarjaKqutPT4RIAUE2T+7cszN0FcDWbFiYUsCUPrsWpCgFJF9mx+IgduywvZkXoXvGPxoHPMxN6vPoMi0FaTtY2qB8wjmCj7LeM9avtY5qNYF2YYkfU0D/V4DMjV+NZEEN3dXtGa4QOpvyYRVuysAA=', ar: '16/9', pos: '50% 51%', zoom: 1,
      alt: { es: "El guía de Entre Nieblas, con chaleco y gorra «EN», sostiene un reconocimiento en un escenario, junto a otras dos personas sonrientes.", en: "The Entre Nieblas guide, in an “EN” vest and cap, holds an award on stage beside two smiling people." }, cap: { es: "El equipo recibe un reconocimiento.", en: "The team receives a recognition." }, tag: { es: "Reconocidos", en: "Recognised" } },
    'parapente': { w: 591, h: 808, s: [480], c: '#527295', lq: 'data:image/webp;base64,UklGRoAAAABXRUJQVlA4IHQAAACQBACdASoXACAAPt1YpE2opSOiN/qoARAbiUAVw4E28j7BUvnYSGJAbXXiDQAAvAI3T8M0KNit45AjBPuz2Iil4idcXNETrjIDIN8I6GZRfD37M3Ubcrjam30WbPUF5b1cgRiWR4uKI0TGJ80wOs8AggDgAA==', ar: '4/5', pos: '40% 30%', zoom: 1,
      alt: { es: "Un parapente azul vuela sobre un valle de montañas verdes.", en: "A blue paraglider flies over a valley of green mountains." }, cap: { es: "Parapente sobre el valle.", en: "Paraglider over the valley." }, tag: { es: "", en: "" } },
    'canon-cauca': { w: 1169, h: 1422, s: [480, 800], c: '#8f938b', lq: 'data:image/webp;base64,UklGRqQAAABXRUJQVlA4IJgAAAAQBQCdASoYAB0APu1qqFAppiOiqA1RMB2JQBibCNY0ixULuFIsyfPKC2cumbg7i65gAP7zr3TqqhSGZ/B3JuVJREXCa4E47ZnBQgqvbXYecbxoshGsuXuxQtJ9q8uBz5BflDcnRdCQgNLde01qlDw7E6yubzRKLWaChLQT8EblanivC7C2wzX6a8/1Aozm5igGJnc5MQAAAA==', ar: '4/5', pos: '50% 45%', zoom: 1,
      alt: { es: "Mirador sobre el cañón del río Cauca, con nubes sobre las montañas y bambú en primer plano.", en: "Viewpoint over the Cauca River canyon, with clouds over the mountains and bamboo in the foreground." }, cap: { es: "El cañón del río Cauca entre nubes.", en: "The Cauca River canyon among clouds." }, tag: { es: "", en: "" } },
    'iglesia-techos': { w: 1600, h: 1066, s: [640, 1024, 1600], c: '#667484', lq: 'data:image/webp;base64,UklGRoQAAABXRUJQVlA4IHgAAAAwBACdASoYABAAPu1iqU2ppaOiMAgBMB2JQBOj+ABgVpb17jp9L7KC/AAA/lm5R7oPJMV0XE1wujzIpIu77W3nbY2HpuSU4MILEYWYZq5txXqClu3STzRLNRHu3PlyWu4pD6kf7QOn2nqoPNuE0WqTUjNRFjwAAAA=', ar: '4/5', pos: '62% 50%', zoom: 1,
      alt: { es: "Dos torres de iglesia sobre los tejados del pueblo, con montañas azules al fondo.", en: "Two church towers rising above the town’s rooftops, with blue mountains behind." }, cap: { es: "Las torres de la iglesia sobre los tejados de La Merced.", en: "The church towers above the rooftops of La Merced." }, tag: { es: "Lo que se hereda", en: "What is handed down" } },
    'pueblo-loma': { w: 1600, h: 1066, s: [640, 1024, 1600], c: '#718686', lq: 'data:image/webp;base64,UklGRnoAAABXRUJQVlA4IG4AAADwAwCdASoYABAAPu1kqk4ppaQiMAgBMB2JYgCdACHYnGqwFbHnJwqgAP7DAc7puXRT6GlLBwHgAUZY5zN0qeY69KycmfTS3l08/UcpBd2Z7uloH0nnS1XALSbJ0dhvbweJ7eD/y9gTDtAxCNfMAA==', ar: '3/2', pos: '55% 45%', zoom: 1,
      alt: { es: "El pueblo sobre una loma verde, con la iglesia y montañas en capas.", en: "The town on a green hill, with its church and layered mountains." }, cap: { es: "", en: "" }, tag: { es: "", en: "" } },
    'iglesia-fachada': { arch: true, w: 1600, h: 1066, s: [640, 1024, 1600], c: '#6d7076', lq: 'data:image/webp;base64,UklGRoYAAABXRUJQVlA4IHoAAADwAwCdASoYABAAPu1iqU2ppaOiMAgBMB2JZQCdAB470TsKFUo2z/+gAPeGc7P1fEw6YDyVRE3CrzHTDv3pu4kqYi4yL69F6ggeebS0fn9ooF7crf0TO18eBINADq9NEK5c6ykZbOof80KWawUS5vtAcCSTXKDcUiAAAA==', ar: '1/1', pos: '50% 40%', zoom: 1,
      alt: { es: "Fachada del templo vista desde abajo: dos torres con celosía de concreto contra un cielo nublado.", en: "Church façade seen from below: two towers with concrete lattice against a cloudy sky." }, cap: { es: "Celosía de concreto en la fachada del templo.", en: "Lattice work on the church façade." }, tag: { es: "", en: "" } },
  },
  // Qué foto va en cada lugar del sitio (vacío = sin foto). Se cambian desde /admin → Fotos y videos del recorrido.
  slots: { manifest0: 'iglesia-techos', manifest1: 'feria', manifest2: 'finca-rosada', cta: 'pueblo-loma', rail0: 'sendero-flores', rail1: 'fiambre',
    stopParapente: 'parapente', stopMiradores: 'canon-cauca', stopTemplo: 'iglesia-fachada', inmersiones: 'camino-montana', comunidad: 'artesano', nosotros: 'reconocimiento' },
  videos: [
    { id: 'presentacion', src: 'assets/video/presentacion.mp4', poster: 'assets/video/presentacion.webp', w: 464, h: 832, dur: '0:40', c: '#82847c',
      title: { es: 'Presentación de la operadora', en: 'Introducing the operator' }, tag: { es: 'Conócenos', en: 'Meet us' } },
    { id: 'la-merced', src: 'assets/video/la-merced.mp4', poster: 'assets/video/la-merced.webp', w: 576, h: 1024, dur: '0:59', c: '#767777',
      title: { es: 'La Merced: nuestro paisaje, su gente', en: 'La Merced: our landscape, its people' }, tag: { es: '¿Por qué «Entre Nieblas»?', en: 'Why “Entre Nieblas”?' } }
  ]
};
