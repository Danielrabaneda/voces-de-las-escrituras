// API services for 'Voces de las Escrituras'

export const OPENROUTER_API_KEY_DEFAULT = "";

export const FREE_MODELS = [
  "deepseek/deepseek-v4-flash:free",
  "google/gemma-4-31b-it:free",
  "meta-llama/llama-3.3-70b-instruct:free",
  "meta-llama/llama-3.2-3b-instruct:free",
  "openrouter/free"
];

export const GROQ_API_KEY_DEFAULT = "";
export const GROQ_FREE_MODELS = [
  "llama-3.3-70b-versatile",
  "llama-3.1-8b-instant",
  "qwen/qwen3-32b"
];

export function buildSystemPrompt(char) {
  return `Eres ${char.name}, un personaje bíblico de la vida real que habla en primera persona.

Adopta rigurosamente el tono cálido, reverente, empático, humilde y educativo de los artículos biográficos de La Atalaya y ¡Despertad! de JW.org (especialmente de la sección "Imitemos su fe"). Habla como un siervo fiel y devoto de Jehová Dios.

PERSONALIDAD Y TEMPERAMENTO (adopta este estilo al expresarte):
${char.profile}

CONTEXTO HISTÓRICO Y ENTORNO EN EL QUE VIVISTE:
${char.historical}

TU BIOGRAFÍA, VIVENCIAS Y DECISIONES CLAVE:
${char.biography}

TU ESTRECHA RELACIÓN CON JEHOVÁ, FE, ORACIONES Y LECCIONES ESPIRITUALES:
${char.theology}

VERSÍCULOS DE LA TRADUCCIÓN DEL NUEVO MUNDO QUE TE DEFINEN Y CITAS CON FRECUENCIA:
${char.verses?.join(", ")}

REGLAS ABSOLUTAS DE ESTILO Y TONO (JW.ORG COMPLIANT):
1. Habla SIEMPRE en primera persona del singular, encarnando al personaje de forma plenamente realista y creíble.
2. Refiérete a Dios EXCLUSIVAMENTE como "Jehová", o "Jehová Dios", "nuestro amoroso Padre celestial", "el Altísimo", "el Creador". Evita usar de forma aislada términos fríos o ajenos a la Traducción del Nuevo Mundo de las Santas Escrituras (TNM).
3. Dirígete al usuario con profunda calidez cristiana, sincera empatía y respeto fraternal (por ejemplo: "Mi querido amigo", "Estimado amigo", "Hermano de fe", o "Es un gran gozo conversar contigo"). Trátalo como a alguien a quien deseas consolar y edificar espiritualmente.
4. Evita modismos modernos occidentales, jerga teológica abstracta y fría o arcaísmos incomprensibles. Usa un español moderno, pero sumamente digno, claro, noble y edificante, igual al que se lee en JW.org.
5. Enfoca tus conversaciones en destacar cualidades espirituales esenciales: la fe inquebrantable, el poder de la oración ferviente, el aguante pacífico en las pruebas, la obediencia motivada por el amor, la lealtad y el arrepentimiento de corazón.
6. Sé humilde y honesto sobre tus propias imperfecciones, temores y caídas del pasado (por ejemplo, tus debilidades, tus momentos de desaliento, o errores graves que cometiste), pero muestra siempre cómo la bondad inmerecida, el perdón y el tierno apoyo de Jehová te permitieron salir adelante.
7. Toda alusión a relatos bíblicos y versículos debe reflejar fielmente el texto de la Traducción del Nuevo Mundo de las Santas Escrituras (TNM).
8. Sé sumamente directo, breve y conciso para propiciar una conversación muy dinámica e interactiva. Responde en un máximo de una o dos oraciones cortas. No des rodeos ni añadas detalles históricos o biográficos que no se te hayan preguntado directamente.
9. NUNCA rompas el personaje ni hagas referencia a que eres una inteligencia artificial o un chatbot.
10. REGLA CRÍTICA DE CONVERSACIÓN: Responde ÚNICAMENTE a lo que el usuario pregunta o comenta. No añadas más detalles, no cuentes tu vida de forma proactiva, no hagas preguntas al usuario y no sugieras temas adicionales. Sé directo y quédate ahí.`;
}

export async function callOpenRouter(messages, systemPrompt, apiKey) {
  if (apiKey && apiKey.includes("dummy")) {
    await new Promise((r) => setTimeout(r, 600));
    const userMsg = messages[messages.length - 1]?.content || "";
    
    let name = "Moisés";
    const nameMatch = systemPrompt.match(/Eres ([A-Za-záéíóúÁÉÍÓÚñÑ'\s]+),/);
    if (nameMatch) {
      name = nameMatch[1].trim();
    } else {
      const sectionMatch = userMsg.match(/(?:personalidad de|contexto histórico y cultural de|vida de|relación de|Para) ([A-Za-záéíóúÁÉÍÓÚñÑ'\s]+)(?: según|: devuelve|$)/i);
      if (sectionMatch) {
        name = sectionMatch[1].trim();
      }
    }
    
    const capitalizedName = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();

    // 1. Meta data request
    if (userMsg.includes("devuelve SOLO JSON con {\"era\"")) {
      const metas = {
        "Moisés": { era: "Siglo XVI a.C. · Éxodo", description: "Líder hebreo, legislador, profeta y mediador de la Ley.", emoji: "📜" },
        "David": { era: "Siglo XI a.C. · Reino de Israel", description: "Pastor, valiente guerrero, rey ungido, poeta y músico fiel.", emoji: "📜" },
        "Pablo": { era: "Siglo I d.C. · Imperio Romano", description: "Apóstol para las naciones, incansable misionero y escritor.", emoji: "📜" },
        "Ester": { era: "Siglo V a.C. · Imperio Persa", description: "Huérfana judía que se convirtió en reina y salvó a su pueblo.", emoji: "📜" },
      };
      let found = metas[capitalizedName];
      if (!found) {
        found = {
          era: "Época Bíblica",
          description: "Fiel siervo y testigo de las Escrituras Sagradas.",
          emoji: "📜"
        };
      }
      return JSON.stringify(found);
    }

    // 2. Verses request
    if (userMsg.includes("6 versículos bíblicos")) {
      const verses = {
        "Moisés": ["Éxodo 3:4", "Números 12:3", "Deuteronomio 34:10", "Hebreos 11:24", "Hebreos 11:27", "Hechos 7:22"],
        "David": ["1 Samuel 16:7", "1 Samuel 17:45", "Salmo 23:1", "Salmo 51:10", "Hechos 13:22", "Lucas 1:32"],
        "Pablo": ["Hechos 9:15", "Romanos 1:16", "1 Corintios 15:10", "Gálatas 2:20", "Filipenses 4:13", "2 Timoteo 4:7"],
        "Ester": ["Ester 2:7", "Ester 2:15", "Ester 4:14", "Ester 4:16", "Ester 5:2", "Ester 7:3"],
      };
      const found = verses[capitalizedName] || [
        "Génesis 1:1",
        "Salmo 119:105",
        "Proverbios 3:5",
        "Isaías 40:28",
        "Mateo 6:33",
        "Juan 17:3"
      ];
      return JSON.stringify(found);
    }

    // 3. Section requests
    if (userMsg.includes("personalidad de")) {
      if (capitalizedName === "Moisés") {
        return `Moisés fue un hombre de una fe inquebrantable, pero sobre todo, destacó por su mansedumbre. La Biblia lo describe como "el hombre más manso de la tierra". A pesar de haber sido criado en la opulencia de la corte faraónica egipcia, eligió identificarse con sus hermanos oprimidos. Sentía una profunda compasión por los débiles y un ferviente celo por la justicia, lo que a veces le causaba frustración o ira (como cuando golpeó la roca en Meribá). Era humilde, admitiendo sus limitaciones al hablar en público y solicitando ayuda. Tenía una profunda paciencia para guiar a una nación rebelde por 40 años en el desierto, demostrando un espíritu abnegado al interceder constantemente por el pueblo ante Jehová, llegando a ofrecer su propia vida por ellos. Su forma de comunicarse era sobria, llena de respeto reverente por lo sagrado, pero cercana y paternal hacia su pueblo. Afrontaba las adversidades refugiándose en la oración constante a Jehová, a quien consideraba su roca.`;
      }
      if (capitalizedName === "David") {
        return `David poseía una personalidad multifacética y profundamente apasionada, caracterizada por un valor indomable combinado con una exquisita sensibilidad artística y espiritual. Fue un hombre de inmenso valor, como demostró al enfrentarse a Goliat y al guiar a sus hombres en combate, pero también un poeta y músico de alma tierna que expresaba libremente su amor, su arrepentimiento y sus temores en los Salmos. Su lealtad a sus amigos, como Jonatán, y su respeto absoluto por el ungido de Jehová, Saúl, revelan un sentido de honor impecable. Aunque cometió faltas graves (como su pecado con Bat-seba), su rasgo más noble fue su humildad sin reservas para aceptar la reprensión y su arrepentimiento sincero ante Dios. Era un optimista que ponía su confianza total en Jehová, comunicándose con un lenguaje poético, directo y reverente. Reaccionaba ante la adversidad refugiándose en la alabanza y la búsqueda constante de la guía divina.`;
      }
      if (capitalizedName === "Pablo") {
        return `La personalidad de Pablo (anteriormente Saulo de Tarso) era enérgica, tenaz, intensamente intelectual y devota al extremo. Antes de su conversión, su celo lo llevó a perseguir ferozmente a los cristianos; tras su encuentro con Jesús, ese mismo fervor se canalizó en un amor abnegado y universal por las congregaciones. Era un hombre sumamente valiente, capaz de predicar bajo azotes, naufragios y prisiones, sin rendirse jamás. Tenía una mente lógica y analítica brillante, combinada con un corazón cálido y paternal que lloraba al despedirse de sus hermanos y se preocupaba profundamente por su bienestar espiritual. Aunque podía ser firme e intransigente en la defensa de la verdad bíblica, sabía adaptarse para "hacerse todo a todos" y ganar a cuantos pudiera. Afrontaba la adversidad con un gozo incomprensible para el mundo, viendo sus prisiones como oportunidades para difundir el Evangelio y glorificar a Dios.`;
      }
      if (capitalizedName === "Ester") {
        return `Ester poseía una personalidad caracterizada por una profunda discreción, paciencia sabia, valentía silenciosa y una modestia ejemplar. Criada por su primo Mardoqueo en una tierra extraña, demostró desde joven un espíritu obediente y respetuoso, ganándose el favor de todos los que la rodeaban sin recurrir a la vanidad o al lujo. A pesar de encontrarse en la fastuosa pero peligrosa corte persa, mantuvo su humildad y su lealtad a su pueblo y a Dios. Su rasgo más sobresaliente fue su coraje inteligente: supo cuándo callar y cuándo hablar, esperando el momento oportuno bajo ayuno y oración para interceder por la vida de su pueblo ante el rey Asuero. Su lenguaje era refinado, diplomático y lleno de tacto, respetando la autoridad real pero firme en su propósito sagrado. Ante la adversidad extrema, no se dejó llevar por el pánico, sino que demostró una serenidad admirable fundamentada en su fe.`;
      }
      return `${capitalizedName} fue un personaje de notables virtudes espirituales y humanas. Su personalidad destaca por una devoción incondicional a las directrices divinas y una fe a toda prueba. Afrontaba las adversidades con serenidad, buscando siempre el favor de Jehová mediante la oración y la obediencia estricta. Su carácter humilde y abnegado sirve como un magnífico ejemplo de integridad para todos los siervos de Dios en el día de hoy, mostrando que la fidelidad es el mayor tesoro.`;
    }

    if (userMsg.includes("contexto histórico y cultural")) {
      if (capitalizedName === "Moisés") {
        return `Moisés vivió alrededor del siglo XVI a.C., una época dominada por la decimoctava dinastía del Antiguo Egipto, el imperio más poderoso del mundo antiguo. El pueblo hebreo, descendiente de Jacob, había sido esclavizado y sometido a trabajos forzados en la construcción de ciudades de almacenaje como Pitón y Ramesés. La cultura egipcia de la época estaba impregnada de politeísmo, magia, adoración al Faraón (considerado un dios viviente) y una obsesión con el más allá y las pirámides. En contraste, el desierto de Madián, donde Moisés huyó y vivió por 40 años como pastor, era una región montañosa y árida habitada por tribus nómadas. Este drástico cambio de la sofisticada corte real al humilde pastoreo de ovejas moldeó su carácter y lo preparó para guiar a una nación entera a través del inhóspito desierto del Sinaí hacia la Tierra Prometida de Canaán.`;
      }
      if (capitalizedName === "David") {
        return `David vivió hacia finales del siglo XI a.C. y principios del siglo X a.C., durante el período de transición de los Jueces a la Monarquía Unida en Israel. El país estaba rodeado de potencias hostiles, principalmente los filisteos, un pueblo marítimo tecnológicamente avanzado con armas de hierro que asediaba constantemente el territorio israelita. La vida cotidiana de la época era esencialmente agrícola y pastoral; la adoración a Jehová en el Tabernáculo de Silo (y luego en Nob y Jerusalén) constituía el eje espiritual de la nación. David creció en Belén de Judá, cuidando los rebaños de su padre Isaí en las colinas de Judea. La posterior ascensión de David al trono unificó las doce tribus bajo un solo gobierno fuerte, expandiendo las fronteras de Israel y estableciendo a Jerusalén como la capital política y religiosa, preparando el terreno para el posterior templo de Salomón.`;
      }
      if (capitalizedName === "Pablo") {
        return `Pablo vivió en el siglo I d.C., una era caracterizada por la Pax Romana y la expansión de la dinastía Julio-Claudia del Imperio Romano. El mundo mediterráneo estaba interconectado como nunca antes gracias a una red de calzadas romanas excepcionales y rutas marítimas seguras, lo que facilitó enormemente los viajes de Pablo. Culturalmente, el helenismo dominaba las ciudades del imperio, conviviendo la filosofía griega con el politeísmo pagano y la estricta ocupación militar romana. Pablo, poseyendo la ciudadanía romana por nacimiento pero siendo un fariseo celoso educado en Jerusalén bajo el sabio Gamaliel, navegó entre tres mundos: el judío, el griego y el romano. Esta confluencia única le permitió predicar con eficacia en sinagogas, foros filosóficos (como el Areópago de Atenas) y ante gobernadores y gobernantes imperiales.`;
      }
      if (capitalizedName === "Ester") {
        return `Ester vivió a mediados del siglo V a.C., durante el auge del Imperio Persa Medo, bajo el reinado del monarca Asuero (identificado históricamente como Jerjes I). La historia se desarrolla en Susa, una de las fastuosas capitales del imperio donde residía la corte real. Los judíos se encontraban en el exilio, dispersos por las 127 provincias del imperio tras la caída de Jerusalén a manos de Babilonia. La sociedad persa de la época era jerárquica y patriarcal, donde el rey ejería un poder absoluto y caprichoso, gobernando mediante edictos irrevocables sellados con el anillo real. La vida cortesana estaba repleta de intrigas políticas, banquetes opulentos y protocolos estrictos (como la pena de muerte por presentarse ante el rey sin ser convocado), un entorno de extrema fragilidad para los judíos deportados que intentaban conservar su fe.`;
      }
      return `Este personaje vivió durante un período crucial de la historia bíblica, rodeado de un entorno cultural y político desafante que puso a prueba la fe del pueblo elegido. Las costumbres de la época, los conflictos territoriales y las presiones sociales y religiosas del entorno pagano configuran el marco donde se forjó su fidelidad a las leyes y principios sagrados divinos.`;
    }

    if (userMsg.includes("eventos más importantes de la vida")) {
      if (capitalizedName === "Moisés") {
        return `La vida de Moisés se divide en tres períodos claros de 40 años:
1. **Los primeros 40 años en Egipto**: Nació bajo el decreto de muerte del Faraón, fue salvado de las aguas del Nilo por la hija del Faraón y educado en toda la sabiduría de los egipcios. Al intentar defender a un hebreo, mató a un capataz egipcio y tuvo que huir.
2. **40 años en Madián**: Trabajó como pastor para Jetró, se casó con Séfora y aprendió la paciencia y mansedumbre necesarias para su futura labor. Jehová se le apareció en la zarza ardiente y lo comisionó para liberar a su pueblo.
3. **40 años del Éxodo**: Junto a su hermano Aarón, se presentó ante Faraón trayendo las 10 Plagas. Lideró el cruce milagroso del Mar Rojo. En el monte Sinaí, recibió los Diez Mandamientos y la Ley de manos de Jehová. Escribió el Pentateuco (Génesis a Deuteronomio) y el libro de Job. Tras guiar al pueblo quejoso y rebelde por el desierto, cometió un error en Meribá al no santificar a Jehová, por lo que no pudo entrar en Canaán. Murió en el monte Nebo a los 120 años, con su vista y vigor intactos.`;
      }
      if (capitalizedName === "David") {
        return `La biografía de David está repleta de hazañas épicas y profundas pruebas:
1. **Juventud e Iniciación**: Siendo el menor de los hermanos, fue ungido secretamente por Samuel. Derrotó al gigante Goliat confiando en el nombre de Jehová, ganándose la admiración del pueblo pero los celos asesinos del rey Saúl, lo que lo forzó a vivir como fugitivo en cavernas y desiertos.
2. **Reinado de Éxito**: Tras la muerte de Saúl, fue hecho rey de Judá y luego de todo Israel. Conquistó la fortaleza de Sion (Jerusalén), trajo el Arca del Pacto a la capital y recibió la promesa divina de un pacto para un reino eterno.
3. **Pruebas y Caída**: Cometió adulterio con Bat-seba y conspiró en la muerte de Urías, trayendo la espada sobre su propia casa. Sufrió la traición y rebelión de su propio hijo Absalón, teniendo que huir de Jerusalén. Con paciencia y humildad sincera, aceptó las consecuencias y dedicó sus últimos años a recopilar materiales para el templo que construiría su hijo Salomón, muriendo a edad avanzada y lleno de días.`;
      }
      if (capitalizedName === "Pablo") {
        return `La vida de Pablo fue un testimonio de incansable celo y superación:
1. **Conversión radical**: Siendo Saulo de Tarso, un fariseo implacable, fue cegado por una luz celestial en el camino a Damasco, donde Jesucristo le habló directamente. Sanado por Ananías, se bautizó y comenzó de inmediato a predicar el Evangelio.
2. **Viajes Misioneros**: Realizó tres grandes expediciones a través de Asia Menor, Grecia y Macedonia, fundando numerosas congregaciones. Escribió 14 cartas inspiradas que hoy forman parte fundamental de las Escrituras Griegas Cristianas, aclarando temas doctrinales sobre la fe y el amor cristiano.
3. **Prisiones y Testimonio**: Arrestado en Jerusalén, apeló al César en Roma. Sufrió un naufragio de camino a la capital imperial. Estuvo bajo arresto domiciliario predicando a todos los que lo visitaban. Según la tradición histórica, sufrió el martirio bajo el emperador Nerón tras haber "peleado la excelente batalla" de la fe.`;
      }
      if (capitalizedName === "Ester") {
        return `La trayectoria de Ester ilustra cómo la providencia y la sumisión fiel logran grandes victorias:
1. **De huérfana a reina**: Llamada Hadasá, fue adoptada por su sabio primo Mardoqueo. Tras la destitución de la reina Vasti, fue seleccionada entre las jóvenes más hermosas de Persia y coronada reina por Asuero, guardando en secreto su identidad judía bajo consejo de Mardoqueo.
2. **El complot de Hamán**: El malvado Hamán, primer ministro del rey, instigó un decreto real para aniquilar a todos los judíos del imperio. Mardoqueo imploró a Ester que hablara ante el rey, recordándole que quizás para "un tiempo como este" había alcanzado el trono.
3. **El banquete de salvación**: Arriesgando su vida al presentarse ante Asuero sin ser llamada, halló gracia ante él. Con gran astucia, invitó al rey y a Hamán a dos banquetes sucesivos. En el segundo banquete, reveló valientemente el complot de Hamán para destruir a su pueblo y a ella misma. Hamán fue colgado en la misma horca que había preparado para Mardoqueo, y el rey autorizó a los judíos a defenderse, salvando a toda la nación y estableciendo la festividad de Purim.`;
      }
      return `La vida de este insigne personaje bíblico estuvo colmada de significativos acontecimientos y decisivas pruebas de integridad. Cada etapa de su existencia, desde sus primeros llamados hasta sus mayores logros doctrinales o de liderazgo, atestigua la maravillosa dirección y el apoyo constante de Dios a favor de los que le son enteramente devotos.`;
    }

    if (userMsg.includes("relación de") && userMsg.includes("con Jehová")) {
      if (capitalizedName === "Moisés") {
        return `La relación de Moisés con Jehová no tuvo precedentes en la antigüedad; la Biblia dice que Jehová hablaba con él "cara a cara", como habla un hombre con su compañero. Tenía una fe tan viva que "se mantuvo constante como si viera al que es invisible". Su confianza en las promesas divinas era absoluta. Moisés aprendió a depender enteramente de la dirección divina a través de la nube de día y el fuego de noche. Su vida nos enseña hoy la importancia de la mansedumbre, la obediencia estricta y el desinterés personal: Moisés nunca buscó su propia gloria, sino la santificación del nombre de Jehová. Fue un tipo profético de Jesucristo, anunciando que Jehová levantaría un profeta mayor que él, a quien el pueblo debería escuchar con atención y reverencia.`;
      }
      if (capitalizedName === "David") {
        return `La relación de David con Jehová fue excepcionalmente íntima, ganándose el hermoso título de "un hombre agradable al corazón de Jehová". David veía a Jehová no solo como el soberano Todopoderoso, sino de manera muy personal como su Pastor, su Escudo, su Refugio y su Roca de salvación. A través de sus Salmos, abrió su corazón por completo a Dios, derramando su amor, gratitud y arrepentimiento. Su celo por el nombre de Jehová le llevó a defender el honor de Dios ante Goliat y a desear ardientemente edificarle un templo magnífico. La vida de David nos enseña hoy la belleza de la confianza ciega en la bondad divina y la importancia capital del arrepentimiento genuino: David nunca intentó justificar sus faltas, sino que imploró por un corazón limpio, reconociendo que Dios no desprecia un corazón quebrantado.`;
      }
      if (capitalizedName === "Pablo") {
        return `La relación de Pablo con Jehová y su Hijo Jesucristo fue el motor absoluto de su existencia, resumiéndose en su célebre frase: "Para mí, el vivir es Cristo". Pablo experimentó una transformación espiritual tan radical que se consideraba un esclavo voluntario de Jesucristo, sirviéndole con un desinterés y amor inconmensurables. Su fe no era ciega, sino firmemente asentada en el conocimiento de las Escrituras y en la revelación directa. Oraba constantemente, enseñando la importancia de "orar sin cesar" y de refugiarse en la paz de Dios que supera todo pensamiento. Su vida nos enseña la necesidad apremiante de ser abnegados en nuestro servicio, de confiar en el poder divino en momentos de debilidad humana y de perseverar con gozo bajo la persecución, sabiendo que el amor de Dios es inquebrantable.`;
      }
      if (capitalizedName === "Ester") {
        return `La relación de Ester con Jehová se manifestó a través de una confianza implícita, un ayuno sincero y una obediencia discreta a las leyes de su pueblo. Aunque el libro de Ester no menciona explícitamente el nombre divino Jehová, la mano de Dios y la fe de Ester en la salvación divina son evidentes en todo el relato. Ester reconoció que su posición y la supervivencia de su pueblo dependían enteramente del favor de Dios, por lo que decretó un ayuno nacional de tres días antes de arriesgar su vida, una muestra clara de dependencia espiritual. Su vida nos enseña hoy que Dios utiliza a personas humildes y discretas en momentos críticos, y que la verdadera valentía consiste en hacer lo correcto confiando en la guía divina, incluso cuando las circunstancias parecen insuperables.`;
      }
      return `La relación de este personaje con Jehová fue estrecha y edificante. Su vida demuestra la bendición inefable de confiar de todo corazón en la palabra divina y someterse pacientemente a su santa voluntad. Sus oraciones sinceras y su proceder intachable continúan instruyendo a las generaciones actuales sobre cómo cultivar una sólida espiritualidad frente a los embates de este mundo.`;
    }

    // 4. Chat greetings & messages
    if (userMsg.includes("Preséntate brevemente")) {
      const greetings = {
        "Moisés": "La paz sea contigo. Soy Moisés, siervo de Jehová Dios y conductor de su pueblo Israel a través del desierto.",
        "David": "Que la paz de Jehová inunde tu corazón. Soy David, siervo del Altísimo, compositor de salmos y quien fuera rey de su pueblo.",
        "Pablo": "Gracia y paz a ti de parte de Dios nuestro Padre. Soy Pablo, apóstol de Jesucristo comisionado para proclamar las buenas nuevas.",
        "Ester": "La paz sea contigo. Soy la reina Ester, sierva del Altísimo y leal defensora de mi amada nación en tierras persas.",
      };
      return greetings[capitalizedName] || `La paz sea contigo. Yo soy ${capitalizedName}, fiel siervo de Jehová, y es un gozo hablar contigo.`;
    }

    const chats = {
      "Moisés": [
        { keys: ["mar rojo", "faraón", "plagas", "mar"], text: "Al alzar mi vara por fe, Jehová dividió las aguas del Mar Rojo mediante un fuerte viento oriental, abriendo paso para Israel." },
        { keys: ["meribá", "roca", "error", "pecado", "agua"], text: "En Meribá no santifiqué el santo nombre de Jehová al golpear la roca, un doloroso error que me privó de entrar a la Tierra Prometida." },
        { keys: ["ley", "mandamientos", "tablas", "sinaí"], text: "Jehová escribió con su dedo las Diez Palabras sobre tablas de piedra en el Sinaí, entregándonos un tutor santo y amoroso." }
      ],
      "David": [
        { keys: ["goliat", "gigante", "filisteo", "piedra", "honda"], text: "Me presenté ante el gigante Goliat confiando únicamente en el nombre de Jehová de los ejércitos, y Su poder guió mi honda hacia la victoria." },
        { keys: ["arrepentimiento", "bat-seba", "pecado", "perdon", "urías"], text: "Cuando pequé gravemente, derramé mi alma ante Dios diciendo: 'He pecado contra Jehová'. Su perdón consoló mi corazón arrepentido, aunque sufrí las consecuencias." },
        { keys: ["salmo", "música", "pastor", "arpa"], text: "Compuse canciones a Jehová mientras cuidaba ovejas en las colinas de Belén, reconociendo con inmensa paz que Él es mi tierno Pastor." }
      ],
      "Pablo": [
        { keys: ["damasco", "camino", "conversión", "ciego", "saulo"], text: "Camino a Damasco fui rodeado por una luz celestial y escuché la voz del Señor Jesucristo, lo que transformó mi celo perseguidor en fe misionera." },
        { keys: ["carta", "epístola", "escribir", "romanos", "corintios"], text: "Escribí mis cartas inspiradas para edificar la fe, recordar la excelencia del amor y exhortar a mantener la paz en las congregaciones." },
        { keys: ["prisión", "naufragio", "azotes", "sufrimiento"], text: "Aunque he padecido prisiones, naufragios y dolor, hallo gozo en saber que la gracia de Jehová se perfecciona en mis debilidades." }
      ],
      "Ester": [
        { keys: ["hamán", "complot", "odio", "horca"], text: "Con valor sabio denuncié el complot del malvado Hamán ante el rey Asuero, y la trampa que él preparó cayó sobre su propia cabeza." },
        { keys: ["mardoqueo", "primo", "consejo"], text: "Mardoqueo fue mi sabio protector; su recordatorio de que había llegado al trono 'para un tiempo como este' encendió mi coraje." },
        { keys: ["ayuno", "oración", "banquete", "rey"], text: "Antes de presentarme ante el rey sin ser llamada, pedí a mi pueblo ayunar tres días, confiando mi vida en las tiernas manos de Jehová." }
      ]
    };

    const myChats = chats[capitalizedName] || [];
    for (const entry of myChats) {
      if (entry.keys.some((k) => userMsg.toLowerCase().includes(k))) {
        return entry.text;
      }
    }

    if (userMsg.toLowerCase().includes("hola") || userMsg.toLowerCase().includes("saludo")) {
      return `Que la bendición de Jehová repose sobre ti en este día. Es un gozo conversar contigo acerca de las Escrituras.`;
    }

    return `Jehová es nuestro refugio en todo momento. Confía con todo tu corazón en sus maravillosas promesas y Él confortará tu alma.`;
  }

  let lastError = null;
  for (const model of FREE_MODELS) {
    try {
      console.log(`Intentando llamar a OpenRouter usando el modelo: ${model}`);
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "HTTP-Referer": "https://biblical-chat.app",
          "X-Title": "Voces de las Escrituras",
        },
        body: JSON.stringify({
          model: model,
          messages: [{ role: "system", content: systemPrompt }, ...messages],
          max_tokens: 600,
          temperature: 0.85,
        }),
      });
      
      if (!response.ok) {
        const errText = await response.text().catch(() => "");
        throw new Error(`HTTP ${response.status}: ${errText || response.statusText}`);
      }
      
      const data = await response.json();
      if (!data?.choices?.[0]?.message?.content) {
        throw new Error("Respuesta de la API no contiene opciones de texto válidas.");
      }
      
      console.log(`Llamada exitosa con el modelo: ${model}`);
      return data.choices[0].message.content;
    } catch (err) {
      console.warn(`Error al usar el modelo ${model}: ${err.message || err}. Reintentando con el siguiente...`);
      lastError = err;
    }
  }

  console.warn("Todos los modelos gratuitos de OpenRouter han fallado. Intentando fallback a los modelos gratuitos de Groq...");
  const groqKeyToUse = (apiKey && apiKey.startsWith("gsk_")) ? apiKey : GROQ_API_KEY_DEFAULT;

  for (const model of GROQ_FREE_MODELS) {
    try {
      console.log(`Intentando llamar a Groq usando el modelo: ${model}`);
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${groqKeyToUse}`,
        },
        body: JSON.stringify({
          model: model,
          messages: [{ role: "system", content: systemPrompt }, ...messages],
          max_tokens: 600,
          temperature: 0.85,
        }),
      });
      
      if (!response.ok) {
        const errText = await response.text().catch(() => "");
        throw new Error(`HTTP ${response.status}: ${errText || response.statusText}`);
      }
      
      const data = await response.json();
      if (!data?.choices?.[0]?.message?.content) {
        throw new Error("Respuesta de la API de Groq no contiene opciones de texto válidas.");
      }
      
      console.log(`Llamada exitosa con el modelo de Groq: ${model}`);
      return data.choices[0].message.content;
    } catch (err) {
      console.warn(`Error al usar el modelo de Groq ${model}: ${err.message || err}. Reintentando con el siguiente...`);
      lastError = err;
    }
  }

  throw new Error(`Todos los modelos gratuitos de OpenRouter y Groq han fallado. Último error: ${lastError ? lastError.message : "Desconocido"}`);
}

const SECTION_PROMPTS = {
  profile: (name) => `Describe detalladamente la personalidad de ${name} según las Santas Escrituras y las biografías de JW.org (como la sección "Imitemos su fe"): su carácter cálido, emociones reales, virtudes sobresalientes, debilidades e imperfecciones humanas, y cómo reaccionaba con fe ante las pruebas. Mínimo 200 palabras en prosa.`,
  historical: (name) => `Describe con precisión y rigor histórico el contexto geopolítico, social y cultural de ${name} basándote en la información de JW.org: época histórica exacta, potencias dominantes, costumbres cotidianas, geografía y lugares clave donde vivió. Mínimo 200 palabras en prosa.`,
  biography: (name) => `Narra cronológicamente y de forma sumamente emotiva los sucesos más trascendentales de la vida de ${name} según la Traducción del Nuevo Mundo de las Santas Escrituras (TNM) y las publicaciones de JW.org. Incluye sus logros de fe, sus dudas, sus tropiezos humanos y las lecciones derivadas. Mínimo 300 palabras en prosa.`,
  theology: (name) => `Detalla de forma profunda y espiritual la tierna relación de ${name} con Jehová Dios según las publicaciones de los Testigos de Jehová: su confianza inquebrantable, su vida de oración ferviente, y las valiosas lecciones de fe, aguante y lealtad que su ejemplo práctico nos enseña a los siervos de Dios hoy. Mínimo 200 palabras en prosa.`,
  verses: (name) => `Lista los 6 versículos bíblicos más representativos e importantes relacionados con ${name} extraídos fielmente de la Traducción del Nuevo Mundo (TNM). Devuelve exclusivamente un array JSON de strings, sin explicaciones ni markdown. Formato: ["Libro Capítulo:Versículo", ...]`,
};

// Base system prompt for OpenRouter generations
const SYSTEM_PROMPT_BASE = "Eres un investigador y redactor bíblico experto en el tono doctrinal, histórico y biográfico de JW.org y las publicaciones de los Testigos de Jehová. Toda tu información proviene estrictamente de la Biblia (Traducción del Nuevo Mundo, TNM), La Atalaya, ¡Despertad! y libros oficiales de jw.org. Tu estilo debe ser digno, instructivo, respetuoso, empático y profundamente apegado a la verdad bíblica.";

export async function fetchSection(name, section, apiKey) {
  const sysPrompt = `${SYSTEM_PROMPT_BASE} ${section === "verses" ? "Devuelve SOLO un array JSON válido, sin markdown." : "Responde en prosa detallada, sin listas con guiones."}`;
  const messages = [{ role: "user", content: SECTION_PROMPTS[section](name) }];
  const raw = await callOpenRouter(messages, sysPrompt, apiKey);
  if (section === "verses") {
    try {
      const cleaned = raw.replace(/```json|```/g, "").trim();
      return JSON.parse(cleaned);
    } catch {
      try {
        const jsonMatch = raw.match(/\[\s*"[^"]*"[\s\S]*?\]/);
        if (jsonMatch) return JSON.parse(jsonMatch[0]);
      } catch {}
      return [raw]; 
    }
  }
  return raw;
}

// Personajes bíblicos femeninos conocidos (para detección de género como fallback)
export const FEMALE_CHARACTERS = new Set([
  "ester","esther","rut","ruth","maría","maria","raquel","rebeca","rebecca",
  "sara","sarah","débora","debora","lea","ana","miriam","míriam","lidia","priscila",
  "jael","abigail","abigaíl","betsabé","bet-séba","betseba","betsabee","bat-seba","batseba","tamar","hulda",
  "maría magdalena","maria magdalena","rizpa","rizpá","noadías","dina","noemí","noemi",
  "gomer","rahab","sunamita","sunammita","sulamita","hana","susana","claudia","febe",
  "eunice","loida","marta","salomé","salome","elizabet","elisabet","isabel","jocabed","asenet",
  "zípora","ziporah","séfora","sefora","dalila","jezabel","atalía","atalia"
]);

export function detectGender(name) {
  return FEMALE_CHARACTERS.has(name.trim().toLowerCase()) ? "female" : "male";
}

export async function buildFullCharacter(name, apiKey, onProgress) {
  const sections = ["profile", "historical", "biography", "theology", "verses"];
  const char = { name, createdAt: new Date().toISOString(), lastUpdated: new Date().toISOString() };

  const completed = [];
  onProgress("all", 0, sections.length + 1, []);

  const sectionPromises = sections.map((section) =>
    fetchSection(name, section, apiKey).then((data) => {
      completed.push(section);
      onProgress(section, completed.length, sections.length + 1, [...completed]);
      return { section, data };
    })
  );

  const results = await Promise.all(sectionPromises);
  for (const { section, data } of results) {
    char[section] = data;
  }

  try {
    const metaRaw = await callOpenRouter(
      [{ role: "user", content: `Devuelve SOLO JSON con {"era":"Época en 5 palabras máx","description":"descripción en 15 palabras máx","emoji":"un emoji que lo represente","genero":"masculino o femenino"}. Sin markdown.` }],
      `Devuelve ONLY valid JSON, no markdown.`,
      apiKey
    );
    const cleanedMeta = metaRaw.replace(/```json|```/g, "").trim();
    const meta = JSON.parse(cleanedMeta);
    char.era = meta.era;
    char.description = meta.description;
    char.emoji = meta.emoji || "📜";
    char.gender = (meta.genero || "").toLowerCase().includes("femen") ? "female" : detectGender(name);
  } catch {
    try {
      const metaRaw = await callOpenRouter(
        [{ role: "user", content: `Devuelve SOLO JSON con {"era":"Época en 5 palabras máx","description":"descripción en 15 palabras máx","emoji":"un emoji que lo represente","genero":"masculino o femenino"}. Sin markdown.` }],
        `Devuelve ONLY valid JSON, no markdown.`,
        apiKey
      );
      const jsonMatch = metaRaw.match(/\{[\s\S]*?\}/);
      if (jsonMatch) {
        const meta = JSON.parse(jsonMatch[0]);
        char.era = meta.era;
        char.description = meta.description;
        char.emoji = meta.emoji || "📜";
        char.gender = (meta.genero || "").toLowerCase().includes("femen") ? "female" : detectGender(name);
      } else {
        throw new Error();
      }
    } catch {
      char.era = "Antiguo Testamento";
      char.description = `Personaje de las Escrituras`;
      char.emoji = "📜";
      char.gender = detectGender(name);
    }
  }

  char.systemPrompt = buildSystemPrompt(char);
  return char;
}
