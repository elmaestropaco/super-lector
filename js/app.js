function formatearDuracion(totalSegundos) {
    const segundos = Math.max(0, Math.round(totalSegundos));
    const min = Math.floor(segundos / 60);
    const sec = segundos % 60;
    return `${min}:${String(sec).padStart(2, '0')}`;
}

function escaparHtml(texto) {
    return String(texto)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

function toNumber(valor, fallback = 0) {
    const n = Number(valor);
    return Number.isFinite(n) ? n : fallback;
}

function normalizeCiclo(value) {
    const t = String(value || '').trim().toLowerCase();
    if (['pri_1', 'pri_1_2'].includes(t)) return 'pri_1_2';
    if (['pri_2', 'pri_3_4'].includes(t)) return 'pri_3_4';
    if (['pri_3', 'pri_5_6'].includes(t)) return 'pri_5_6';
    if (['eso_1', 'eso_1_2'].includes(t)) return 'eso_1_2';
    return t;
}

function normalizeTematica(value) {
    const t = String(value || '').trim().toLowerCase();
    if (t === 'aleatorio') return 'aleatorio';
    if (['ciencia', 'ciencias'].includes(t)) return 'ciencias';
    if (['ficcion', 'fantasia'].includes(t)) return 'fantasia';
    if (['humor', 'noticias', 'misterio', 'otros', 'fantasia'].includes(t)) return t;
    return 'otros';
}

function normalizeDificultad(value) {
    const t = String(value || '').trim().toLowerCase();
    if (!t) return '';
    if (t === 'aleatorio') return 'aleatorio';
    if (['facil', 'fácil'].includes(t)) return 'facil';
    if (['medio', 'media'].includes(t)) return 'medio';
    if (['dificil', 'difícil'].includes(t)) return 'dificil';
    return '';
}

function normalizeFuente(value) {
    const t = String(value || '').trim();
    if (t === 'fuente-normal' || t === 'fuente-imprenta' || t === 'fuente-ligada') return t;
    return '';
}

function nombreCiclo(ciclo) {
    const c = normalizeCiclo(ciclo);
    if (c === 'pri_1_2') return '1º - 2º Primaria';
    if (c === 'pri_3_4') return '3º - 4º Primaria';
    if (c === 'pri_5_6') return '5º - 6º Primaria';
    if (c === 'eso_1_2') return '1º - 2º ESO';
    return 'Curso no indicado';
}

function obtenerRangosPpmPorCiclo(ciclo) {
    const c = normalizeCiclo(ciclo);
    if (c === 'pri_1_2') {
        return { excelente: 95, bien: 75, progreso: 55 };
    }
    if (c === 'pri_3_4') {
        return { excelente: 125, bien: 100, progreso: 80 };
    }
    if (c === 'pri_5_6') {
        return { excelente: 155, bien: 130, progreso: 105 };
    }
    if (c === 'eso_1_2') {
        return { excelente: 185, bien: 155, progreso: 125 };
    }
    return { excelente: 150, bien: 120, progreso: 95 };
}

function puntuarPpm(ciclo, ppm) {
    const rangos = obtenerRangosPpmPorCiclo(ciclo);
    if (ppm >= rangos.excelente) return { puntos: 3, tramo: 'excelente', rangos };
    if (ppm >= rangos.bien) return { puntos: 2, tramo: 'bien', rangos };
    if (ppm >= rangos.progreso) return { puntos: 1, tramo: 'progreso', rangos };
    return { puntos: 0, tramo: 'refuerzo', rangos };
}

function puntuarComprension(nota) {
    if (nota === null || nota === undefined) return { puntos: 1, tramo: 'sin_preguntas' };
    if (nota >= 90) return { puntos: 3, tramo: 'excelente' };
    if (nota >= 70) return { puntos: 2, tramo: 'bien' };
    if (nota >= 50) return { puntos: 1, tramo: 'progreso' };
    return { puntos: 0, tramo: 'refuerzo' };
}

function evaluarRendimiento({ ciclo, ppm, nota }) {
    const vel = puntuarPpm(ciclo, ppm);
    const comp = puntuarComprension(nota);
    const total = vel.puntos + comp.puntos;

    if (total >= 6) {
        return {
            nivel: '¡Excelente trabajo!',
            insignia: '🏆 Nivel Excelente',
            badgeClass: 'badge-excelente',
            mensajeResultado: '🌟 Tu nivel de lectura es excelente.',
            mensajeDiploma: `🎉 ¡Excelente trabajo! Enhorabuena por tu gran lectura: ${ppm} PPM${nota === null || nota === undefined ? '' : ` y ${nota}% de aciertos`}.`,
            lanzarConfeti: true
        };
    }
    if (total >= 4) {
        return {
            nivel: '¡Muy buen trabajo!',
            insignia: '🌟 Nivel Muy Bien',
            badgeClass: 'badge-muybien',
            mensajeResultado: '👏 Enhorabuena, tu nivel de lectura es el indicado.',
            mensajeDiploma: `🎉 ¡Muy buen trabajo! Sigue asi: ${ppm} PPM${nota === null || nota === undefined ? '' : ` y ${nota}% de aciertos`}.`,
            lanzarConfeti: false
        };
    }
    if (total >= 2) {
        return {
            nivel: '¡Buen trabajo!',
            insignia: '👍 Nivel Bien',
            badgeClass: 'badge-bien',
            mensajeResultado: '👍 Vas bien, sigue practicando para mejorar aún más.',
            mensajeDiploma: `🎉 ¡Buen trabajo! Vas por buen camino: ${ppm} PPM${nota === null || nota === undefined ? '' : ` y ${nota}% de aciertos`}.`,
            lanzarConfeti: false
        };
    }
    return {
        nivel: 'En progreso',
        insignia: '🌱 En progreso',
        badgeClass: 'badge-progreso',
        mensajeResultado: '📘 Deberías seguir practicando la lectura para mejorar.',
        mensajeDiploma: `🎉 Lectura completada. Sigue practicando para mejorar tu marca de ${ppm} PPM${nota === null || nota === undefined ? '' : ` y ${nota}% de aciertos`}.`,
        lanzarConfeti: false
    };
}

function mapTextoEntrada(t, idxBase) {
    const origen = idxBase >= 100000 ? 'Importada CSV' : 'Base';
    return {
        id: t.id || `base_${idxBase}`,
        ciclo: normalizeCiclo(t.ciclo || t.curso),
        genero: normalizeTematica(t.genero || t.tematica),
        dificultad: normalizeDificultad(t.dificultad),
        titulo: t.titulo || 'Lectura',
        contenido: t.contenido || '',
        preguntas: Array.isArray(t.preguntas) ? t.preguntas : [],
        origen
    };
}

function getBibliotecaTotal() {
    const base = Array.isArray(window.biblioteca) ? window.biblioteca : [];
    let importadas = [];
    if (Array.isArray(window.bibliotecaImportada)) {
        importadas = window.bibliotecaImportada;
    } else if (window.bibliotecaImportada && typeof window.bibliotecaImportada === 'object') {
        importadas = [window.bibliotecaImportada];
    }
    const mapeadasBase = base.map((t, i) => mapTextoEntrada(t, i + 1));
    const mapeadasImportadas = importadas.map((t, i) => mapTextoEntrada(t, 100000 + i + 1));
    return [...mapeadasBase, ...mapeadasImportadas];
}

function actualizarContadorLecturas() {
    const totalBiblioteca = getBibliotecaTotal().length;
    const totalPersonalizadas = leerLecturasPersonalizadas().length;
    const totalGlobal = totalBiblioteca + totalPersonalizadas;

    const totalEl = document.getElementById('lecturas-total');
    if (totalEl) totalEl.innerText = String(totalGlobal);

    const detalleEl = document.getElementById('lecturas-detalle');
    if (detalleEl) {
        detalleEl.innerText = ` (base/importadas: ${totalBiblioteca} | personalizadas: ${totalPersonalizadas})`;
    }
}

function descargarCsv(nombreBase, header, rows) {
    const csv = [header, ...rows]
        .map((cols) => cols.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(','))
        .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${nombreBase}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

const STORAGE_KEY = 'historialLectura';
const CUSTOM_STORAGE_KEY = 'lecturasPersonalizadas';
const THEME_KEY = 'superLectorTheme';
const BACKUP_VERSION = 1;
const SOUND_60_KEY = 'superLectorSound60';
const ONBOARDING_DONE_KEY = 'superLectorOnboardingDone';
const COOKIE_OK_KEY = 'superLectorCookiesOk';

function construirRowId(fila, indexFallback = 0) {
    if (fila && fila.id) return String(fila.id);
    const time = String(fila?.time || '');
    const name = String(fila?.name || '');
    const title = String(fila?.title || '');
    const ppm = String(toNumber(fila?.ppm));
    const note = fila?.note === null || fila?.note === undefined ? 'na' : String(toNumber(fila.note));
    const words = String(toNumber(fila?.words));
    const seconds = String(toNumber(fila?.seconds));
    return `${time}|${name}|${title}|${ppm}|${note}|${words}|${seconds}|${indexFallback}`;
}

function leerHistorialSeguro() {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

function guardarHistorial(historial) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(historial));
}

function mostrarEstadoDatos(tipo, mensaje, mostrarReintento = false) {
    const box = document.getElementById('estado-datos');
    if (!box) return;
    const clase = tipo === 'error' ? 'status-error' : 'status-ok';
    const boton = mostrarReintento ? ' <button class="btn-mini" id="btn-reintentar-datos">🔄 Reintentar</button>' : '';
    box.className = `status-box ${clase}`;
    box.innerHTML = `${mensaje}${boton}`;
    box.style.display = 'block';
}

function ocultarEstadoDatos() {
    const box = document.getElementById('estado-datos');
    if (!box) return;
    box.style.display = 'none';
    box.innerHTML = '';
}

function actualizarEstadoCargaDatos() {
    actualizarContadorLecturas();
    if (window.__importadasError) {
        mostrarEstadoDatos(
            'error',
            '⚠️ No se pudieron cargar las lecturas importadas (`data/lecturas/all.js`). Puedes reintentar o recargar la página.',
            true
        );
        return;
    }
    ocultarEstadoDatos();
}

function reintentarCargaImportadas() {
    const previo = document.getElementById('script-lecturas-importadas');
    if (previo) previo.remove();
    const script = document.createElement('script');
    script.id = 'script-lecturas-importadas';
    script.src = `data/lecturas/all.js?v=${Date.now()}`;
    script.onload = () => {
        window.__importadasError = false;
        window.__importadasCargadas = true;
        actualizarEstadoCargaDatos();
        actualizarContadorLecturas();
        alert('✅ Lecturas importadas cargadas correctamente.');
    };
    script.onerror = () => {
        window.__importadasError = true;
        actualizarEstadoCargaDatos();
    };
    document.body.appendChild(script);
}

function exportarBackupLocal() {
    const payload = {
        app: 'super-lector',
        version: BACKUP_VERSION,
        createdAt: new Date().toISOString(),
        historial: leerHistorialSeguro(),
        lecturasPersonalizadas: leerLecturasPersonalizadas()
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup_super_lector_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}

function dispararImportBackup() {
    const input = document.getElementById('file-backup');
    if (!input) return;
    input.value = '';
    input.click();
}

async function importarBackupDesdeArchivo(evento) {
    const archivo = evento.target.files && evento.target.files[0];
    if (!archivo) return;
    try {
        const txt = await archivo.text();
        const data = JSON.parse(txt);
        if (!data || data.app !== 'super-lector') {
            alert('Archivo de copia no válido para esta app.');
            return;
        }
        const historial = Array.isArray(data.historial) ? data.historial : [];
        const personalizadas = Array.isArray(data.lecturasPersonalizadas) ? data.lecturasPersonalizadas : [];
        guardarHistorial(historial);
        guardarLecturasPersonalizadas(personalizadas);
        poblarSelectorLecturasPersonalizadas();
        refrescarPanelHistorial();
        alert(`✅ Copia restaurada. Historial: ${historial.length} | Lecturas personalizadas: ${personalizadas.length}`);
    } catch {
        alert('No se pudo importar la copia. Revisa que el archivo JSON sea correcto.');
    }
}

function generarInformePerfilPDF() {
    const nombre = document.getElementById('perfil-alumno').value;
    if (!nombre) {
        alert('Selecciona un alumno para generar su informe.');
        return;
    }

    const sesiones = leerHistorialSeguro()
        .filter((h) => String(h.name || '') === nombre)
        .reverse();

    if (sesiones.length === 0) {
        alert('No hay datos para este alumno.');
        return;
    }

    const mediaPpm = Math.round(sesiones.reduce((acc, s) => acc + toNumber(s.ppm), 0) / sesiones.length);
    const notasValidas = sesiones.filter((s) => s.note !== null && s.note !== undefined);
    const mediaNota = notasValidas.length > 0
        ? Math.round(notasValidas.reduce((acc, s) => acc + toNumber(s.note), 0) / notasValidas.length)
        : null;
    const mejorPpm = Math.max(...sesiones.map((s) => toNumber(s.ppm)));
    const ultima = sesiones[sesiones.length - 1];
    const grafico = document.getElementById('grafico-progreso');
    const graficoData = grafico ? grafico.toDataURL('image/png') : '';
    const filas = sesiones
        .slice(-12)
        .map((s) => `<tr>
            <td>${escaparHtml(String(s.time || '-'))}</td>
            <td>${escaparHtml(String(s.title || '-'))}</td>
            <td>${toNumber(s.ppm)}</td>
            <td>${s.note === null || s.note === undefined ? 'N/A' : `${toNumber(s.note)}%`}</td>
        </tr>`)
        .join('');

    const popup = window.open('', '_blank');
    if (!popup) {
        alert('El navegador bloqueó la ventana del informe. Permite popups para esta página.');
        return;
    }

    const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>Informe de Progreso - ${escaparHtml(nombre)}</title>
<style>
body{font-family:Arial,sans-serif;margin:20px;color:#1f2937}
h1{margin:0 0 6px 0} .sub{margin:0 0 12px 0;color:#374151}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:12px 0}
.card{border:1px solid #d1d5db;border-radius:10px;padding:10px;background:#f9fafb}
.label{font-size:12px;color:#6b7280;text-transform:uppercase}
.val{font-size:22px;font-weight:700}
table{width:100%;border-collapse:collapse;margin-top:12px}
th,td{border:1px solid #d1d5db;padding:8px;text-align:left;font-size:13px}
th{background:#eef2f7}
img{max-width:100%;border:1px solid #d1d5db;border-radius:8px;margin-top:8px}
</style></head><body>
<h1>📄 Informe de Progreso Lector</h1>
<p class="sub">Alumno/a: <b>${escaparHtml(nombre)}</b> | Fecha: ${new Date().toLocaleDateString('es-ES')}</p>
<div class="grid">
<div class="card"><div class="label">Sesiones</div><div class="val">${sesiones.length}</div></div>
<div class="card"><div class="label">Media PPM</div><div class="val">${mediaPpm}</div></div>
<div class="card"><div class="label">Media Comprensión</div><div class="val">${mediaNota === null ? 'N/A' : `${mediaNota}%`}</div></div>
<div class="card"><div class="label">Mejor PPM</div><div class="val">${mejorPpm}</div></div>
</div>
<p><b>Última sesión:</b> ${escaparHtml(String(ultima.time || '-'))}</p>
${graficoData ? `<h3>📈 Evolución</h3><img alt="Grafico de progreso" src="${graficoData}">` : ''}
<h3>🧾 Últimas sesiones</h3>
<table><thead><tr><th>Fecha</th><th>Lectura</th><th>PPM</th><th>Comprensión</th></tr></thead><tbody>${filas}</tbody></table>
<script>setTimeout(()=>window.print(),250);</script>
</body></html>`;

    popup.document.open();
    popup.document.write(html);
    popup.document.close();
}

function activarModoEmbebido() {
    if (window.self === window.top) return;
    document.body.classList.add('embebido');
    const enviarAltura = () => {
        const h = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
        window.parent.postMessage({ type: 'super-lector-height', height: h }, '*');
    };
    window.addEventListener('load', enviarAltura);
    window.addEventListener('resize', enviarAltura);
    setTimeout(enviarAltura, 250);
}

function configurarBotonSubir() {
    const btn = document.getElementById('btn-scroll-top');
    if (!btn) return;

    const actualizar = () => {
        const y = window.scrollY || document.documentElement.scrollTop || 0;
        btn.classList.toggle('visible', y > 220);
    };

    window.addEventListener('scroll', actualizar, { passive: true });
    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    actualizar();
}

function agregarRegistro({ nombre, titulo, ppm, nota, segundos, palabras, ciclo, mode = 'clasico' }) {
    const historial = leerHistorialSeguro();
    const fecha = new Date().toLocaleDateString('es-ES');
    const id = `reg_${Date.now()}_${Math.floor(Math.random() * 100000)}`;

    historial.unshift({
        id,
        time: fecha,
        name: nombre,
        title: titulo,
        ppm: toNumber(ppm),
        note: nota === null ? null : toNumber(nota),
        cycle: normalizeCiclo(ciclo),
        mode: String(mode || 'clasico'),
        seconds: Math.max(0, Math.round(toNumber(segundos))),
        words: Math.max(0, Math.round(toNumber(palabras)))
    });

    if (historial.length > 50) historial.pop();
    guardarHistorial(historial);
    return historial;
}

function leerLecturasPersonalizadas() {
    try {
        const data = JSON.parse(localStorage.getItem(CUSTOM_STORAGE_KEY)) || [];
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

function guardarLecturasPersonalizadas(lecturas) {
    localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(lecturas));
}

function contarPalabras(texto) {
    const clean = String(texto || '').trim();
    if (!clean) return 0;
    return clean.split(/\s+/).length;
}

function construirTextoConIndices(texto) {
    const src = String(texto || '');
    const re = /\S+/g;
    let html = '';
    let last = 0;
    let idx = 0;
    let m;

    while ((m = re.exec(src)) !== null) {
        const start = m.index;
        const end = re.lastIndex;
        html += escaparHtml(src.slice(last, start));
        html += `<span class="word-token" data-word-index="${idx}">${escaparHtml(src.slice(start, end))}</span>`;
        idx++;
        last = end;
    }
    html += escaparHtml(src.slice(last));

    return { html, totalPalabras: idx };
}

function parsearPreguntasPersonalizadas(raw) {
    const src = String(raw || '').trim();
    if (!src) return [];

    const lineas = src.split('\n').map((l) => l.trim()).filter(Boolean);
    const preguntas = [];

    for (const linea of lineas) {
        const partes = linea.split('|').map((p) => p.trim());
        if (partes.length < 4) continue;
        const p = partes[0];
        const opciones = partes.slice(1, -1).filter(Boolean);
        const idx = parseInt(partes[partes.length - 1], 10) - 1;
        if (!p || opciones.length < 2 || idx < 0 || idx >= opciones.length) continue;
        preguntas.push({ p, opciones, correcta: idx });
    }

    return preguntas;
}

function poblarSelectorLecturasPersonalizadas() {
    const select = document.getElementById('sel-custom-text');
    const lecturas = leerLecturasPersonalizadas();
    select.innerHTML = '';
    const d = document.createElement('option');
    d.value = '';
    d.textContent = 'Sin lectura personalizada';
    select.appendChild(d);

    lecturas.forEach((lectura) => {
        const opt = document.createElement('option');
        opt.value = lectura.id;
        const nombre = lectura.titulo || 'Texto sin título';
        opt.textContent = `${nombre} (${contarPalabras(lectura.contenido)} palabras)`;
        select.appendChild(opt);
    });
    actualizarContadorLecturas();
}

function obtenerLecturaPersonalizadaSeleccionada() {
    const id = document.getElementById('sel-custom-text').value;
    if (!id) return null;
    return leerLecturasPersonalizadas().find((l) => l.id === id) || null;
}

function filtrarHistorialPorAlumno(historial, filtro) {
    const normalized = String(filtro || '').trim().toLowerCase();
    if (!normalized) return historial;
    return historial.filter((fila) => String(fila.name || '').toLowerCase().includes(normalized));
}

function obtenerAlumnosUnicos(historial) {
    return Array.from(
        new Set(historial.map((h) => String(h.name || '').trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b, 'es'));
}

function prepararDiploma({ nombre, fecha, titulo, ppm, nota, ciclo }) {
    const evaluacion = evaluarRendimiento({ ciclo, ppm, nota });

    document.getElementById('print-nombre').innerText = nombre;
    document.getElementById('print-fecha').innerText = fecha;
    document.getElementById('print-titulo').innerText = titulo;
    document.getElementById('print-ppm').innerText = ppm;
    document.getElementById('print-nota').innerText = nota === null || nota === undefined ? 'N/A' : `${nota}%`;

    const insigniaEl = document.getElementById('print-insignia');
    insigniaEl.className = `print-badge ${evaluacion.badgeClass}`;
    insigniaEl.innerText = evaluacion.insignia;

    document.getElementById('print-mensaje').innerText = evaluacion.mensajeDiploma;
}

function imprimirDiploma(data) {
    prepararDiploma(data);
    window.print();
}

function crearMotorConfeti(canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    function animarConfeti() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let active = false;
        particles.forEach((p) => {
            if (p.life > 0) {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.2;
                p.life--;
                active = true;
                ctx.fillStyle = p.color;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }
        });
        if (active) requestAnimationFrame(animarConfeti);
    }

    function lanzarConfeti() {
        particles = [];
        for (let i = 0; i < 150; i++) {
            particles.push({
                x: canvas.width / 2,
                y: canvas.height / 2,
                vx: (Math.random() - 0.5) * 15,
                vy: (Math.random() - 0.5) * 15,
                color: `hsl(${Math.random() * 360}, 100%, 50%)`,
                size: Math.random() * 8 + 2,
                life: 100
            });
        }
        animarConfeti();
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    return { lanzarConfeti };
}

function dibujarGraficoProgreso(canvas, sesiones) {
    const ctx = canvas.getContext('2d');
    const widthCss = canvas.clientWidth || 860;
    const heightCss = 240;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = Math.round(widthCss * dpr);
    canvas.height = Math.round(heightCss * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, widthCss, heightCss);

    const m = { t: 20, r: 34, b: 34, l: 34 };
    const w = widthCss - m.l - m.r;
    const h = heightCss - m.t - m.b;

    ctx.strokeStyle = '#d0d7de';
    ctx.lineWidth = 1;
    ctx.strokeRect(m.l, m.t, w, h);

    if (sesiones.length === 0) {
        ctx.fillStyle = '#607d8b';
        ctx.font = '14px Lexend';
        ctx.fillText('Sin datos para mostrar.', m.l + 12, m.t + 24);
        return;
    }

    const ppmVals = sesiones.map((s) => Number(s.ppm) || 0);
    const notaVals = sesiones.map((s) => Number(s.note) || 0);
    const ppmMax = Math.max(120, ...ppmVals) * 1.1;
    const count = sesiones.length;

    const xFor = (i) => m.l + (count === 1 ? w / 2 : (i / (count - 1)) * w);
    const yForPpm = (v) => m.t + h - (v / ppmMax) * h;
    const yForNota = (v) => m.t + h - (v / 100) * h;

    ctx.strokeStyle = '#90a4ae';
    ctx.beginPath();
    for (let y = 0; y <= 4; y++) {
        const yy = m.t + (y / 4) * h;
        ctx.moveTo(m.l, yy);
        ctx.lineTo(m.l + w, yy);
    }
    ctx.stroke();

    ctx.strokeStyle = '#0288d1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ppmVals.forEach((v, i) => {
        const x = xFor(i);
        const y = yForPpm(v);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = 2;
    ctx.beginPath();
    notaVals.forEach((v, i) => {
        const x = xFor(i);
        const y = yForNota(v);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();

    ctx.font = '12px Lexend';
    // Leyenda
    ctx.strokeStyle = '#0288d1';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(m.l, m.t - 10);
    ctx.lineTo(m.l + 18, m.t - 10);
    ctx.stroke();
    ctx.fillStyle = '#37474f';
    ctx.fillText('PPM', m.l + 24, m.t - 6);

    ctx.strokeStyle = '#2e7d32';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(m.l + 84, m.t - 10);
    ctx.lineTo(m.l + 102, m.t - 10);
    ctx.stroke();
    ctx.fillStyle = '#37474f';
    ctx.fillText('Comprensión (%)', m.l + 108, m.t - 6);

    ctx.fillText('0', m.l - 14, m.t + h + 4);
    ctx.fillText(`${Math.round(ppmMax)}`, m.l - 30, m.t + 10);

    sesiones.forEach((_, i) => {
        if (count > 10 && i % 2 !== 0) return;
        const x = xFor(i);
        ctx.fillText(`${i + 1}`, x - 3, m.t + h + 18);
    });
}

const state = {
    tamanoLetraActual: 1.5,
    reglaActiva: false,
    textoActual: null,
    tiempoInicio: null,
    tiempoFin: null,
    nombreAlumno: '',
    historialVista: [],
    modoEvaluacion: 'clasico',
    timer60Id: null,
    segundosRestantes60: 60,
    ultimaPalabraIdx60: -1,
    totalPalabrasTextoActual: 0,
    sonido60Activo: true,
    onboardingStep: 0,
    resultadosHelpStep: 0
};

const confeti = crearMotorConfeti(document.getElementById('confetti-canvas'));

window.addEventListener('DOMContentLoaded', () => {
    const temaGuardado = localStorage.getItem(THEME_KEY);
    if (temaGuardado) cambiarTema(temaGuardado);
    cargarPreferenciasSonido60();
    activarModoEmbebido();
    configurarEventosUI();
    configurarBotonSubir();
    cambiarModoEvaluacion(state.modoEvaluacion);
    refrescarPanelHistorial();
    actualizarEstadoCargaDatos();
    actualizarContadorLecturas();
    iniciarAvisoCookies();
    abrirOnboardingSiPrimeraVez();
});

document.getElementById('contenedor-texto').addEventListener('mousemove', function (e) {
    if (!state.reglaActiva) return;
    const rect = this.getBoundingClientRect();
    document.getElementById('regla-lectura').style.top = `${e.clientY - rect.top - 20}px`;
});

function configurarEventosUI() {
    document.querySelectorAll('.js-theme').forEach((btn) => {
        btn.addEventListener('click', () => cambiarTema(btn.dataset.theme));
    });
    document.querySelectorAll('.mode-tab').forEach((btn) => {
        btn.addEventListener('click', () => cambiarModoEvaluacion(btn.dataset.mode || 'clasico'));
    });
    document.getElementById('chk-sonido-60').addEventListener('change', (e) => cambiarSonido60(e.target.checked));

    document.getElementById('btn-cargar-lectura').addEventListener('click', buscarLecturaAleatoria);
    document.getElementById('btn-actualizar-historial').addEventListener('click', refrescarPanelHistorial);
    document.getElementById('btn-exportar-csv').addEventListener('click', exportarHistorialCSV);
    document.getElementById('btn-exportar-backup').addEventListener('click', exportarBackupLocal);
    document.getElementById('btn-importar-backup').addEventListener('click', dispararImportBackup);
    document.getElementById('file-backup').addEventListener('change', importarBackupDesdeArchivo);
    document.getElementById('btn-borrar-todo-historial').addEventListener('click', borrarTodoHistorial);
    document.getElementById('filtro-historial').addEventListener('input', cargarHistorial);
    document.getElementById('custom-content').addEventListener('input', actualizarConteoPalabrasCustom);
    document.getElementById('btn-save-custom').addEventListener('click', guardarLecturaPersonalizadaDesdeFormulario);
    document.getElementById('btn-delete-custom').addEventListener('click', borrarLecturaPersonalizadaSeleccionada);
    document.getElementById('chk-usar-personalizado').addEventListener('change', sincronizarOpcionesCustom);
    document.getElementById('custom-panel').addEventListener('toggle', sincronizarOpcionesCustom);

    document.getElementById('btn-font-dec').addEventListener('click', () => cambiarTamanoLetra(-0.2));
    document.getElementById('btn-font-inc').addEventListener('click', () => cambiarTamanoLetra(0.2));
    document.getElementById('btn-regla').addEventListener('click', alternarRegla);
    document.getElementById('btn-empezar').addEventListener('click', empezarCronometro);
    document.getElementById('btn-terminar').addEventListener('click', terminarCronometro);
    document.getElementById('btn-confirmar-palabra').addEventListener('click', confirmarUltimaPalabraModo60);
    document.getElementById('btn-word-minus').addEventListener('click', () => ajustarPalabraModo60(-1));
    document.getElementById('btn-word-plus').addEventListener('click', () => ajustarPalabraModo60(1));
    document.getElementById('texto-lectura').addEventListener('click', seleccionarPalabraModo60);

    document.getElementById('btn-corregir').addEventListener('click', calcularResultados);
    document.getElementById('btn-volver').addEventListener('click', irInicio);
    document.getElementById('btn-imprimir').addEventListener('click', imprimirFichaActual);
    document.getElementById('btn-revisar').addEventListener('click', volverARevision);
    document.getElementById('btn-inicio-resultados').addEventListener('click', irInicio);
    document.getElementById('btn-inicio-resultados-top').addEventListener('click', irInicio);
    document.getElementById('btn-nuevo-texto').addEventListener('click', () => location.reload());

    document.getElementById('perfil-alumno').addEventListener('change', mostrarPerfilSeleccionado);
    document.getElementById('btn-informe-perfil').addEventListener('click', generarInformePerfilPDF);
    document.getElementById('cuerpo-historial').addEventListener('click', manejarAccionesHistorial);
    const estadoDatos = document.getElementById('estado-datos');
    if (estadoDatos) {
        estadoDatos.addEventListener('click', (e) => {
            const btn = e.target.closest('#btn-reintentar-datos');
            if (btn) reintentarCargaImportadas();
        });
    }
    const btnOnboardingNext = document.getElementById('btn-onboarding-next');
    const btnOnboardingClose = document.getElementById('btn-onboarding-close');
    const btnOpenOnboarding = document.getElementById('btn-open-onboarding');
    if (btnOnboardingNext) {
        btnOnboardingNext.addEventListener('click', () => {
            const total = 3;
            if (state.onboardingStep >= total - 1) {
                cerrarOnboarding();
                return;
            }
            state.onboardingStep += 1;
            renderPasoOnboarding();
        });
    }
    if (btnOnboardingClose) btnOnboardingClose.addEventListener('click', cerrarOnboarding);
    if (btnOpenOnboarding) btnOpenOnboarding.addEventListener('click', abrirOnboarding);

    const btnOpenHelpResultados = document.getElementById('btn-open-help-resultados');
    const btnHelpResultadosNext = document.getElementById('btn-help-resultados-next');
    const btnHelpResultadosClose = document.getElementById('btn-help-resultados-close');
    if (btnOpenHelpResultados) btnOpenHelpResultados.addEventListener('click', abrirAyudaResultados);
    if (btnHelpResultadosClose) btnHelpResultadosClose.addEventListener('click', cerrarAyudaResultados);
    if (btnHelpResultadosNext) {
        btnHelpResultadosNext.addEventListener('click', () => {
            const total = 3;
            if (state.resultadosHelpStep >= total - 1) {
                cerrarAyudaResultados();
                return;
            }
            state.resultadosHelpStep += 1;
            renderPasoAyudaResultados();
        });
    }
    window.addEventListener('resize', mostrarPerfilSeleccionado);

    poblarSelectorLecturasPersonalizadas();
    actualizarConteoPalabrasCustom();
    sincronizarOpcionesCustom();
}

function cambiarTema(tema) {
    document.documentElement.setAttribute('data-theme', tema);
    localStorage.setItem(THEME_KEY, tema);
}

function cambiarModoEvaluacion(modo) {
    state.modoEvaluacion = modo === 'crono60' ? 'crono60' : 'clasico';
    document.querySelectorAll('.mode-tab').forEach((btn) => {
        const activa = btn.dataset.mode === state.modoEvaluacion;
        btn.classList.toggle('active', activa);
        btn.setAttribute('aria-selected', activa ? 'true' : 'false');
    });
    const subtools = document.getElementById('mode-subtools');
    if (subtools) subtools.style.display = state.modoEvaluacion === 'crono60' ? 'flex' : 'none';
    actualizarBadgesModo();
}

function textoModoActual() {
    return state.modoEvaluacion === 'crono60' ? 'Modo cuenta atrás' : 'Modo normal';
}

function actualizarBadgesModo() {
    const txt = textoModoActual();
    const b1 = document.getElementById('badge-modo-lectura');
    const b2 = document.getElementById('badge-modo-resultados');
    if (b1) b1.innerText = txt;
    if (b2) b2.innerText = txt;
}

function cargarPreferenciasSonido60() {
    const guardado = localStorage.getItem(SOUND_60_KEY);
    state.sonido60Activo = guardado !== '0';
    const chk = document.getElementById('chk-sonido-60');
    if (chk) chk.checked = state.sonido60Activo;
}

function cambiarSonido60(activo) {
    state.sonido60Activo = !!activo;
    localStorage.setItem(SOUND_60_KEY, state.sonido60Activo ? '1' : '0');
}

function reproducirBeep60() {
    if (!state.sonido60Activo) return;
    try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        const ctx = new Ctx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 880;
        gain.gain.value = 0.06;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        setTimeout(() => {
            osc.stop();
            ctx.close();
        }, 180);
    } catch {
        // Sin audio en este navegador/contexto.
    }
}

function actualizarSeleccionModo60() {
    const selected = document.getElementById('modo60-selected');
    if (!selected) return;
    if (state.ultimaPalabraIdx60 < 0) {
        selected.innerText = 'Última palabra seleccionada: -';
    } else {
        selected.innerText = `Última palabra seleccionada: ${state.ultimaPalabraIdx60 + 1}`;
    }
}

function marcarTokenModo60PorIndice(indice) {
    const total = state.totalPalabrasTextoActual;
    if (!Number.isFinite(indice) || indice < 0 || indice >= total) return false;
    const token = document.querySelector(`#texto-lectura .word-token[data-word-index="${indice}"]`);
    if (!token) return false;
    document.querySelectorAll('#texto-lectura .word-token.word-selected').forEach((n) => n.classList.remove('word-selected'));
    token.classList.add('word-selected');
    state.ultimaPalabraIdx60 = indice;
    actualizarSeleccionModo60();
    return true;
}

function ajustarPalabraModo60(delta) {
    if (state.modoEvaluacion !== 'crono60' || state.segundosRestantes60 > 0) return;
    const base = state.ultimaPalabraIdx60;
    const target = Math.max(0, Math.min(state.totalPalabrasTextoActual - 1, base + delta));
    marcarTokenModo60PorIndice(target);
}

function abrirOnboardingSiPrimeraVez() {
    if (localStorage.getItem(ONBOARDING_DONE_KEY) === '1') return;
    abrirOnboarding();
}

function abrirOnboarding() {
    const modal = document.getElementById('onboarding-modal');
    if (!modal) return;
    state.onboardingStep = 0;
    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden', 'false');
    renderPasoOnboarding();
}

function cerrarOnboarding() {
    const modal = document.getElementById('onboarding-modal');
    if (!modal) return;
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
    localStorage.setItem(ONBOARDING_DONE_KEY, '1');
}

function renderPasoOnboarding() {
    const pasos = [
        '1️⃣ <b>Modo normal</b>: lees el texto y al terminar calculamos velocidad y comprensión.',
        '2️⃣ <b>Modo cuenta atrás (60s)</b>: se activa un temporizador y al final puedes marcar la última palabra leída.',
        '3️⃣ <b>Copia y restauración</b>: en Registro de sesión tienes <b>💾 Copia</b> y <b>📥 Restaurar</b> para no perder datos.'
    ];
    const step = document.getElementById('onboarding-step');
    const btnNext = document.getElementById('btn-onboarding-next');
    if (!step || !btnNext) return;
    step.innerHTML = pasos[state.onboardingStep] || pasos[0];
    btnNext.innerText = state.onboardingStep >= pasos.length - 1 ? 'Entendido' : 'Siguiente';
}

function iniciarAvisoCookies() {
    const box = document.getElementById('cookie-toast');
    const btn = document.getElementById('btn-cookie-ok');
    if (!box || !btn) return;

    if (localStorage.getItem(COOKIE_OK_KEY) === '1') {
        box.classList.remove('show');
        box.hidden = true;
        return;
    }

    box.hidden = false;
    box.classList.add('show');
    btn.addEventListener('click', () => {
        localStorage.setItem(COOKIE_OK_KEY, '1');
        box.classList.remove('show');
        box.hidden = true;
    });
}

function abrirAyudaResultados() {
    const modal = document.getElementById('help-resultados-modal');
    if (!modal) return;
    state.resultadosHelpStep = 0;
    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden', 'false');
    renderPasoAyudaResultados();
}

function cerrarAyudaResultados() {
    const modal = document.getElementById('help-resultados-modal');
    if (!modal) return;
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
}

function renderPasoAyudaResultados() {
    const pasos = [
        '1️⃣ <b>Velocidad (PPM)</b>: indica cuántas palabras por minuto has leído.',
        '2️⃣ <b>Comprensión</b>: porcentaje de aciertos en las preguntas (si la lectura tiene preguntas).',
        '3️⃣ Usa <b>Imprimir diploma</b> para guardar evidencia y <b>Inicio</b> para empezar otra lectura.'
    ];
    const step = document.getElementById('help-resultados-step');
    const btnNext = document.getElementById('btn-help-resultados-next');
    if (!step || !btnNext) return;
    step.innerHTML = pasos[state.resultadosHelpStep] || pasos[0];
    btnNext.innerText = state.resultadosHelpStep >= pasos.length - 1 ? 'Entendido' : 'Siguiente';
}

function cambiarTamanoLetra(delta) {
    state.tamanoLetraActual = Math.max(1, Math.min(3.5, state.tamanoLetraActual + delta));
    document.getElementById('texto-lectura').style.fontSize = `${state.tamanoLetraActual}rem`;
}

function alternarRegla() {
    state.reglaActiva = !state.reglaActiva;
    document.getElementById('regla-lectura').style.display = state.reglaActiva ? 'block' : 'none';
    document.getElementById('btn-regla').style.background = state.reglaActiva ? '#ffb300' : '#90a4ae';
}

function resetearEstadoLecturaUI() {
    if (state.timer60Id) {
        clearInterval(state.timer60Id);
        state.timer60Id = null;
    }
    state.segundosRestantes60 = 60;
    state.ultimaPalabraIdx60 = -1;
    state.tiempoInicio = null;
    state.tiempoFin = null;
    document.getElementById('contenedor-texto').classList.remove('leyendo');
    document.getElementById('texto-lectura').classList.remove('modo60-seleccionable');
    document.querySelectorAll('#texto-lectura .word-token.word-selected').forEach((n) => n.classList.remove('word-selected'));
    document.getElementById('modo60-panel').style.display = 'none';
    document.getElementById('modo60-help').style.display = 'none';
    document.getElementById('modo60-selected').style.display = 'none';
    document.getElementById('modo60-adjust').style.display = 'none';
    document.getElementById('btn-confirmar-palabra').style.display = 'none';
    document.getElementById('modo60-status').innerText = '⏱️ Tiempo restante: 60s';
    document.getElementById('modo60-selected').innerText = 'Última palabra seleccionada: -';
    const progressFill = document.getElementById('modo60-progress-fill');
    if (progressFill) progressFill.style.width = '100%';
    document.getElementById('btn-empezar').style.display = 'inline-block';
    document.getElementById('btn-terminar').style.display = 'none';
}

function renderizarTextoLectura(texto) {
    const out = construirTextoConIndices(texto);
    state.totalPalabrasTextoActual = out.totalPalabras;
    const nodo = document.getElementById('texto-lectura');
    nodo.innerHTML = out.html;
}

function configurarControlesModoLectura() {
    const es60 = state.modoEvaluacion === 'crono60';
    const btnTerminar = document.getElementById('btn-terminar');
    btnTerminar.innerText = es60 ? '🔴 Terminar antes' : '🔴 Terminar';
    document.getElementById('modo60-panel').style.display = es60 ? 'block' : 'none';
    btnTerminar.style.display = 'none';
    actualizarBadgesModo();
}

function seleccionarPalabraModo60(evento) {
    if (state.modoEvaluacion !== 'crono60') return;
    if (state.segundosRestantes60 > 0) return;
    const token = evento.target.closest('.word-token');
    if (!token) return;
    const idx = parseInt(token.dataset.wordIndex || '-1', 10);
    marcarTokenModo60PorIndice(idx);
}

function iniciarTemporizador60s() {
    if (state.timer60Id) clearInterval(state.timer60Id);
    state.segundosRestantes60 = 60;
    state.ultimaPalabraIdx60 = -1;
    document.getElementById('modo60-status').innerText = `⏱️ Tiempo restante: ${state.segundosRestantes60}s`;
    document.getElementById('modo60-help').style.display = 'none';
    document.getElementById('modo60-selected').style.display = 'none';
    document.getElementById('modo60-adjust').style.display = 'none';
    document.getElementById('btn-confirmar-palabra').style.display = 'none';
    document.getElementById('texto-lectura').classList.remove('modo60-seleccionable');
    const progressFill = document.getElementById('modo60-progress-fill');
    if (progressFill) progressFill.style.width = '100%';

    state.timer60Id = setInterval(() => {
        state.segundosRestantes60 -= 1;
        document.getElementById('modo60-status').innerText = `⏱️ Tiempo restante: ${Math.max(0, state.segundosRestantes60)}s`;
        if (progressFill) progressFill.style.width = `${Math.max(0, (state.segundosRestantes60 / 60) * 100)}%`;
        if (state.segundosRestantes60 <= 0) {
            clearInterval(state.timer60Id);
            state.timer60Id = null;
            state.tiempoFin = new Date(state.tiempoInicio.getTime() + 60000);
            document.getElementById('modo60-status').innerText = '✅ Tiempo finalizado (60s)';
            document.getElementById('modo60-help').style.display = 'block';
            document.getElementById('modo60-selected').style.display = 'block';
            document.getElementById('modo60-adjust').style.display = 'flex';
            document.getElementById('btn-confirmar-palabra').style.display = 'inline-block';
            document.getElementById('texto-lectura').classList.add('modo60-seleccionable');
            document.getElementById('btn-terminar').style.display = 'none';
            reproducirBeep60();
            actualizarSeleccionModo60();
        }
    }, 1000);
}

function mostrarResultadosFinal({ ppm, nota, segundos, palabras, esAproximado }) {
    const cicloActual = normalizeCiclo(state.textoActual?.ciclo || document.getElementById('sel-ciclo').value);
    actualizarBadgesModo();
    document.getElementById('res-ppm').innerText = ppm;
    document.getElementById('res-nota').innerText = nota === null ? 'N/A' : `${nota}%`;
    document.getElementById('res-tiempo').innerText = formatearDuracion(segundos);
    document.getElementById('res-palabras').innerText = palabras;
    document.getElementById('nombre-resultado').innerText = `Alumno/a: ${state.nombreAlumno}`;
    const evaluacion = evaluarRendimiento({ ciclo: cicloActual, ppm, nota });
    document.getElementById('mensaje-feedback').innerText = evaluacion.mensajeResultado;

    if (evaluacion.lanzarConfeti && !esAproximado) confeti.lanzarConfeti();

    agregarRegistro({
        nombre: state.nombreAlumno,
        titulo: state.textoActual.titulo || 'Lectura',
        ppm,
        nota,
        segundos,
        palabras,
        ciclo: cicloActual,
        mode: esAproximado ? 'crono60' : 'clasico'
    });

    refrescarPanelHistorial();
    cambiarFase('fase-resultados');
}

function confirmarUltimaPalabraModo60() {
    if (state.modoEvaluacion !== 'crono60') return;
    if (state.segundosRestantes60 > 0) {
        alert('Espera a que termine el temporizador.');
        return;
    }
    if (state.ultimaPalabraIdx60 < 0) {
        alert('Selecciona la última palabra que has leído.');
        return;
    }
    const palabrasLeidas = state.ultimaPalabraIdx60 + 1;
    const ppmAprox = palabrasLeidas;
    mostrarResultadosFinal({
        ppm: ppmAprox,
        nota: null,
        segundos: 60,
        palabras: palabrasLeidas,
        esAproximado: true
    });
}

function actualizarConteoPalabrasCustom() {
    const texto = document.getElementById('custom-content').value;
    document.getElementById('custom-wordcount').innerText = `Palabras: ${contarPalabras(texto)}`;
}

function sincronizarOpcionesCustom() {
    const panelOpen = document.getElementById('custom-panel').open;
    const usar = document.getElementById('chk-usar-personalizado').checked;
    const mix = document.getElementById('chk-mezclar-personalizado');
    const activarOpciones = panelOpen && usar;
    mix.disabled = !activarOpciones;
    if (!activarOpciones) mix.checked = false;
}

function guardarLecturaPersonalizadaDesdeFormulario() {
    const titulo = document.getElementById('custom-title').value.trim();
    const ciclo = document.getElementById('custom-ciclo').value;
    const genero = document.getElementById('custom-genero').value;
    const dificultad = document.getElementById('custom-dificultad').value;
    const fuente = document.getElementById('custom-fuente').value;
    const contenido = document.getElementById('custom-content').value.trim();
    const preguntasRaw = document.getElementById('custom-questions').value;

    if (!contenido) {
        alert('La lectura es obligatoria para guardar.');
        return;
    }

    const preguntas = parsearPreguntasPersonalizadas(preguntasRaw);
    const lecturas = leerLecturasPersonalizadas();
    const id = `custom_${Date.now()}`;
    lecturas.unshift({
        id,
        titulo: titulo || '',
        ciclo: ciclo ? normalizeCiclo(ciclo) : '',
        genero: genero ? normalizeTematica(genero) : '',
        dificultad: dificultad ? normalizeDificultad(dificultad) : '',
        fuente: normalizeFuente(fuente),
        contenido,
        preguntas,
        createdAt: new Date().toISOString()
    });
    guardarLecturasPersonalizadas(lecturas);
    poblarSelectorLecturasPersonalizadas();
    document.getElementById('sel-custom-text').value = id;
    alert('✅ Lectura guardada en este dispositivo.');
}

function borrarLecturaPersonalizadaSeleccionada() {
    const id = document.getElementById('sel-custom-text').value;
    if (!id) return;
    const lecturas = leerLecturasPersonalizadas().filter((l) => l.id !== id);
    guardarLecturasPersonalizadas(lecturas);
    poblarSelectorLecturasPersonalizadas();
}

function buscarLecturaAleatoria() {
    state.nombreAlumno = document.getElementById('nombre-alumno').value.trim();
    if (state.nombreAlumno === '') {
        alert('⚠️ Por favor, escribe tu nombre antes de empezar.');
        return;
    }

    const cicloRaw = document.getElementById('sel-ciclo').value;
    const generoRaw = document.getElementById('sel-genero').value;
    const dificultadRaw = document.getElementById('sel-dificultad').value;
    const ciclo = normalizeCiclo(cicloRaw);
    const genero = normalizeTematica(generoRaw);
    const dificultad = normalizeDificultad(dificultadRaw);
    const esDificultadAleatoria = dificultad === 'aleatorio';
    const panelOpen = document.getElementById('custom-panel').open;
    const usarCustom = panelOpen && document.getElementById('chk-usar-personalizado').checked;
    const mezclar = panelOpen && document.getElementById('chk-mezclar-personalizado').checked;
    const custom = obtenerLecturaPersonalizadaSeleccionada();

    if (usarCustom && !custom) {
        alert('Selecciona antes una lectura personalizada.');
        return;
    }

    if (usarCustom && !mezclar) {
        state.textoActual = {
            ...custom,
            titulo: custom.titulo || 'Texto personalizado',
            preguntas: Array.isArray(custom.preguntas) ? custom.preguntas : [],
            origen: 'Personalizada'
        };
    } else {
        if (!cicloRaw || !generoRaw || !dificultadRaw || !ciclo || !genero || !dificultad) {
            alert('⚠️ Selecciona Curso, Temática y Dificultad.');
            return;
        }
        const esTematicaAleatoria = genero === 'aleatorio';
        const total = getBibliotecaTotal();
        const candidatas = total.filter((texto) =>
            normalizeCiclo(texto.ciclo) === ciclo &&
            (esTematicaAleatoria || normalizeTematica(texto.genero) === genero) &&
            (esDificultadAleatoria || normalizeDificultad(texto.dificultad) === dificultad)
        );
        let pool = [...candidatas];

        if (usarCustom && mezclar) {
            if (!custom.ciclo || !custom.genero || (!esDificultadAleatoria && !custom.dificultad)) {
                alert('Para mezclar, tu texto personalizado debe tener curso, temática y dificultad.');
                return;
            }
            if (
                normalizeCiclo(custom.ciclo) !== ciclo ||
                (!esTematicaAleatoria && normalizeTematica(custom.genero) !== genero) ||
                (!esDificultadAleatoria && normalizeDificultad(custom.dificultad) !== dificultad)
            ) {
                alert(
                    esTematicaAleatoria && esDificultadAleatoria
                        ? 'El texto personalizado no coincide con el curso seleccionado.'
                        : esTematicaAleatoria
                            ? 'El texto personalizado no coincide con curso y dificultad seleccionados.'
                            : esDificultadAleatoria
                                ? 'El texto personalizado no coincide con curso y temática seleccionados.'
                        : 'El texto personalizado no coincide con curso, temática y dificultad seleccionados.'
                );
                return;
            }
            pool.push({
                ...custom,
                titulo: custom.titulo || 'Texto personalizado',
                ciclo: normalizeCiclo(custom.ciclo),
                genero: normalizeTematica(custom.genero),
                dificultad: normalizeDificultad(custom.dificultad),
                preguntas: Array.isArray(custom.preguntas) ? custom.preguntas : [],
                origen: 'Personalizada'
            });
        }

        if (pool.length === 0) {
            if (window.__importadasError) {
                alert('No hay textos para esa selección. Además, falló la carga de lecturas importadas; revisa el aviso y pulsa Reintentar.');
            } else {
                alert('No hay textos para esa selección.');
            }
            return;
        }
        if (state.modoEvaluacion === 'crono60') {
            const largas = pool.filter((t) => contarPalabras(t.contenido) >= 180);
            if (largas.length > 0) pool = largas;
        }
        state.textoActual = pool[Math.floor(Math.random() * pool.length)];
    }

    const textoLectura = document.getElementById('texto-lectura');
    renderizarTextoLectura(state.textoActual.contenido);
    const fuenteGeneral = normalizeFuente(document.getElementById('sel-fuente').value) || 'fuente-normal';
    const fuenteCustom = normalizeFuente(state.textoActual.fuente);
    textoLectura.className = fuenteCustom || fuenteGeneral;
    document.getElementById('titulo-texto').innerText = state.textoActual.titulo || 'Lectura';
    resetearEstadoLecturaUI();
    configurarControlesModoLectura();

    cambiarFase('fase-lectura');
}

function empezarCronometro() {
    state.tiempoInicio = new Date();
    document.getElementById('texto-lectura').parentElement.classList.add('leyendo');
    document.getElementById('btn-empezar').style.display = 'none';
    if (state.modoEvaluacion === 'crono60') {
        iniciarTemporizador60s();
        document.getElementById('btn-terminar').style.display = 'inline-block';
    } else {
        document.getElementById('btn-terminar').style.display = 'inline-block';
    }
}

function terminarCronometro() {
    if (state.modoEvaluacion === 'crono60') {
        if (!state.tiempoInicio) return;
        if (state.segundosRestantes60 <= 0) return;
        if (state.timer60Id) {
            clearInterval(state.timer60Id);
            state.timer60Id = null;
        }
        state.tiempoFin = new Date();
        const segundos = Math.max(1, (state.tiempoFin - state.tiempoInicio) / 1000);
        const palabras = state.totalPalabrasTextoActual || state.textoActual.contenido.trim().split(/\s+/).length;
        const ppm = Math.round((palabras / segundos) * 60);
        mostrarResultadosFinal({
            ppm,
            nota: null,
            segundos,
            palabras,
            esAproximado: false
        });
        return;
    }
    state.tiempoFin = new Date();
    generarPreguntas();
    cambiarFase('fase-preguntas');
}

function generarPreguntas() {
    const cuestionario = document.getElementById('cuestionario');
    cuestionario.innerHTML = '';
    const preguntas = Array.isArray(state.textoActual.preguntas) ? state.textoActual.preguntas : [];

    if (preguntas.length === 0) {
        cuestionario.innerHTML = '<div class="pregunta-box"><p><strong>Esta lectura no tiene preguntas de comprensión.</strong></p><p>Pulsa <b>Continuar</b> para ver tus resultados de velocidad.</p></div>';
        document.getElementById('btn-corregir').innerText = '✅ Continuar';
        document.getElementById('btn-corregir').style.display = 'inline-block';
        document.getElementById('btn-volver').style.display = 'none';
        return;
    }

    preguntas.forEach((item, i) => {
        let html = `<div class="pregunta-box" id="pb-${i}"><p><strong>${i + 1}. ${item.p}</strong></p>`;
        item.opciones.forEach((opcion, j) => {
            html += `<label style="display:block; margin:5px 0;"><input type="radio" name="p${i}" value="${j}"> ${opcion}</label>`;
        });
        html += `<div class="feedback-ok" id="fok-${i}">✅ Correcto</div><div class="feedback-error" id="ferr-${i}">❌ Incorrecto. Era: ${item.opciones[item.correcta]}</div></div>`;
        cuestionario.innerHTML += html;
    });

    document.getElementById('btn-corregir').innerText = '✅ Corregir';
    document.getElementById('btn-corregir').style.display = 'inline-block';
    document.getElementById('btn-volver').style.display = 'none';
}

function calcularResultados() {
    const segundos = (state.tiempoFin - state.tiempoInicio) / 1000;
    const palabras = state.totalPalabrasTextoActual || state.textoActual.contenido.trim().split(/\s+/).length;
    const ppm = segundos > 0 ? Math.round((palabras / segundos) * 60) : 0;
    const preguntas = Array.isArray(state.textoActual.preguntas) ? state.textoActual.preguntas : [];

    let aciertos = 0;
    let contestadas = 0;
    const seleccionadas = [];
    let nota = null;

    if (preguntas.length > 0) {
        preguntas.forEach((item, i) => {
            const opciones = document.getElementsByName(`p${i}`);
            let seleccion = -1;
            for (const opcion of opciones) {
                if (opcion.checked) seleccion = parseInt(opcion.value, 10);
            }
            if (seleccion !== -1) contestadas++;
            seleccionadas.push(seleccion);
        });

        if (contestadas < preguntas.length) {
            alert('⚠️ Responde todas las preguntas.');
            return;
        }

        preguntas.forEach((item, i) => {
            const opciones = document.getElementsByName(`p${i}`);
            for (const opcion of opciones) opcion.disabled = true;

            if (seleccionadas[i] === item.correcta) {
                aciertos++;
                document.getElementById(`fok-${i}`).style.display = 'block';
                document.getElementById(`pb-${i}`).style.borderLeftColor = '#388e3c';
            } else {
                document.getElementById(`ferr-${i}`).style.display = 'block';
                document.getElementById(`pb-${i}`).style.borderLeftColor = '#d32f2f';
            }
        });

        nota = Math.round((aciertos / preguntas.length) * 100);
    }

    mostrarResultadosFinal({
        ppm,
        nota,
        segundos,
        palabras,
        esAproximado: false
    });
}

function historialFiltradoActual() {
    const historial = leerHistorialSeguro();
    const filtro = document.getElementById('filtro-historial').value;
    return filtrarHistorialPorAlumno(historial, filtro);
}

function cargarHistorial() {
    const historial = historialFiltradoActual();
    state.historialVista = historial;

    const cuerpo = document.getElementById('cuerpo-historial');
    cuerpo.innerHTML = '';

    if (historial.length === 0) {
        cuerpo.innerHTML = "<tr><td colspan='8'>Sin registros para el filtro actual</td></tr>";
        return;
    }

    historial.forEach((fila, index) => {
        const time = String(fila.time || '-');
        const nombre = String(fila.name || '-');
        const titulo = String(fila.title || '-');
        const ppm = toNumber(fila.ppm);
        const mode = String(fila.mode || 'clasico');
        const nota = fila.note === null || fila.note === undefined ? null : toNumber(fila.note);
        const notaTxt = nota === null ? 'N/A' : `${nota}%`;
        const notaColor = nota === null ? '#546e7a' : (nota >= 50 ? 'green' : 'red');
        const ppmTxt = mode === 'crono60' ? `~${ppm}` : String(ppm);

        const rowId = construirRowId(fila, index);

        cuerpo.innerHTML += `<tr>
            <td style="font-size:0.9rem;">${escaparHtml(time)}</td>
            <td style="font-weight:bold; color:#0097a7;">${escaparHtml(nombre)}</td>
            <td>${escaparHtml(titulo)}</td>
            <td>${ppmTxt}</td>
            <td style="color:${notaColor}"><b>${notaTxt}</b></td>
            <td><button class="btn-mini js-copy-row" data-index="${index}">📋</button></td>
            <td><button class="btn-mini js-print-row" data-index="${index}">🖨️</button></td>
            <td><button class="btn-mini js-delete-row" data-rowid="${escaparHtml(rowId)}" title="Borrar registro">❌</button></td>
        </tr>`;
    });
}

function refrescarPanelHistorial() {
    cargarHistorial();
    actualizarSelectorPerfiles();
}

function exportarHistorialCSV() {
    const historial = historialFiltradoActual();
    if (historial.length === 0) {
        alert('No hay registros para exportar.');
        return;
    }

    const header = ['Fecha', 'Alumno', 'Titulo', 'PPM', 'Nota', 'Modo', 'Tiempo_seg', 'Palabras'];
    const rows = historial.map((fila) => [
        String(fila.time || ''),
        String(fila.name || ''),
        String(fila.title || ''),
        String(toNumber(fila.ppm)),
        fila.note === null || fila.note === undefined ? '' : String(toNumber(fila.note)),
        String(fila.mode || 'clasico'),
        String(toNumber(fila.seconds)),
        String(toNumber(fila.words))
    ]);
    descargarCsv('registro_lectura', header, rows);
}

function manejarAccionesHistorial(evento) {
    const boton = evento.target.closest('button');
    if (!boton) return;
    if (boton.classList.contains('js-delete-row')) {
        eliminarFilaHistorialPorRowId(String(boton.dataset.rowid || ''));
        return;
    }

    const index = parseInt(boton.dataset.index || '-1', 10);
    if (index < 0 || index >= state.historialVista.length) return;
    const fila = state.historialVista[index];

    if (boton.classList.contains('js-copy-row')) {
        copiarFilaDato(fila);
    } else if (boton.classList.contains('js-print-row')) {
        imprimirDesdeHistorialDato(fila);
    }
}

function eliminarFilaHistorialPorRowId(rowId) {
    if (!rowId) return;
    const confirmar = window.confirm('¿Seguro que quieres borrar este registro? Esta acción no se puede deshacer.');
    if (!confirmar) return;

    const historial = leerHistorialSeguro();
    const idx = historial.findIndex((fila, index) => construirRowId(fila, index) === rowId);
    if (idx < 0) {
        alert('No se pudo localizar el registro para borrarlo.');
        return;
    }

    historial.splice(idx, 1);
    guardarHistorial(historial);
    refrescarPanelHistorial();
}

function borrarTodoHistorial() {
    const ok1 = window.confirm('¿Seguro que quieres borrar TODO el registro de sesión?');
    if (!ok1) return;
    const ok2 = window.confirm('Última confirmación: se eliminarán todos los registros y no se puede deshacer.');
    if (!ok2) return;

    guardarHistorial([]);
    refrescarPanelHistorial();
    alert('✅ Registro de sesión borrado por completo.');
}

function copiarFilaDato(fila) {
    const notaTxt = fila.note === null || fila.note === undefined ? 'N/A' : String(toNumber(fila.note));
    const modoTxt = String(fila.mode || 'clasico');
    const texto = `${String(fila.time || '-')}\t${String(fila.name || '-')}\t${String(fila.title || '-')}\t${toNumber(fila.ppm)}\t${notaTxt}\t${modoTxt}`;

    if (!navigator.clipboard) {
        alert('No se pudo copiar automáticamente en este navegador.');
        return;
    }

    navigator.clipboard
        .writeText(texto)
        .then(() => alert('✅ Registro copiado'))
        .catch(() => alert('No se pudo copiar el registro.'));
}

function actualizarSelectorPerfiles() {
    const select = document.getElementById('perfil-alumno');
    const previo = select.value;
    const nombres = obtenerAlumnosUnicos(leerHistorialSeguro());

    select.innerHTML = '';
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = 'Selecciona alumno...';
    select.appendChild(defaultOption);

    nombres.forEach((nombre) => {
        const option = document.createElement('option');
        option.value = nombre;
        option.textContent = nombre;
        select.appendChild(option);
    });

    if (previo && nombres.includes(previo)) select.value = previo;
    mostrarPerfilSeleccionado();
}

function mostrarPerfilSeleccionado() {
    const nombre = document.getElementById('perfil-alumno').value;
    const resumen = document.getElementById('perfil-resumen');
    const canvas = document.getElementById('grafico-progreso');

    if (!nombre) {
        resumen.innerText = 'Selecciona un alumno para ver su progreso.';
        dibujarGraficoProgreso(canvas, []);
        return;
    }

    const sesiones = leerHistorialSeguro()
        .filter((h) => String(h.name || '') === nombre)
        .reverse();

    if (sesiones.length === 0) {
        resumen.innerText = 'Sin datos para este alumno.';
        dibujarGraficoProgreso(canvas, []);
        return;
    }

    const mediaPpm = Math.round(sesiones.reduce((acc, s) => acc + toNumber(s.ppm), 0) / sesiones.length);
    const notasValidas = sesiones.filter((s) => s.note !== null && s.note !== undefined);
    const mediaNota = notasValidas.length > 0
        ? Math.round(notasValidas.reduce((acc, s) => acc + toNumber(s.note), 0) / notasValidas.length)
        : null;
    const ultima = sesiones[sesiones.length - 1];

    resumen.innerText =
        `Sesiones: ${sesiones.length} | Media PPM: ${mediaPpm} | Media Comprensión: ${mediaNota === null ? 'N/A' : `${mediaNota}%`} | Última: ${ultima.time || '-'}`;

    dibujarGraficoProgreso(canvas, sesiones);
}

function imprimirFichaActual() {
    if (!state.textoActual) {
        alert('No hay resultados para imprimir todavía.');
        return;
    }

    const ppm = parseInt(document.getElementById('res-ppm').innerText, 10) || 0;
    const notaRaw = document.getElementById('res-nota').innerText.replace('%', '').trim();
    const nota = notaRaw.toUpperCase() === 'N/A' ? null : (parseInt(notaRaw, 10) || 0);

    imprimirDiploma({
        nombre: state.nombreAlumno,
        fecha: new Date().toLocaleDateString('es-ES'),
        titulo: state.textoActual.titulo || 'Lectura',
        ppm,
        nota,
        ciclo: normalizeCiclo(state.textoActual?.ciclo || document.getElementById('sel-ciclo').value)
    });
}

function imprimirDesdeHistorialDato(fila) {
    imprimirDiploma({
        nombre: String(fila.name || '-'),
        fecha: String(fila.time || '-'),
        titulo: String(fila.title || '-'),
        ppm: toNumber(fila.ppm),
        nota: fila.note === null || fila.note === undefined ? null : toNumber(fila.note),
        ciclo: normalizeCiclo(fila.cycle || fila.ciclo)
    });
}

function cambiarFase(id) {
    document.querySelectorAll('.fase').forEach((fase) => fase.classList.remove('activa'));
    document.getElementById(id).classList.add('activa');
    window.scrollTo(0, 0);
}

function volverARevision() {
    cambiarFase('fase-preguntas');
    document.getElementById('btn-corregir').style.display = 'none';
    document.getElementById('btn-volver').style.display = 'inline-block';
}

function irInicio() {
    resetearEstadoLecturaUI();
    cambiarFase('fase-seleccion');
}
