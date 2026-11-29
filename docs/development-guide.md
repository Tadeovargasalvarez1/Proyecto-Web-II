# Guía de desarrollo

## Ramas

| Rama | Uso |
|---|---|
| `main` | Código estable / entregas |
| `develop` | Integración |
| `feature/<nombre>` | Nueva funcionalidad (desde `develop`) |
| `fix/<nombre>` | Corrección |
| `docs/<nombre>` | Documentación |

Flujo: `develop` → `feature/x` → Pull Request a `develop` → revisión → merge. `develop` se fusiona en `main` al cerrar cada fase.

## Commits (Conventional Commits)

```
feat: initialize backend architecture
fix: handle missing env vars
chore: configure docker environment
docs: add initial project documentation
refactor: | test: | style:
```

## Añadir un módulo en la API

Crea `api/src/modules/<modulo>/` copiando la forma de `modules/cursos/`:

1. Modelo en `models/` (y su relación en `models/index.js`) + migración `.cjs`
2. `<modulo>.validator.js` (Zod para body, params y query)
3. `<modulo>.repository.js` (consultas)
4. `<modulo>.service.js` (reglas de negocio, lanza `AppError`)
5. `<modulo>.controller.js` (solo req → servicio → res)
6. `<modulo>.routes.js` y montarlo en `src/routes.js`
7. Prueba en `tests/<modulo>.test.js`

## Reglas

- Nada de lógica de negocio en controladores.
- Ningún secreto en el código: todo por variables de entorno (`.env` está en `.gitignore`).
- Toda variable de entorno se lee desde `config/environment.js`.
- `npm test` (API) y `npm run build` (web) deben pasar antes de abrir un PR.
