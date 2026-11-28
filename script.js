document.addEventListener("DOMContentLoaded", function () {

    /* =====================================
       1. VIDEO: RIPRODUZIONE AUTOMATICA
    ===================================== */

    const video = document.querySelector(".hero-video");

    if (video) {
        video.play().catch(function () {
            console.log("Autoplay bloccato dal browser.");
        });
    }


    /* =====================================
       2. GALLERIA COVERFLOW 3D
    ===================================== */

    const carousel = document.querySelector(".gallery-carousel");
    if (!carousel) return;

    const viewport   = carousel.querySelector("#gallery-viewport");
    const track      = carousel.querySelector("#gallery-track");
    const prevButton = carousel.querySelector("#gallery-prev");
    const nextButton = carousel.querySelector("#gallery-next");
    const progress   = document.querySelector("#gallery-progress-bar");

    if (!viewport || !track || !prevButton || !nextButton) {
        console.error("ARCHÉ: controlla gli ID della galleria nell'HTML.");
        return;
    }

    const slides = Array.from(track.querySelectorAll(".gallery-slide"));
    const total  = slides.length;
    if (total === 0) return;

    /* --- parametri dell'effetto (modificabili) --- */
    const SPACING   = 0.80;  // distanza della prima slide laterale (in larghezze di slide)
    const SPACING_2 = 0.30;  // distanza extra per ogni slide successiva
    const ANGLE     = 48;    // inclinazione laterale in gradi
    const DEPTH     = 160;   // quanto arretra la prima slide laterale (px)
    const DEPTH_2   = 90;    // arretramento extra per ogni slide successiva (px)

    let current = 0;     // slide attiva (intero)
    let pos = 0;         // posizione corrente (decimale, usata durante il drag)
    let slideW = 0;

    let dragging = false;
    let moved = false;
    let startX = 0;
    let startY = 0;
    let startPos = 0;
    let horizontal = false;

    const clamp = function (v, min, max) {
        return Math.max(min, Math.min(max, v));
    };

    /* Dimensioni: l'altezza del palco = slide più alta */
    function measure() {
        slideW = slides[0].offsetWidth;

        let maxH = 0;
        slides.forEach(function (s) {
            maxH = Math.max(maxH, s.offsetHeight);
        });

        track.style.height = (maxH + 70) + "px";
        render();
    }

    /* Disposizione 3D di ogni slide in base alla distanza dal centro */
    function render() {
        slides.forEach(function (slide, i) {

            const o = i - pos;               // distanza dal centro (negativa = sinistra)
            const a = Math.abs(o);
            const sign = o < 0 ? -1 : 1;

            const x = a <= 1
                ? o * slideW * SPACING
                : sign * (slideW * SPACING + (a - 1) * slideW * SPACING_2);

            const rotate = -clamp(o, -1, 1) * ANGLE;

            const z = -(Math.min(a, 1) * DEPTH + Math.max(a - 1, 0) * DEPTH_2);

            const opacity = clamp(3.2 - a, 0, 1);
            const focus = clamp(1 - a * 1.6, 0, 1);   // 1 = centrale, 0 = laterale

            slide.style.transform =
                "translateX(-50%) translate3d(" + x.toFixed(1) + "px,0," +
                z.toFixed(1) + "px) rotateY(" + rotate.toFixed(2) + "deg)";

            slide.style.opacity = opacity;
            slide.style.zIndex = Math.round(100 - a * 10);
            slide.style.pointerEvents = a > 2.6 ? "none" : "auto";
            slide.style.visibility = a > 3.4 ? "hidden" : "visible";
            slide.style.setProperty("--b", (1 - Math.min(a, 1) * 0.28).toFixed(2));

            /* Il testo segue la slide: titolo sempre leggibile, descrizione solo al centro */
            const label = slide.querySelector(".gallery-caption > span");
            const text  = slide.querySelector(".gallery-caption p");
            if (label) label.style.opacity = (0.35 + focus * 0.65).toFixed(2);
            if (text)  text.style.opacity = focus.toFixed(2);

            slide.setAttribute("aria-hidden", a < 0.5 ? "false" : "true");
        });

        prevButton.disabled = current === 0;
        nextButton.disabled = current === total - 1;

        if (progress) {
            progress.style.width = ((current + 1) / total * 100) + "%";
        }
    }

    function goTo(index) {
        current = clamp(index, 0, total - 1);
        pos = current;
        render();
    }

    /* --- frecce --- */
    prevButton.addEventListener("click", function () { goTo(current - 1); });
    nextButton.addEventListener("click", function () { goTo(current + 1); });

    /* --- clic su una slide laterale: la porta al centro --- */
    slides.forEach(function (slide, i) {
        slide.addEventListener("click", function () {
            if (moved) return;
            if (i !== current) goTo(i);
        });
    });

    /* --- trascinamento (mouse e touch): la scena segue il dito --- */
    viewport.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) return;

        dragging = true;
        moved = false;
        horizontal = false;
        startX = e.clientX;
        startY = e.clientY;
        startPos = pos;
    });

    viewport.addEventListener("pointermove", function (e) {
        if (!dragging) return;

        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        if (!horizontal && Math.max(Math.abs(dx), Math.abs(dy)) > 8) {
            horizontal = Math.abs(dx) > Math.abs(dy);
            if (!horizontal) { dragging = false; return; }
        }

        if (horizontal) {
            moved = true;
            viewport.classList.add("dragging");
            pos = clamp(startPos - dx / (slideW * SPACING), 0, total - 1);
            render();
        }
    });

    function endDrag(e) {
        if (!dragging) return;
        dragging = false;
        viewport.classList.remove("dragging");

        if (horizontal) {
            const dx = e.clientX - startX;
            let target = Math.round(pos);

            // Anche un trascinamento breve cambia slide
            if (target === current && Math.abs(dx) > 40) {
                target = current + (dx < 0 ? 1 : -1);
            }
            goTo(target);
        }

        // evita che il rilascio del mouse conti come clic
        setTimeout(function () { moved = false; }, 0);
    }

    viewport.addEventListener("pointerup", endDrag);
    viewport.addEventListener("pointercancel", endDrag);
    viewport.addEventListener("pointerleave", function (e) {
        if (e.pointerType === "mouse") endDrag(e);
    });

    /* --- tastiera --- */
    viewport.setAttribute("tabindex", "0");
    viewport.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); goTo(current + 1); }
        if (e.key === "ArrowLeft")  { e.preventDefault(); goTo(current - 1); }
    });

    /* --- ricalcolo su resize e al caricamento delle immagini --- */
    if ("ResizeObserver" in window) {
        new ResizeObserver(measure).observe(viewport);
    } else {
        window.addEventListener("resize", measure);
    }

    slides.forEach(function (slide) {
        const img = slide.querySelector("img");
        if (img && !img.complete) img.addEventListener("load", measure);
    });

    measure();
});


/* =====================================
   LINK DEL MENU: SCORRIMENTO + BAGLIORE
===================================== */
document.addEventListener("DOMContentLoaded", function () {

    const links = document.querySelectorAll(
        '.nav a[href="#progetti"], ' +
        '.nav a[href="#v3d-stage"], ' +
        '.nav a[href="#piante"], ' +
        '.nav a[href="#contatti"]'
    );

    let timer;

    links.forEach(function (link) {
        link.addEventListener("click", function (event) {
            const id = link.getAttribute("href");
            const section = document.getElementById(id.slice(1));

            if (!section) return;

            event.preventDefault();
            clearTimeout(timer);

            document
                .querySelectorAll(".arche-section-highlight")
                .forEach(function (el) {
                    el.classList.remove("arche-section-highlight");
                });

            if (location.hash !== id) {
                history.pushState(null, "", id);
            }

            section.scrollIntoView({
                behavior: "auto",
                block: "start"
            });

            void section.offsetWidth;
            section.classList.add("arche-section-highlight");

            timer = setTimeout(function () {
                section.classList.remove("arche-section-highlight");
            }, 1500);
        });
    });
});
