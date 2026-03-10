# Super Lector - Pruebas de velocidad lectora

App web escolar (HTML/CSS/JS) para entrenar velocidad y comprension lectora por curso.

## Funcionalidades actuales

- Modo normal (lectura + preguntas + resultado)
- Modo cuenta atras 60s (con barra visual y final manual anticipado)
- Filtros por curso, tematica y dificultad (incluye opcion aleatoria)
- Lecturas base + lecturas importadas desde CSV
- Lecturas personalizadas guardadas en localStorage del dispositivo
- Selector de tipo de letra (incluye fuente Escolar personalizada)
- Registro de sesion con borrado individual y borrado total con confirmacion
- Perfil por alumno con grafico de progreso e informe imprimible/PDF
- Diploma imprimible
- Pagina de rubricas con tabla orientativa y ayuda
- Tema de color flotante, ayuda guiada y boton volver arriba
- Copia y restauracion local (backup JSON)

## Estructura del proyecto

- `index.html`: app principal
- `rubricas.html`: pagina de rubricas
- `styles/main.css`: estilos globales, responsive e impresion
- `js/app.js`: logica principal
- `js/data/biblioteca.js`: lecturas base
- `data/lecturas/all.js`: lecturas importadas
- `tools/importar_lecturas_desde_csv.ps1`: conversion CSV -> JS
- `importar_lecturas.bat`: ejecucion rapida de importacion
- `assets/branding/`: favicon, manifest e iconos
- `assets/fonts/`: fuentes locales (Escolar_G)

## Desarrollo local

Se recomienda usar servidor local:

```powershell
python -m http.server 5500
```

Abrir:

`http://localhost:5500/`

## Flujo de importacion (Forms/Sheets -> CSV -> app)

1. Recibir respuestas en Google Forms
2. Revisar en Google Sheets
3. Descargar CSV
4. Ejecutar importacion

```powershell
pwsh .\tools\importar_lecturas_desde_csv.ps1 -InputCsv ".\tools\plantilla_forms_4preguntas_rellena - Respuestas de formulario 1.csv" -OutputDir ".\data\lecturas"
```

5. Se regenera `data/lecturas/all.js`
6. Subir cambios al repositorio

Tambien puedes usar:

```powershell
.\importar_lecturas.bat
```

## Publicacion recomendada

### GitHub Pages

1. Subir repo a GitHub
2. `Settings > Pages`
3. `Deploy from a branch`
4. Branch `main` y carpeta `/ (root)`
5. Guardar

URL esperada:

`https://TU_USUARIO.github.io/TU_REPO/`

### Google Sites

- Opcion 1: boton/enlace hacia GitHub Pages
- Opcion 2: insertar URL (iframe) si tu Sites lo permite

## Datos locales y backups

- Historial y lecturas personalizadas se guardan en `localStorage`
- Si se borra el navegador/dispositivo, se pierden salvo copia
- Usa `Copia` y `Restaurar` en Registro de sesion para backup JSON

## Versionado de cache

El HTML usa query string en CSS/JS para forzar recarga cuando hay cambios.
Si haces una actualizacion grande, incrementa el valor `?v=` en los scripts/estilos.

## Nota

Esta app es estatica (sin backend). Los resultados son orientativos y no sustituyen el criterio docente.

