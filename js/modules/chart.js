export function dibujarGraficoProgreso(canvas, sesiones) {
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

    ctx.fillStyle = '#37474f';
    ctx.font = '12px Lexend';
    ctx.fillText('PPM', m.l, m.t - 4);
    ctx.fillText('Comprensión (%)', m.l + 42, m.t - 4);
    ctx.fillText('0', m.l - 14, m.t + h + 4);
    ctx.fillText(`${Math.round(ppmMax)}`, m.l - 30, m.t + 10);

    sesiones.forEach((_, i) => {
        if (count > 10 && i % 2 !== 0) return;
        const x = xFor(i);
        ctx.fillText(`${i + 1}`, x - 3, m.t + h + 18);
    });
}
