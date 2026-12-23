import { THEMES } from "../data/themes.ts";
import type { Word } from "./types.ts";

export interface WordCategory {
  id: string;
  title: string;
  blurb: string;
  group: "Everyday" | "World" | "Language";
}

export const WORD_CATEGORIES: WordCategory[] = [
  { id: "animals", title: "Animals", blurb: "Pets, farm animals, and wildlife", group: "Everyday" },
  { id: "places", title: "Places", blurb: "Cities, buildings, and spots on a map", group: "World" },
  { id: "things", title: "Things", blurb: "Everyday objects you can point to", group: "Everyday" },
  { id: "people", title: "People", blurb: "People, roles, and ways to address someone", group: "Everyday" },
  { id: "family", title: "Family", blurb: "Relatives and household relationships", group: "Everyday" },
  { id: "food", title: "Food", blurb: "Meals, ingredients, and drinks", group: "Everyday" },
  { id: "body", title: "Body", blurb: "Body parts and the physical self", group: "Everyday" },
  { id: "clothing", title: "Clothing", blurb: "Clothes, shoes, and accessories", group: "Everyday" },
  { id: "nature", title: "Nature", blurb: "Weather, landscape, plants, and sky", group: "World" },
  { id: "home", title: "Home", blurb: "Rooms, furniture, and household items", group: "Everyday" },
  { id: "work", title: "Work", blurb: "Jobs, workplaces, and tools", group: "World" },
  { id: "school", title: "School", blurb: "Classes, books, and studying", group: "World" },
  { id: "travel", title: "Travel", blurb: "Trips, vehicles, and getting around", group: "World" },
  { id: "health", title: "Health", blurb: "The doctor, illness, and care", group: "Everyday" },
  { id: "feelings", title: "Feelings", blurb: "Moods, emotions, and reactions", group: "Everyday" },
  { id: "time", title: "Time", blurb: "Days, clocks, seasons, and dates", group: "World" },
  { id: "actions", title: "Actions", blurb: "Verbs: things people do", group: "Language" },
  { id: "describing", title: "Describing words", blurb: "Adjectives for size, color, and quality", group: "Language" },
  { id: "numbers", title: "Numbers", blurb: "Counts, order, and amounts", group: "Language" },
  { id: "small", title: "Small words", blurb: "Articles, pronouns, and linking words", group: "Language" },
];

export const CATEGORY_GROUPS = ["Everyday", "World", "Language"] as const;

const THEME_TO_CATEGORY: Record<string, string[]> = {
  "home-rooms": ["home"],
  "home-kitchen": ["home"],
  "home-chores": ["home"],
  "outdoors-nature": ["nature"],
  "outdoors-mountains": ["nature"],
  "outdoors-beach": ["nature"],
  "outdoors-weather": ["nature"],
  "town-city": ["places"],
  "food-grocery": ["food"],
  "food-restaurant": ["food"],
  "people-clothing": ["clothing"],
  "people-body": ["body"],
  "people-health": ["health"],
  "people-family": ["family"],
  "people-emotions": ["feelings"],
  "people-animals": ["animals"],
  "work-jobs": ["work"],
  "work-tools": ["work"],
  "work-construction": ["work"],
  "work-school": ["school"],
  "travel-car": ["travel"],
  "travel-airport": ["travel"],
};

const LEMMAS: Record<string, string[]> = {
  animals: [
    "perro", "perra", "gato", "gata", "caballo", "yegua", "vaca", "toro", "cerdo", "pollo", "gallina", "gallo",
    "pato", "oveja", "cabra", "conejo", "ratón", "rata", "pájaro", "ave", "pez", "pescado", "serpiente", "león",
    "tigre", "lobo", "oso", "zorro", "mono", "elefante", "tiburón", "ballena", "rana", "tortuga", "insecto",
    "abeja", "mosca", "mosquito", "araña", "hormiga", "mariposa", "gusano", "águila", "paloma", "cuervo",
    "ciervo", "venado", "burro", "mula", "camello", "cocodrilo", "murciélago", "ardilla", "cangrejo", "langosta",
    "mascota", "animal", "ganado", "cachorro", "gatito", "cordero", "pavo", "can", "bestia", "fauna",
  ],
  places: [
    "lugar", "sitio", "ciudad", "pueblo", "país", "calle", "avenida", "plaza", "parque", "playa", "isla",
    "montaña", "monte", "valle", "río", "lago", "mar", "océano", "costa", "bosque", "desierto", "campo",
    "edificio", "casa", "escuela", "colegio", "hospital", "iglesia", "museo", "biblioteca", "mercado",
    "tienda", "hotel", "restaurante", "aeropuerto", "estación", "puerto", "fábrica", "oficina", "granja",
    "frontera", "capital", "barrio", "aldea", "villa", "esquina", "carretera", "camino", "puente", "torre",
    "palacio", "castillo", "teatro", "cine", "estadio", "cárcel", "comisaría", "ayuntamiento", "universidad",
  ],
  people: [
    "hombre", "mujer", "niño", "niña", "chico", "chica", "persona", "gente", "amigo", "amiga", "señor",
    "señora", "señorita", "joven", "adulto", "bebé", "muchacho", "muchacha", "vecino", "invitado", "huésped",
    "ciudadano", "dama", "caballero", "chaval", "nene", "crío", "anciano", "conocido", "desconocido",
    "humano", "alguien", "nadie", "don", "doña", "varón", "muchachos",
  ],
  family: [
    "familia", "madre", "padre", "mamá", "papá", "hijo", "hija", "hermano", "hermana", "abuelo", "abuela",
    "tío", "tía", "primo", "prima", "sobrino", "sobrina", "nieto", "nieta", "esposo", "esposa", "marido",
    "mujer", "cuñado", "cuñada", "suegro", "suegra", "padrino", "madrina", "pareja", "novio", "novia",
  ],
  food: [
    "comida", "alimento", "pan", "carne", "fruta", "verdura", "vegetal", "arroz", "sopa", "ensalada", "queso",
    "leche", "huevo", "mantequilla", "azúcar", "sal", "aceite", "agua", "vino", "cerveza", "café", "té",
    "jugo", "zumo", "desayuno", "almuerzo", "cena", "postre", "pastel", "tarta", "galleta", "chocolate",
    "helado", "pizza", "pasta", "sándwich", "bocadillo", "pollo", "pescado", "jamón", "salchicha", "filete",
    "patata", "papa", "tomate", "cebolla", "ajo", "zanahoria", "lechuga", "maíz", "frijol", "judía", "lenteja",
    "manzana", "naranja", "plátano", "banana", "uva", "fresa", "limón", "pera", "durazno", "nuez", "miel",
    "salsa", "pimienta", "harina", "cereal", "tostada", "dulce", "bebida", "hambre", "sed",
  ],
  body: [
    "cuerpo", "cabeza", "cara", "rostro", "ojo", "oreja", "oído", "nariz", "boca", "labio", "diente", "lengua",
    "pelo", "cabello", "cuello", "garganta", "hombro", "brazo", "codo", "muñeca", "mano", "dedo", "uña",
    "pecho", "espalda", "estómago", "cintura", "cadera", "pierna", "rodilla", "tobillo", "pie", "piel",
    "hueso", "sangre", "corazón", "cerebro", "pulmón", "hígado", "músculo", "barba", "bigote", "frente",
  ],
  clothing: [
    "ropa", "camisa", "camiseta", "pantalón", "pantalones", "jean", "falda", "vestido", "traje", "chaqueta",
    "abrigo", "jersey", "suéter", "blusa", "zapato", "zapatilla", "bota", "calcetín", "sombrero",
    "gorra", "cinturón", "corbata", "bufanda", "guante", "bolsillo", "manga", "botón", "uniforme", "pijama",
    "casco", "gafas", "lentes", "anillo", "collar",
  ],
  nature: [
    "naturaleza", "árbol", "flor", "planta", "hoja", "rama", "raíz", "hierba", "césped", "semilla", "bosque",
    "selva", "río", "lago", "mar", "océano", "playa", "arena", "piedra", "roca", "tierra", "suelo", "barro",
    "montaña", "colina", "valle", "cielo", "sol", "luna", "estrella", "nube", "lluvia", "nieve", "viento",
    "tormenta", "trueno", "rayo", "niebla", "hielo", "fuego", "clima", "campo", "isla",
  ],
  home: [
    "casa", "hogar", "piso", "apartamento", "habitación", "cuarto", "sala", "salón", "cocina", "dormitorio",
    "baño", "comedor", "jardín", "patio", "puerta", "ventana", "pared", "suelo", "techo", "tejado", "escalera",
    "mesa", "silla", "cama", "sofá", "armario", "estante", "lámpara", "espejo", "alfombra", "cortina",
    "almohada", "manta", "sábana", "toalla", "jabón", "llave", "cerradura", "muebles", "cajón",
  ],
  work: [
    "trabajo", "empleo", "oficio", "profesión", "jefe", "empleado", "trabajador", "colega", "oficina",
    "empresa", "compañía", "negocio", "reunión", "sueldo", "salario", "fábrica", "obra", "herramienta",
    "doctor", "médico", "enfermero", "enfermera", "maestro", "profesor", "abogado", "ingeniero", "policía",
    "soldado", "cocinero", "chef", "conductor", "granjero", "campesino", "escritor", "artista", "gerente",
  ],
  school: [
    "escuela", "colegio", "clase", "aula", "lección", "curso", "examen", "tarea", "deberes", "libro",
    "cuaderno", "lápiz", "bolígrafo", "papel", "estudiante", "alumno", "profesor", "maestro", "universidad",
    "biblioteca", "nota", "grado", "recreo",
  ],
  travel: [
    "viaje", "viajar", "turista", "maleta", "equipaje", "pasaporte", "boleto", "billete", "mapa", "hotel",
    "aeropuerto", "avión", "vuelo", "tren", "autobús", "bus", "taxi", "coche", "auto", "carro", "barco",
    "bote", "bicicleta", "estación", "anden", "andén", "aduana", "vacaciones", "excursión",
  ],
  health: [
    "salud", "enfermedad", "dolor", "médico", "doctor", "doctora", "hospital", "clínica", "farmacia",
    "medicina", "medicamento", "pastilla", "píldora", "enfermero", "enfermera", "paciente", "herida",
    "fiebre", "tos", "resfriado", "virus", "cirugía", "ambulancia", "dentista", "sangre",
  ],
  feelings: [
    "amor", "odio", "miedo", "temor", "alegría", "tristeza", "ira", "rabia", "orgullo", "vergüenza",
    "sorpresa", "esperanza", "celos", "ánimo", "humor", "calma", "estrés", "emoción", "sentimiento",
    "feliz", "triste", "enojado", "enfadado", "contento", "nervioso", "preocupado", "cansado",
  ],
  time: [
    "tiempo", "hora", "minuto", "segundo", "día", "noche", "mañana", "tarde", "semana", "mes", "año",
    "siglo", "momento", "instante", "vez", "hoy", "ayer", "anoche", "entonces", "ahora", "luego", "después",
    "antes", "siempre", "nunca", "temprano", "tarde", "lunes", "martes", "miércoles", "jueves", "viernes",
    "sábado", "domingo", "enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
    "septiembre", "octubre", "noviembre", "diciembre", "primavera", "verano", "otoño", "invierno",
    "reloj", "calendario", "fecha", "cumpleaños",
  ],
  things: [
    "cosa", "objeto", "libro", "papel", "caja", "bolsa", "carta", "foto", "imagen", "vaso", "plato",
    "cuchillo", "tenedor", "cuchara", "botella", "taza", "olla", "sartén", "reloj", "llave", "teléfono",
    "móvil", "ordenador", "computadora", "pantalla", "cámara", "radio", "televisión", "lámpara", "espejo",
    "mesa", "silla", "cama", "puerta", "ventana", "pared", "suelo", "techo", "escalera", "coche", "bicicleta",
    "barco", "avión", "tren", "dinero", "moneda", "billete", "tarjeta", "bolígrafo", "lápiz", "cuaderno",
    "luz",
    "periódico", "revista", "mapa", "maleta", "paraguas", "gafas", "anillo", "collar", "regalo", "juguete",
    "pelota", "arma", "herramienta", "máquina", "motor", "rueda", "piedra", "palo", "cuerda", "cadena",
    "botón", "aguja", "hilo", "tela", "jabón", "toalla", "cepillo", "peine", "medicina", "pastilla",
  ],
  describing: [
    "rojo", "azul", "verde", "amarillo", "negro", "blanco", "gris", "marrón", "rosa", "naranja",
    "grande", "pequeño", "bueno", "malo", "nuevo", "viejo", "alto", "bajo", "largo", "corto",
  ],
  numbers: [
    "cero", "uno", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once",
    "doce", "trece", "catorce", "quince", "veinte", "treinta", "cuarenta", "cincuenta", "cien", "ciento",
    "mil", "millón", "primero", "segundo", "tercero", "mitad", "doble", "par", "docena",
  ],
};

const GLOSS: Record<string, RegExp> = {
  places: /\b(city|town|village|country|street|avenue|building|airport|station|neighborhood|downtown)\b/,
  food: /\b(food|meal|bread|meat|fruit|vegetable|cheese|soup|breakfast|lunch|dinner|dessert|drink)\b/,
  body: /\b(body part|the head|the hand|the eye)\b/,
  clothing: /\b(clothing|clothes|shirt|trousers|dress|skirt|footwear)\b/,
  nature: /\b(weather|landscape|plant|tree|flower)\b/,
  home: /\b(furniture|household)\b/,
  work: /\b(job|occupation|profession|workplace)\b/,
  school: /\b(school|classroom|homework|university)\b/,
  travel: /\b(travel|journey|luggage|passport)\b/,
  health: /\b(illness|disease|medicine|hospital)\b/,
  feelings: /\b(emotion|feeling|mood)\b/,
  time: /\b(day of the week|month|season|o'clock)\b/,
  things: /\b(object|tool|device|container|machine|instrument|furniture|vehicle|weapon|toy|document|piece of)\b/,
  family: /\b(mother|father|brother|sister|grandmother|grandfather|family)\b/,
  people: /\b(a person|human being)\b/,
};

const lemmaIndex = new Map<string, Set<string>>();
for (const [category, lemmas] of Object.entries(LEMMAS)) {
  for (const lemma of lemmas) {
    const set = lemmaIndex.get(lemma) ?? new Set<string>();
    set.add(category);
    lemmaIndex.set(lemma, set);
  }
}

const themeIndex = new Map<string, Set<string>>();
for (const theme of THEMES) {
  const mapped = THEME_TO_CATEGORY[theme.id] ?? [];
  for (const item of theme.items) {
    const lemma = (item.lemma ?? item.es).toLowerCase();
    if (!lemma || lemma.includes(" ")) continue;
    const set = themeIndex.get(lemma) ?? new Set<string>();
    for (const category of mapped) set.add(category);
    themeIndex.set(lemma, set);
  }
}

function firstGloss(word: Word): string {
  return (word.senses[0] || word.gloss).toLowerCase();
}

export function categoriesFor(word: Word): string[] {
  const found = new Set<string>();
  const lemma = word.lemma.toLowerCase();
  const gloss = firstGloss(word);
  for (const category of lemmaIndex.get(lemma) ?? []) found.add(category);
  for (const category of themeIndex.get(lemma) ?? []) {
    const listed = lemmaIndex.get(lemma)?.has(category);
    const glossHit = GLOSS[category]?.test(gloss);
    if (listed || glossHit) found.add(category);
  }
  for (const [category, pattern] of Object.entries(GLOSS)) {
    if (word.pos !== "noun" && word.pos !== "adjective") continue;
    if (pattern.test(gloss)) found.add(category);
  }

  if (word.pos === "verb") found.add("actions");
  if (word.pos === "adjective") found.add("describing");
  if (word.pos === "number") found.add("numbers");
  if (["determiner", "pronoun", "preposition", "conjunction", "interjection"].includes(word.pos)) {
    found.add("small");
  }

  if (lemma === "cosa" || lemma === "objeto" || lemma === "artículo") found.add("things");
  if (found.has("family")) found.add("people");

  const blocked: Record<string, string[]> = {
    café: ["places"],
    llave: ["places", "travel"],
    tienda: ["places"],
    vista: ["places", "nature"],
    dirección: ["places"],
    consejo: ["things"],
    cámara: ["things"],
    cuenta: ["food"],
    especial: ["food"],
    carta: ["food"],
    caja: ["food"],
    mesa: ["food"],
    basura: ["food", "home"],
    precio: ["food"],
    bolsa: ["food"],
    papa: ["food"],
    carne: ["food"],
    seguro: ["body", "health"],
    cita: ["body", "health"],
    cuarto: ["home"],
    soportar: ["nature"],
    botella: ["nature"],
    gato: ["travel"],
    puerta: ["work", "travel", "school"],
    ventana: ["work", "travel"],
    piso: ["work"],
    pared: ["work"],
    escalera: ["work"],
    jefe: ["school"],
    oficina: ["school"],
    reunión: ["school"],
    silla: ["school", "food"],
    salón: ["school"],
    luz: ["travel"],
    habitación: ["travel"],
    solo: ["feelings"],
    nervioso: ["feelings"],
    común: ["places"],
    rubia: ["places"],
    callejero: ["places"],
    bajado: ["places"],
    tour: ["places"],
    anónimo: ["things"],
    escritura: ["things"],
    histórico: ["things"],
    verdadero: ["people"],
    nacido: ["people"],
    cuchillo: ["food"],
    plato: ["food"],
    vaso: ["food"],
    pasillo: ["food", "travel"],
    comido: ["food"],
    reserva: ["food"],
    raíz: ["food"],
    recibo: ["food"],
    rob: ["food"],
    cuchara: ["food"],
    tiempo: ["nature"],
    puente: ["nature"],
    grado: ["nature", "school"],
    mapa: ["nature"],
    chaqueta: ["nature"],
    miro: ["nature"],
    toalla: ["nature"],
    toco: ["nature"],
    carolina: ["nature"],
    gorra: ["nature"],
    mochila: ["nature"],
    linterna: ["nature"],
    bastón: ["nature"],
    nivel: ["work"],
    metro: ["work"],
    techo: ["work"],
    arena: ["work"],
    chiflado: ["work"],
    correo: ["school"],
    contraseña: ["school"],
    pantalla: ["school"],
    espejo: ["travel"],
    aceite: ["travel"],
    faro: ["travel"],
  };
  for (const category of blocked[lemma] ?? []) found.delete(category);

  return WORD_CATEGORIES.map((category) => category.id).filter((id) => found.has(id));
}

export function wordInCategory(word: Word, category: string): boolean {
  if (!category || category === "all") return true;
  return cachedCategories(word).includes(category);
}

export function categoryById(id: string): WordCategory | undefined {
  return WORD_CATEGORIES.find((category) => category.id === id);
}

export function wordsInCategory(words: Word[], category: string): Word[] {
  return words.filter((word) => wordInCategory(word, category));
}

const cache = new WeakMap<Word, string[]>();

export function cachedCategories(word: Word): string[] {
  const hit = cache.get(word);
  if (hit) return hit;
  const next = categoriesFor(word);
  cache.set(word, next);
  return next;
}
