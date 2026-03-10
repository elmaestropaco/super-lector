const biblioteca = [
    {
        id: 1,
        ciclo: "pri_1_2",
        genero: "humor",
        dificultad: "facil",
        titulo: "El Gato Dormilón",
        contenido: "El gato Misifú es muy dormilón. Le gusta dormir en el sofá rojo de la sala. Cuando tiene hambre, se despierta y pide leche. Su dueña, Ana, le da leche en un plato azul.",
        preguntas: [
            { p: "¿Cómo es el gato?", opciones: ["Juguetón.", "Dormilón.", "Fiero."], correcta: 1 },
            { p: "¿Color del sofá?", opciones: ["Azul.", "Rojo.", "Verde."], correcta: 1 },
            { p: "¿Qué pide?", opciones: ["Agua.", "Comida.", "Leche."], correcta: 2 }
        ]
    },
    {
        id: 2,
        ciclo: "pri_3_4",
        genero: "ciencias",
        dificultad: "facil",
        titulo: "Las Abejas",
        contenido: "Las abejas son insectos importantes. Van de flor en flor buscando néctar para hacer miel. Transportan polen en sus patas. Viven en colmenas y tienen una reina.",
        preguntas: [
            { p: "¿Qué buscan?", opciones: ["Agua.", "Néctar.", "Semillas."], correcta: 1 },
            { p: "¿Dónde viven?", opciones: ["Nidos.", "Colmenas.", "Cuevas."], correcta: 1 },
            { p: "¿Quién manda?", opciones: ["Reina.", "Obrera.", "Zángano."], correcta: 0 }
        ]
    },
    {
        id: 3,
        ciclo: "pri_5_6",
        genero: "misterio",
        dificultad: "medio",
        titulo: "Aventura Selva",
        contenido: "El explorador caminaba por la selva buscando la Ciudad Perdida. Escuchó un rugido de jaguar y se quedó quieto detrás de un árbol hasta que el peligro pasó.",
        preguntas: [
            { p: "¿Qué buscaba?", opciones: ["Río.", "Ciudad.", "Tesoro."], correcta: 1 },
            { p: "¿Qué animal oyó?", opciones: ["León.", "Jaguar.", "Mono."], correcta: 1 },
            { p: "¿Qué hizo?", opciones: ["Corrió.", "Gritó.", "Se escondió."], correcta: 2 }
        ]
    },
    {
        id: 4,
        ciclo: "eso_1_2",
        genero: "noticias",
        dificultad: "medio",
        titulo: "Inteligencia Artificial",
        contenido: "La IA permite a las máquinas aprender. Se usa en móviles y coches autónomos. Los expertos dicen que hay que usarla con responsabilidad para ayudar a la humanidad.",
        preguntas: [
            { p: "¿Qué hace la IA?", opciones: ["Juega.", "Aprende.", "Duerme."], correcta: 1 },
            { p: "¿Dónde se usa?", opciones: ["Solo PC.", "Móviles.", "Cocina."], correcta: 1 },
            { p: "¿Cómo usarla?", opciones: ["Con miedo.", "Responsablemente.", "Sin control."], correcta: 1 }
        ]
    }
];

window.biblioteca = biblioteca;
