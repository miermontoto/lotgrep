# lotgrep

herramienta CLI/GUI para filtrar rápidamente entre los números premiados de la lotería de navidad 2026.

hecha en typescript con [bun](https://bun.sh), sin dependencias en ejecución. la CLI y la web comparten el mismo motor de premios (`src/core`).

## uso

### CLI

```bash
lotgrep <número> [opciones]
```

| patrón | significado |
|---|---|
| `12345` | comprueba un número y desglosa todos sus premios |
| `123` | números premiados que contienen 123 |
| `^12`, `45$` | empiezan por 12, terminan en 45 |
| `'12??5'` | `?` equivale a una cifra |
| `'1*5'` | `*` equivale a cualquier cantidad de cifras |

| opción | descripción |
|---|---|
| `-c`, `--categoria <lista>` | gordo, segundo, tercero, cuarto, quinto, pedrea |
| `-m`, `--min <euros>` | importe mínimo por décimo |
| `-d`, `--derivados` | incluye aproximaciones, centenas, terminaciones y reintegros |
| `-f`, `--fuente <nombre>` | `rtve` (por defecto) o `selae` |
| `--json` | salida en json |

los códigos de salida siguen a grep: 0 con premios, 1 sin premios, 2 error.

### GUI

web estática en <https://miermontoto.github.io/lotgrep/>, con los mismos filtros. se despliega en github pages con cada push a `main`.

## desarrollo

```bash
bun install
bun test
bun run check
bun run build   # dist/lotgrep (ejecutable) y dist/web
```

## datos

- **rtve**: ficheros de Europa Press que usa el comprobador de RTVE. se leen directamente desde su servidor; este repositorio no guarda ni redistribuye resultados.
- **selae**: servicios web de Loterías y Apuestas del Estado, solo desde la CLI. experimental: su protección contra bots suele rechazar clientes automáticos (HTTP 403) y no se ha podido probar con respuestas reales.

los importes son brutos y por décimo de 20 €. los resultados no tienen valor oficial: comprueba siempre tu décimo en [Loterías y Apuestas del Estado](https://www.loteriasyapuestas.es).
