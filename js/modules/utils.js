export function formatearDuracion(totalSegundos) {
    const segundos = Math.max(0, Math.round(totalSegundos));
    const min = Math.floor(segundos / 60);
    const sec = segundos % 60;
    return `${min}:${String(sec).padStart(2, '0')}`;
}

export function escaparHtml(texto) {
    return String(texto)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

export function toNumber(valor, fallback = 0) {
    const n = Number(valor);
    return Number.isFinite(n) ? n : fallback;
}

export function descargarCsv(nombreBase, header, rows) {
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
