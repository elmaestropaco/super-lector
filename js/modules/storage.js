import { toNumber } from './utils.js';

const STORAGE_KEY = 'historialLectura';

export function leerHistorialSeguro() {
    try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        return Array.isArray(data) ? data : [];
    } catch {
        return [];
    }
}

export function guardarHistorial(historial) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(historial));
}

export function agregarRegistro({ nombre, titulo, ppm, nota, segundos, palabras }) {
    const historial = leerHistorialSeguro();
    const fecha = new Date().toLocaleDateString('es-ES');

    historial.unshift({
        time: fecha,
        name: nombre,
        title: titulo,
        ppm: toNumber(ppm),
        note: toNumber(nota),
        seconds: Math.max(0, Math.round(toNumber(segundos))),
        words: Math.max(0, Math.round(toNumber(palabras)))
    });

    if (historial.length > 50) historial.pop();
    guardarHistorial(historial);
    return historial;
}

export function filtrarHistorialPorAlumno(historial, filtro) {
    const normalized = String(filtro || '').trim().toLowerCase();
    if (!normalized) return historial;
    return historial.filter((fila) => String(fila.name || '').toLowerCase().includes(normalized));
}

export function obtenerAlumnosUnicos(historial) {
    return Array.from(
        new Set(historial.map((h) => String(h.name || '').trim()).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b, 'es'));
}
