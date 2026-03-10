import { biblioteca } from './data/biblioteca.js';
import {
    leerHistorialSeguro,
    agregarRegistro,
    filtrarHistorialPorAlumno,
    obtenerAlumnosUnicos
} from './modules/storage.js';
import { formatearDuracion, escaparHtml, toNumber, descargarCsv } from './modules/utils.js';
import { dibujarGraficoProgreso } from './modules/chart.js';
import { imprimirDiploma } from './modules/diploma.js';
import { crearMotorConfeti } from './modules/confetti.js';

const state = {
    tamanoLetraActual: 1.5,
    reglaActiva: false,
    textoActual: null,
    tiempoInicio: null,
    tiempoFin: null,
    nombreAlumno: '',
    historialVista: []
};

const confeti = crearMotorConfeti(document.getElementById('confetti-canvas'));

window.addEventListener('DOMContentLoaded', () => {
    configurarEventosUI();
    refrescarPanelHistorial();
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

    document.getElementById('btn-cargar-lectura').addEventListener('click', buscarLecturaAleatoria);
    document.getElementById('btn-actualizar-historial').addEventListener('click', refrescarPanelHistorial);
    document.getElementById('btn-exportar-csv').addEventListener('click', exportarHistorialCSV);
    document.getElementById('filtro-historial').addEventListener('input', cargarHistorial);

    document.getElementById('btn-font-dec').addEventListener('click', () => cambiarTamanoLetra(-0.2));
    document.getElementById('btn-font-inc').addEventListener('click', () => cambiarTamanoLetra(0.2));
    document.getElementById('btn-regla').addEventListener('click', alternarRegla);
    document.getElementById('btn-empezar').addEventListener('click', empezarCronometro);
    document.getElementById('btn-terminar').addEventListener('click', terminarCronometro);

    document.getElementById('btn-corregir').addEventListener('click', calcularResultados);
    document.getElementById('btn-volver').addEventListener('click', irInicio);
    document.getElementById('btn-imprimir').addEventListener('click', imprimirFichaActual);
    document.getElementById('btn-revisar').addEventListener('click', volverARevision);
    document.getElementById('btn-inicio-resultados').addEventListener('click', irInicio);
    document.getElementById('btn-nuevo-texto').addEventListener('click', () => location.reload());

    document.getElementById('perfil-alumno').addEventListener('change', mostrarPerfilSeleccionado);
    document.getElementById('cuerpo-historial').addEventListener('click', manejarAccionesHistorial);
    window.addEventListener('resize', mostrarPerfilSeleccionado);
}

function cambiarTema(tema) {
    document.documentElement.setAttribute('data-theme', tema);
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

function buscarLecturaAleatoria() {
    state.nombreAlumno = document.getElementById('nombre-alumno').value.trim();
    if (state.nombreAlumno === '') {
        alert('⚠️ Por favor, escribe tu nombre antes de empezar.');
        return;
    }

    const ciclo = document.getElementById('sel-ciclo').value;
    const genero = document.getElementById('sel-genero').value;
    if (!ciclo || !genero) {
        alert('⚠️ Selecciona Curso y Género.');
        return;
    }

    const candidatas = biblioteca.filter((texto) => texto.ciclo === ciclo && texto.genero === genero);
    if (candidatas.length === 0) {
        alert('No hay textos para esta selección.');
        return;
    }

    state.textoActual = candidatas[Math.floor(Math.random() * candidatas.length)];
    const textoLectura = document.getElementById('texto-lectura');
    textoLectura.innerText = state.textoActual.contenido;
    textoLectura.className = document.getElementById('sel-fuente').value;
    document.getElementById('titulo-texto').innerText = state.textoActual.titulo;

    cambiarFase('fase-lectura');
}

function empezarCronometro() {
    state.tiempoInicio = new Date();
    document.getElementById('texto-lectura').parentElement.classList.add('leyendo');
    document.getElementById('btn-empezar').style.display = 'none';
    document.getElementById('btn-terminar').style.display = 'inline-block';
}

function terminarCronometro() {
    state.tiempoFin = new Date();
    generarPreguntas();
    cambiarFase('fase-preguntas');
}

function generarPreguntas() {
    const cuestionario = document.getElementById('cuestionario');
    cuestionario.innerHTML = '';

    state.textoActual.preguntas.forEach((item, i) => {
        let html = `<div class="pregunta-box" id="pb-${i}"><p><strong>${i + 1}. ${item.p}</strong></p>`;
        item.opciones.forEach((opcion, j) => {
            html += `<label style="display:block; margin:5px 0;"><input type="radio" name="p${i}" value="${j}"> ${opcion}</label>`;
        });
        html += `<div class="feedback-ok" id="fok-${i}">✅ Correcto</div><div class="feedback-error" id="ferr-${i}">❌ Incorrecto. Era: ${item.opciones[item.correcta]}</div></div>`;
        cuestionario.innerHTML += html;
    });

    document.getElementById('btn-corregir').style.display = 'inline-block';
    document.getElementById('btn-volver').style.display = 'none';
}

function calcularResultados() {
    const segundos = (state.tiempoFin - state.tiempoInicio) / 1000;
    const palabras = state.textoActual.contenido.trim().split(/\s+/).length;
    const ppm = segundos > 0 ? Math.round((palabras / segundos) * 60) : 0;

    let aciertos = 0;
    let contestadas = 0;
    const seleccionadas = [];

    state.textoActual.preguntas.forEach((item, i) => {
        const opciones = document.getElementsByName(`p${i}`);
        let seleccion = -1;
        for (const opcion of opciones) {
            if (opcion.checked) seleccion = parseInt(opcion.value, 10);
        }
        if (seleccion !== -1) contestadas++;
        seleccionadas.push(seleccion);
    });

    if (contestadas < state.textoActual.preguntas.length) {
        alert('⚠️ Responde todas las preguntas.');
        return;
    }

    state.textoActual.preguntas.forEach((item, i) => {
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

    const nota = Math.round((aciertos / state.textoActual.preguntas.length) * 100);

    document.getElementById('res-ppm').innerText = ppm;
    document.getElementById('res-nota').innerText = `${nota}%`;
    document.getElementById('res-tiempo').innerText = formatearDuracion(segundos);
    document.getElementById('res-palabras').innerText = palabras;
    document.getElementById('nombre-resultado').innerText = `Alumno/a: ${state.nombreAlumno}`;
    document.getElementById('mensaje-feedback').innerText =
        nota === 100 ? '¡PERFECTO! 🌟' : (nota >= 60 ? '¡Bien hecho! 👍' : 'A repasar 📘');

    if (nota === 100) confeti.lanzarConfeti();

    agregarRegistro({
        nombre: state.nombreAlumno,
        titulo: state.textoActual.titulo,
        ppm,
        nota,
        segundos,
        palabras
    });

    refrescarPanelHistorial();
    cambiarFase('fase-resultados');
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
        cuerpo.innerHTML = "<tr><td colspan='7'>Sin registros para el filtro actual</td></tr>";
        return;
    }

    historial.forEach((fila, index) => {
        const time = String(fila.time || '-');
        const nombre = String(fila.name || '-');
        const titulo = String(fila.title || '-');
        const ppm = toNumber(fila.ppm);
        const nota = toNumber(fila.note);

        cuerpo.innerHTML += `<tr>
            <td style="font-size:0.9rem;">${escaparHtml(time)}</td>
            <td style="font-weight:bold; color:#0097a7;">${escaparHtml(nombre)}</td>
            <td>${escaparHtml(titulo)}</td>
            <td>${ppm}</td>
            <td style="color:${nota >= 50 ? 'green' : 'red'}"><b>${nota}%</b></td>
            <td><button class="btn-mini js-copy-row" data-index="${index}">📋</button></td>
            <td><button class="btn-mini js-print-row" data-index="${index}">🖨️</button></td>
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

    const header = ['Fecha', 'Alumno', 'Titulo', 'PPM', 'Nota', 'Tiempo_seg', 'Palabras'];
    const rows = historial.map((fila) => [
        String(fila.time || ''),
        String(fila.name || ''),
        String(fila.title || ''),
        String(toNumber(fila.ppm)),
        String(toNumber(fila.note)),
        String(toNumber(fila.seconds)),
        String(toNumber(fila.words))
    ]);
    descargarCsv('registro_lectura', header, rows);
}

function manejarAccionesHistorial(evento) {
    const boton = evento.target.closest('button');
    if (!boton) return;
    const index = parseInt(boton.dataset.index || '-1', 10);
    if (index < 0 || index >= state.historialVista.length) return;

    const fila = state.historialVista[index];
    if (boton.classList.contains('js-copy-row')) {
        copiarFilaDato(fila);
    } else if (boton.classList.contains('js-print-row')) {
        imprimirDesdeHistorialDato(fila);
    }
}

function copiarFilaDato(fila) {
    const texto = `${String(fila.time || '-')}\t${String(fila.name || '-')}\t${String(fila.title || '-')}\t${toNumber(fila.ppm)}\t${toNumber(fila.note)}`;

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
    const mediaNota = Math.round(sesiones.reduce((acc, s) => acc + toNumber(s.note), 0) / sesiones.length);
    const ultima = sesiones[sesiones.length - 1];

    resumen.innerText =
        `Sesiones: ${sesiones.length} | Media PPM: ${mediaPpm} | Media Comprensión: ${mediaNota}% | Última: ${ultima.time || '-'}`;

    dibujarGraficoProgreso(canvas, sesiones);
}

function imprimirFichaActual() {
    if (!state.textoActual) {
        alert('No hay resultados para imprimir todavía.');
        return;
    }

    const ppm = parseInt(document.getElementById('res-ppm').innerText, 10) || 0;
    const notaRaw = document.getElementById('res-nota').innerText.replace('%', '').trim();
    const nota = parseInt(notaRaw, 10) || 0;

    imprimirDiploma({
        nombre: state.nombreAlumno,
        fecha: new Date().toLocaleDateString('es-ES'),
        titulo: state.textoActual.titulo,
        ppm,
        nota
    });
}

function imprimirDesdeHistorialDato(fila) {
    imprimirDiploma({
        nombre: String(fila.name || '-'),
        fecha: String(fila.time || '-'),
        titulo: String(fila.title || '-'),
        ppm: toNumber(fila.ppm),
        nota: toNumber(fila.note)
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
    cambiarFase('fase-seleccion');
}
