(() => {
    const script = document.currentScript;
    const placeholder = document.getElementById("planetpedia-header");

    if (!script || !placeholder) {
        console.error("PlanetPedia: no se encontró el contenedor del header.");
        return;
    }

    // La carpeta components está junto a header.js. Esto hace que funcione
    // independientemente de la profundidad de la página y también en GitHub Pages.
    const componentsUrl = new URL("./", script.src);
    const siteRootUrl = new URL("../", componentsUrl);
    placeholder.innerHTML = `
<header>
    <div class="nav-container">
        <a class="logo" data-header-link="index.html" href="#">PLANET<span>PEDIA</span></a>

        <input type="checkbox" id="nav-toggle" class="nav-toggle" hidden>
        <label for="nav-toggle" class="menu-toggle" aria-label="Abrir menú">≡</label>

        <nav>
            <a data-header-link="index.html" data-header-page="inicio" href="#">Inicio</a>
            <a data-header-link="Web/Planetas.html" data-header-page="planetas" href="#">Planetas</a>
            <a data-header-link="Web/Especies.html" data-header-page="especies" href="#">Especies</a>
            <a data-header-link="Web/Personajes.html" data-header-page="personajes" href="#">Personajes</a>
            <!--<a data-header-link="Web/Historias.html" data-header-page="historias" href="#">Historias</a>-->
            <a data-header-link="Web/Juegos.html" data-header-page="juegos" href="#">Juegos</a>
        </nav>
    </div>
</header>
    `;

    // Convierte los enlaces del header en URLs correctas desde la raíz
    // del proyecto, incluso si GitHub Pages usa /nombre-repositorio/.
    placeholder.querySelectorAll("[data-header-link]").forEach(link => {
        link.href = new URL(link.dataset.headerLink, siteRootUrl).href;
    });

    // Marca automáticamente la sección activa.
    const path = decodeURIComponent(window.location.pathname).toLowerCase();
    let activePage = "inicio";

    if (path.includes("/web/planetas/") || path.endsWith("/web/planetas.html")) {
        activePage = "planetas";
    } else if (
        path.includes("/web/razas/") ||
        path.endsWith("/web/especies.html")
    ) {
        activePage = "especies";
    } else if (
        path.includes("/web/personajes/") ||
        path.endsWith("/web/personajes.html")
    ) {
        activePage = "personajes";
    } /*else if (path.includes("/web/historias/") || path.endsWith("/web/historias.html")) {
        activePage = "historias";
    }*/ else if (path.includes("/web/universos/") || path.endsWith("/web/multiverso.html")) {
        activePage = "multiverso";
    } else if (
        path.includes("/web/juegos/") ||
        path.endsWith("/web/juegos.html")
    ) {
        activePage = "juegos";
    }
/*
    placeholder.querySelectorAll("[data-header-page]").forEach(link => {
        const active = link.dataset.headerPage === activePage;
        link.classList.toggle("active", active);
        if (active && activePage === "historias") {
            link.setAttribute("aria-current", path.endsWith("/web/historias.html") ? "page" : "location");
        }
    });*/
})();
