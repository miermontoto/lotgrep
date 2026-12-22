export const es = {
  "kind.gordo": "el gordo",
  "kind.segundo": "segundo premio",
  "kind.tercero": "tercer premio",
  "kind.cuarto": "cuarto premio",
  "kind.quinto": "quinto premio",
  "kind.pedrea": "pedrea",
  "kind.aproximacion": "aproximación",
  "kind.centena": "centena",
  "kind.terminacion": "terminación",
  "kind.reintegro": "reintegro",
  "from.gordo": "del gordo",
  "from.segundo": "del segundo",
  "from.tercero": "del tercero",
  "from.cuarto": "de un cuarto",
  "from.quinto": "de un quinto",
  "from.pedrea": "de la pedrea",
  "prize.derived": "{kind} {from}",

  "status.empty": "el sorteo todavía no tiene resultados",
  "status.partial": "sorteo en curso: {top}/{topTotal} premios mayores, {pedrea}/{pedreaTotal} de pedrea",
  "status.complete": "sorteo completo: {top} premios mayores y {pedrea} de pedrea",
  "result.none": "sin premios para esta búsqueda",
  "result.nonePartial": "sin premios por ahora, el sorteo no ha terminado",

  "error.pattern": "patrón no válido: {value}",
  "error.category": "categoría no válida: {value} (opciones: {options})",
  "error.min": "importe mínimo no válido: {value}",
  "error.source": "fuente no válida: {value} (opciones: {options})",
  "error.fetch": "no se han podido obtener los resultados de {source}: {reason}",
  "error.format": "respuesta inesperada",
  "error.arguments": "opciones no válidas, consulta lotgrep --help",

  "cli.help": `uso: lotgrep [patrón] [opciones]

  12345         comprueba un número y desglosa todos sus premios
  123           números premiados que contienen 123
  ^12  45$      empiezan por 12, terminan en 45
  '12??5'       ? equivale a una cifra
  '1*5'         * equivale a cualquier cantidad de cifras

opciones:
  -c, --categoria <lista>   {categories}
  -m, --min <euros>         importe mínimo por décimo
  -d, --derivados           incluye aproximaciones, centenas, terminaciones y reintegros
  -f, --fuente <nombre>     {sources}
      --json                salida en json
  -h, --help                muestra esta ayuda

importes brutos por décimo de 20 €. códigos de salida: 0 con premios, 1 sin premios, 2 error.`,

  "web.title": "lotgrep",
  "web.tagline": "Busca entre los números premiados de la Lotería de Navidad 2026",
  "web.pattern": "Número o patrón",
  "web.patternHint": "12345 exacto · 123 contiene · ^12 empieza · 45$ termina · 12??5 comodín",
  "web.categories": "Categorías",
  "web.min": "Mínimo por décimo (€)",
  "web.derived": "Incluir aproximaciones, centenas, terminaciones y reintegros",
  "web.loading": "Cargando resultados…",
  "web.loadError": "No se han podido cargar los resultados. Se volverá a intentar en unos segundos.",
  "web.updated": "actualizado a las {time}",
  "web.results": "{count} números premiados",
  "web.resultsOne": "1 número premiado",
  "web.more": "Mostrar más",
  "web.perTicket": "por décimo",
  "web.disclaimer":
    "Resultados sin valor oficial, facilitados por Europa Press a través de RTVE. Importes brutos por décimo de 20 €. Comprueba siempre tu décimo en",
  "web.official": "Loterías y Apuestas del Estado",
  "web.code": "Código fuente",
} as const;

export type MessageKey = keyof typeof es;
