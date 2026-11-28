(() => {
    const pagina = document.body;
    const relato = document.querySelector(".relato");
    const parrafos = Array.from(relato.querySelectorAll(".capitulo > p"));
    const controles = document.querySelector(".lectura-herramientas");
    const progreso = document.querySelector(".lectura-progreso");
    const tema = document.querySelector("#lectura-tema");
    const inmersion = document.querySelector("#lectura-inmersion");
    const continuar = document.querySelector("#lectura-continuar");
    const botonesTexto = Array.from(controles.querySelectorAll("[data-texto]"));
    const clavePreferencias = "planetpedia:lectura:preferencias";
    const clavePosicion = `planetpedia:lectura:${location.pathname}:posicion`;

    function recuperar(clave) {
        try { return JSON.parse(localStorage.getItem(clave)); }
        catch { return null; }
    }

    function guardar(clave, valor) {
        try { localStorage.setItem(clave, JSON.stringify(valor)); }
        catch { /* Los controles siguen funcionando si el navegador bloquea el almacenamiento. */ }
    }

    const preferencias = recuperar(clavePreferencias) || {};
    let tamano = Number.isInteger(preferencias.tamano) ? Math.min(26, Math.max(16, preferencias.tamano)) : 20;
    tema.value = ["noche", "claro", "sepia"].includes(preferencias.tema) ? preferencias.tema : "noche";
    let inmersivo = preferencias.inmersivo === true;
    let posicion = recuperar(clavePosicion);
    continuar.hidden = !parrafos[posicion?.parrafo] || location.hash !== "";
    let pendiente = false;
    let empezoLectura = false;

    function aplicarPreferencias() {
        pagina.dataset.tema = tema.value;
        pagina.toggleAttribute("data-inmersion", inmersivo);
        pagina.style.setProperty("--tamano-relato", `${tamano}px`);
        inmersion.setAttribute("aria-pressed", String(inmersivo));
        for (const boton of botonesTexto) {
            boton.disabled = Number(boton.dataset.texto) < 0 ? tamano <= 16 : tamano >= 26;
        }
    }

    function lineaLectura() {
        return Math.max(controles.getBoundingClientRect().bottom + 16, innerHeight * .25);
    }

    function medir() {
        const rect = relato.getBoundingClientRect();
        const linea = Math.min(innerHeight, lineaLectura());
        const avance = Math.max(0, Math.min(100, (linea - rect.top) / Math.max(1, rect.height - innerHeight + linea) * 100));
        progreso.value = avance;
        if (rect.top > linea || !parrafos.length) return;

        empezoLectura = true;
        if (!continuar.hidden) continuar.hidden = true;
        const siguiente = parrafos.findIndex(parrafo => parrafo.getBoundingClientRect().bottom > linea);
        const parrafo = siguiente < 0 ? parrafos.length - 1 : siguiente;
        const caja = parrafos[parrafo].getBoundingClientRect();
        const fraccion = Math.max(0, Math.min(1, (linea - caja.top) / caja.height));
        posicion = { parrafo, fraccion };
    }

    function actualizar() {
        if (pendiente) return;
        pendiente = true;
        requestAnimationFrame(() => {
            pendiente = false;
            medir();
        });
    }

    function volverA(posicionGuardada) {
        const parrafo = parrafos[posicionGuardada?.parrafo];
        if (!parrafo) return;
        const caja = parrafo.getBoundingClientRect();
        const fraccion = Number.isFinite(posicionGuardada.fraccion) ? posicionGuardada.fraccion : 0;
        window.scrollBy({ top: caja.top + caja.height * fraccion - lineaLectura(), behavior: "instant" });
        actualizar();
    }

    function cambiarPreferencias() {
        const ancla = empezoLectura && relato.getBoundingClientRect().top < lineaLectura() ? posicion : null;
        aplicarPreferencias();
        guardar(clavePreferencias, { tamano, tema: tema.value, inmersivo });
        if (ancla) volverA(ancla);
        actualizar();
    }

    for (const boton of botonesTexto) {
        boton.addEventListener("click", () => {
            tamano += Number(boton.dataset.texto);
            cambiarPreferencias();
            if (boton.disabled) botonesTexto.find(control => !control.disabled).focus({ preventScroll: true });
        });
    }
    tema.addEventListener("change", cambiarPreferencias);
    inmersion.addEventListener("click", () => {
        inmersivo = !inmersivo;
        cambiarPreferencias();
    });
    continuar.addEventListener("click", () => {
        continuar.hidden = true;
        parrafos[posicion.parrafo].setAttribute("tabindex", "-1");
        parrafos[posicion.parrafo].focus({ preventScroll: true });
        volverA(posicion);
    });

    function guardarPosicion() {
        medir();
        if (empezoLectura) guardar(clavePosicion, posicion);
    }

    const visor = document.querySelector("#lectura-imagen");
    const ampliada = visor.querySelector("img");
    let origen;

    document.querySelector("#libro").addEventListener("click", evento => {
        const enlace = evento.target.closest("[data-ampliar]");
        if (!enlace || evento.ctrlKey || evento.metaKey || evento.shiftKey || evento.altKey) return;
        evento.preventDefault();
        origen = enlace;
        ampliada.src = enlace.href;
        ampliada.alt = enlace.querySelector("img").alt;
        visor.showModal();
    });
    visor.querySelector("button").addEventListener("click", () => visor.close());
    visor.addEventListener("click", evento => {
        if (evento.target === visor) visor.close();
    });
    visor.addEventListener("close", () => {
        ampliada.removeAttribute("src");
        origen?.focus({ preventScroll: true });
    });

    aplicarPreferencias();
    controles.hidden = false;
    progreso.hidden = false;
    addEventListener("scroll", actualizar, { passive: true });
    addEventListener("resize", actualizar);
    addEventListener("pagehide", guardarPosicion);
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) guardarPosicion();
    });
    new ResizeObserver(actualizar).observe(relato);
    actualizar();
})();
