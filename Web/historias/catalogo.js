const filtros = document.querySelector("#filtros-historias");
const consulta = filtros.elements.consulta;
const genero = filtros.elements.genero;
const estado = document.querySelector("#catalogo-estado");
const normalizar = texto => texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const relatos = Array.from(document.querySelectorAll(".catalogo-lista article"), ficha => ({
    ficha,
    texto: normalizar(ficha.textContent)
}));

function filtrar() {
    const palabras = normalizar(consulta.value).trim().split(/\s+/);
    let visibles = 0;
    for (const { ficha, texto } of relatos) {
        const coincideGenero = !genero.value || ficha.dataset.genero === genero.value;
        ficha.hidden = !coincideGenero || !palabras.every(palabra => texto.includes(palabra));
        if (!ficha.hidden) visibles++;
    }
    estado.textContent = visibles === 0 ? "No hay relatos que coincidan con tu búsqueda."
        : visibles === 1 ? "1 relato" : `${visibles} relatos`;
}

filtros.addEventListener("input", filtrar);
filtros.addEventListener("submit", evento => evento.preventDefault());
filtros.hidden = false;
filtrar();
