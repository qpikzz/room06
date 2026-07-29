import { products } from "./products.js";

// Функции

function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function pickRandom(array) {
    return array[Math.floor(Math.random() * array.length)];
}

function safeInit(name, fn) {
    try {
        return fn();
    } catch (error) {
        console.error(`[init: ${name}]`, error);
        return null;
    }
}

// Title product

function renderHeroLabel() {
    const itemDescription = document.getElementById("itemDescription");
    const labelPhoto = document.getElementById("labelPhoto");
    if (!itemDescription || !labelPhoto) return;

    const labelCandidates = products.filter(product => product.image2);
    if (labelCandidates.length === 0) return;

    const item = pickRandom(labelCandidates);

    itemDescription.innerHTML = `
        ${item.name} <br>
        Размер: ${item.size} <br>
        Состояние: ${item.quality}/10 <br>
        Цена: ${item.price} ₽
    `;

    labelPhoto.src = `images/${item.image2}.png`;
    labelPhoto.alt = item.name;
}

// products catalog

function renderCatalog() {
    const container = document.getElementById("products");
    if (!container) return null;

    const shuffledProducts = shuffle([...products]);

    const cardsHtml = shuffledProducts
        .map(product => `
            <div>
                <img src="images/${product.image}.png" alt="${product.name}">
                <p>${product.name}<br>${product.price}₽</p>
                <a href="https://t.me/room06/${product.tgID}" target="_blank">Подробнее</a>
            </div>
        `)
        .join("");

    container.innerHTML = cardsHtml;

    return container;
}

// switch themes

function initThemeSwitch() {
    const switchMode = document.getElementById("switch-mode");
    const darkIcon = document.getElementById("dark-icon");
    const lightIcon = document.getElementById("light-icon");
    if (!switchMode || !darkIcon || !lightIcon) return;

    function updateIcons() {
        const isDark = document.body.classList.contains("dark-theme");
        darkIcon.style.display = isDark ? "none" : "block";
        lightIcon.style.display = isDark ? "block" : "none";
    }

    function toggleTheme() {
        document.body.classList.toggle("dark-theme");
        localStorage.setItem(
            "theme",
            document.body.classList.contains("dark-theme") ? "dark" : "light"
        );
        updateIcons();
    }

    if (localStorage.getItem("theme") === "dark") {
        document.body.classList.add("dark-theme");
    }
    updateIcons();

    switchMode.addEventListener("click", toggleTheme);

    switchMode.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggleTheme();
        }
    });
}

// ---------- Драг-скролл каталога мышкой ----------

const DRAG_SPEED = 1.5;       // Скорость
const DRAG_THRESHOLD_PX = 5;  // Считываемый сдвиг мышки

function initDragScroll(container) {
    if (!container) return;

    let isPointerDown = false;
    let isDragging = false;
    let startX = 0;
    let startScrollLeft = 0;

    function endDrag() {
        isPointerDown = false;
        container.classList.remove("dragging");
    }

    container.addEventListener("mousedown", (event) => {
        isPointerDown = true;
        isDragging = false;
        container.classList.add("dragging");
        startX = event.pageX - container.offsetLeft;
        startScrollLeft = container.scrollLeft;
    });

    container.addEventListener("mouseleave", endDrag);
    container.addEventListener("mouseup", endDrag);

    container.addEventListener("dragstart", (event) => event.preventDefault());

    container.addEventListener("mousemove", (event) => {
        if (!isPointerDown) return;
        event.preventDefault();

        const x = event.pageX - container.offsetLeft;
        const delta = x - startX;

        if (Math.abs(delta) > DRAG_THRESHOLD_PX) isDragging = true;
        container.scrollLeft = startScrollLeft - delta * DRAG_SPEED;
    });

    container.addEventListener("click", (event) => {
        if (isDragging) {
            event.preventDefault();
            event.stopPropagation();
        }
    }, true);
}

// Плавное появление страницы

function initPageReveal() {
    const reveal = () => document.body.classList.add("visible");

    if (document.readyState === "complete") {
        reveal();
    } else {
        window.addEventListener("load", reveal);
    }
}

// Плавное появление при прокрутке

const SECTION_VISIBLE_THRESHOLD = 0.2; // 20%

function initSectionReveal() {
    const sections = document.querySelectorAll("#catalog, #contact, #other");
    if (sections.length === 0) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: SECTION_VISIBLE_THRESHOLD });

    sections.forEach(section => observer.observe(section));
}

// init

safeInit("heroLabel", renderHeroLabel);
const catalogContainer = safeInit("catalog", renderCatalog);
safeInit("themeSwitch", initThemeSwitch);
safeInit("dragScroll", () => initDragScroll(catalogContainer));
safeInit("pageReveal", initPageReveal);
safeInit("sectionReveal", initSectionReveal);
