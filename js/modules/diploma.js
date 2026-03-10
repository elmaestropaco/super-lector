export function prepararDiploma({ nombre, fecha, titulo, ppm, nota }) {
    let nivel = 'Buen progreso';
    let insignia = '🌱 En progreso';
    let badgeClass = 'badge-progreso';

    if (nota >= 90) {
        nivel = '¡Excelente trabajo!';
        insignia = '🏆 Nivel Excelente';
        badgeClass = 'badge-excelente';
    } else if (nota >= 70) {
        nivel = '¡Muy buen trabajo!';
        insignia = '🌟 Nivel Muy Bien';
        badgeClass = 'badge-muybien';
    } else if (nota >= 50) {
        nivel = '¡Buen trabajo!';
        insignia = '👍 Nivel Bien';
        badgeClass = 'badge-bien';
    }

    document.getElementById('print-nombre').innerText = nombre;
    document.getElementById('print-fecha').innerText = fecha;
    document.getElementById('print-titulo').innerText = titulo;
    document.getElementById('print-ppm').innerText = ppm;
    document.getElementById('print-nota').innerText = `${nota}%`;

    const insigniaEl = document.getElementById('print-insignia');
    insigniaEl.className = `print-badge ${badgeClass}`;
    insigniaEl.innerText = insignia;

    document.getElementById('print-mensaje').innerText =
        `🎉 ${nivel} Enhorabuena por completar la lectura con ${nota}% de aciertos y una velocidad de ${ppm} PPM.`;
}

export function imprimirDiploma(data) {
    prepararDiploma(data);
    window.print();
}
