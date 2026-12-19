// ============================ REELIX MOVIE EXPLORER =========================================//
const API_KEYS = [
    "41bc7a9e",       // Key 1 (active key)
    "b0927654",       // Key 2 will activate when key 1 expires
    "63620e54",        // Key 3 will activate when key 2 expires
    "b238fb83"
];
let currentKeyIndex = 0;

const BASE_URL = "https://www.omdbapi.com/";
const FALLBACK_POSTER = "https://placehold.co/300x450/222222/ffffff?text=No+Poster";

// =====================================
// API CACHE SETTINGS (24 HOURS)
// =====================================
const CACHE_PREFIX = "reelix_cache_v1_";
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours
let lastApiError = "";

function getCachedData(key) {
    try {
        const raw = localStorage.getItem(CACHE_PREFIX + key);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || Date.now() > parsed.expiry) {
            localStorage.removeItem(CACHE_PREFIX + key);
            return null;
        }
        return parsed.data;
    } catch {
        return null;
    }
}

function setCachedData(key, data) {
    try {
        localStorage.setItem(
            CACHE_PREFIX + key,
            JSON.stringify({
                data,
                expiry: Date.now() + CACHE_TTL
            })
        );
    } catch {
        // Storage full hone par silently skip
    }
}

async function fetchFromOMDb(params) {
    const validKeys = API_KEYS.filter(k => k && !k.includes("KEY_"));
    if (validKeys.length === 0) {
        lastApiError = "No valid API key configured.";
        return null;
    }

    for (let attempt = 0; attempt < validKeys.length; attempt++) {
        const keyIdx = (currentKeyIndex + attempt) % validKeys.length;
        const apiKey = validKeys[keyIdx];
        const url = `${BASE_URL}?apikey=${encodeURIComponent(apiKey)}&${params}`;

        try {
            const response = await fetch(url);
            const data = await response.json();

            if (data.Response === "False" && data.Error) {
                const errLower = data.Error.toLowerCase();
                if (errLower.includes("limit") || errLower.includes("invalid api key")) {
                    lastApiError = data.Error;
                    continue;
                }
            }

            currentKeyIndex = keyIdx;
            return data;
        } catch (error) {
            console.error("OMDb fetch error:", error);
            lastApiError = "Network error — please check your internet connection.";
            return null;
        }
    }

    return { Response: "False", Error: lastApiError || "Request limit reached!" };
}

// =====================================
// CURATED GLOBAL MOVIE LISTS
// =====================================
const TRENDING_WORLDWIDE = [
    "Dune: Part Two",
    "Oppenheimer",
    "Deadpool & Wolverine",
    "Inside Out 2",
    "Godzilla x Kong: The New Empire",
    "Jawan",
    "Parasite",
    "John Wick: Chapter 4",
    "Spider-Man: Across the Spider-Verse",
    "Barbie"
];

const POPULAR_MOVIES = [
    "The Shawshank Redemption",
    "The Godfather",
    "The Dark Knight",
    "3 Idiots",
    "Inception",
    "Interstellar",
    "Spirited Away",
    "Train to Busan",
    "Gladiator",
    "Titanic"
];

const CATEGORY_MOVIES = {
    "Sci-Fi": [
        "Interstellar", "Inception", "Dune", "The Matrix", "Blade Runner 2049",
        "Arrival", "Avatar", "Gravity", "Ex Machina", "Edge of Tomorrow"
    ],
    "Drama": [
        "The Shawshank Redemption", "Parasite", "Forrest Gump", "Taare Zameen Par", "The Pursuit of Happyness",
        "Whiplash", "Schindler's List", "A Separation", "Joker", "Oppenheimer"
    ],
    "Horror": [
        "The Conjuring", "Train to Busan", "Hereditary", "Get Out", "Tumbbad",
        "It", "A Quiet Place", "Insidious", "The Shining", "The Ring"
    ],
    "Comedy": [
        "3 Idiots", "The Hangover", "Superbad", "PK", "The Grand Budapest Hotel",
        "Free Guy", "Deadpool", "Shaun of the Dead", "Hera Pheri", "Knives Out"
    ],
    "Romance": [
        "Titanic", "La La Land", "The Notebook", "Your Name", "Pride & Prejudice",
        "Dilwale Dulhania Le Jayenge", "Before Sunrise", "Eternal Sunshine of the Spotless Mind", "Me Before You", "About Time"
    ],
    "Action": [
        "Mad Max: Fury Road", "John Wick", "The Dark Knight", "RRR", "Top Gun: Maverick",
        "Mission: Impossible - Fallout", "The Raid", "Gladiator", "Pathaan", "Extraction"
    ]
};

// =====================================
// CINEMATIC HERO SLIDER
// =====================================
const SLIDE_DURATION = 6000;

const HERO_SLIDES = [
    {
        tag: "#1 FEATURED MOVIE",
        imdbID: "tt1375666",
        title: "INCEPTION",
        year: "2010",
        runtime: "2h 28m",
        genre: "Sci-Fi",
        description: "A skilled thief who steals secrets through dreams is given a chance to erase his past by planting an idea into someone's mind.",
        image: "background image.jpeg",
        poster: "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_SX300.jpg"
    },
    {
        tag: "#2 FEATURED MOVIE",
        imdbID: "tt0816692",
        title: "INTERSTELLAR",
        year: "2014",
        runtime: "2h 49m",
        genre: "Sci-Fi / Drama",
        description: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
        image: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1600&q=80",
        poster: "https://m.media-amazon.com/images/M/MV5BYzdjMDAxZGItMjI2My00ODA1LTlkNzItOWFjMDU5ZDJlYWY3XkEyXkFqcGc@._V1_SX300.jpg"
    },
    {
        tag: "#3 FEATURED MOVIE",
        imdbID: "tt0468569",
        title: "THE DARK KNIGHT",
        year: "2008",
        runtime: "2h 32m",
        genre: "Action / Crime",
        description: "When the menace known as the Joker wreaks havoc on Gotham, Batman must face one of the greatest psychological tests of his life.",
        image: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1600&q=80",
        poster: "https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_SX300.jpg"
    },
    {
        tag: "#4 FEATURED MOVIE",
        imdbID: "tt15239678",
        title: "DUNE: PART TWO",
        year: "2024",
        runtime: "2h 46m",
        genre: "Sci-Fi / Adventure",
        description: "Paul Atreides unites with the Fremen while on a warpath of revenge against the conspirators who destroyed his family.",
        image: "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1600&q=80",
        poster: FALLBACK_POSTER
    }
];

let currentHeroIndex = 0;
let heroTimer = null;
let heroPaused = false;
let heroRemaining = SLIDE_DURATION;
let heroSlideStart = Date.now();

const heroSection = document.getElementById("home");
const heroBgLayersContainer = document.getElementById("hero-bg-layers");
const heroContent = document.getElementById("hero-content");
const heroTag = document.getElementById("hero-tag");
const heroTitle = document.getElementById("hero-title");
const heroYear = document.getElementById("hero-year");
const heroRuntime = document.getElementById("hero-runtime");
const heroGenre = document.getElementById("hero-genre");
const heroDescription = document.getElementById("hero-description");
const heroCounter = document.getElementById("hero-counter");
const heroDotsContainer = document.getElementById("hero-dots");
const heroListBtn = document.getElementById("hero-list-btn");
const heroPrevBtn = document.getElementById("hero-prev");
const heroNextBtn = document.getElementById("hero-next");

function initHeroSlider() {
    heroBgLayersContainer.innerHTML = HERO_SLIDES.map((slide, idx) => `
        <div class="hero-bg-layer ${idx === 0 ? "active" : ""}" style="background-image: url('${slide.image}');"></div>
    `).join("");

    heroDotsContainer.innerHTML = HERO_SLIDES.map((_, idx) => `
        <button class="hero-dot ${idx === 0 ? "active" : ""}" data-index="${idx}" aria-label="Show featured movie ${idx + 1}">
            <span class="dot-fill"></span>
        </button>
    `).join("");

    heroDotsContainer.querySelectorAll(".hero-dot").forEach(dot => {
        dot.addEventListener("click", () => {
            showHeroSlide(Number(dot.dataset.index));
        });
    });

    heroPrevBtn.addEventListener("click", () => {
        showHeroSlide(currentHeroIndex - 1);
    });

    heroNextBtn.addEventListener("click", () => {
        showHeroSlide(currentHeroIndex + 1);
    });

    heroSection.addEventListener("mouseenter", () => {
        if (heroPaused) return;
        heroPaused = true;
        heroSection.classList.add("is-paused");
        clearTimeout(heroTimer);
        heroRemaining -= Date.now() - heroSlideStart;
        if (heroRemaining < 500) heroRemaining = 500;
    });

    heroSection.addEventListener("mouseleave", () => {
        if (!heroPaused) return;
        heroPaused = false;
        heroSection.classList.remove("is-paused");
        heroSlideStart = Date.now();
        heroTimer = setTimeout(() => {
            showHeroSlide(currentHeroIndex + 1);
        }, heroRemaining);
    });

    updateHeroListButton();
    scheduleNextSlide();
}

function updateHeroListButton() {
    const slide = HERO_SLIDES[currentHeroIndex];
    const saved = isInMyList(slide.imdbID);
    heroListBtn.classList.toggle("added", saved);
    heroListBtn.innerHTML = `
        <i class="fa-solid ${saved ? "fa-check" : "fa-plus"}"></i>
        <span>${saved ? "In My List" : "My List"}</span>
    `;
}

function restartDotAnimation() {
    const dots = heroDotsContainer.querySelectorAll(".hero-dot");
    dots.forEach((dot, idx) => {
        dot.classList.remove("active");
        const fill = dot.querySelector(".dot-fill");
        if (fill) {
            fill.style.animation = "none";
            void fill.offsetWidth;
            fill.style.animation = "";
        }
        if (idx === currentHeroIndex) {
            dot.classList.add("active");
        }
    });
}

function scheduleNextSlide() {
    clearTimeout(heroTimer);
    heroRemaining = SLIDE_DURATION;
    heroSlideStart = Date.now();
    if (!heroPaused) {
        heroTimer = setTimeout(() => {
            showHeroSlide(currentHeroIndex + 1);
        }, heroRemaining);
    }
}

function showHeroSlide(index) {
    currentHeroIndex = (index + HERO_SLIDES.length) % HERO_SLIDES.length;
    const slide = HERO_SLIDES[currentHeroIndex];

    const layers = heroBgLayersContainer.querySelectorAll(".hero-bg-layer");
    layers.forEach((layer, idx) => {
        layer.classList.toggle("active", idx === currentHeroIndex);
    });

    heroCounter.textContent = `${String(currentHeroIndex + 1).padStart(2, "0")} / ${String(HERO_SLIDES.length).padStart(2, "0")}`;
    restartDotAnimation();

    heroContent.classList.add("is-switching");
    setTimeout(() => {
        heroTag.textContent = slide.tag;
        heroTitle.textContent = slide.title;
        heroYear.textContent = slide.year;
        heroRuntime.textContent = slide.runtime;
        heroGenre.textContent = slide.genre;
        heroDescription.textContent = slide.description;
        updateHeroListButton();
        heroContent.classList.remove("is-switching");
    }, 180);

    scheduleNextSlide();
}

// =====================================
// FETCH HELPERS (OMDb API + CACHE + ROTATION)
// =====================================
async function fetchMovieByTitle(title) {
    const cacheKey = `title_${title.toLowerCase().trim()}`;
    const cached = getCachedData(cacheKey);
    if (cached) return cached;

    const data = await fetchFromOMDb(`t=${encodeURIComponent(title)}`);
    if (data && data.Response === "True") {
        setCachedData(cacheKey, data);
        return data;
    }
    return null;
}

async function fetchMovies(searchTerm) {
    lastApiError = "";
    const cacheKey = `search_${searchTerm.toLowerCase().trim()}`;
    const cached = getCachedData(cacheKey);
    if (cached) return cached;

    const [searchRes, exactRes] = await Promise.all([
        fetchFromOMDb(`s=${encodeURIComponent(searchTerm)}`),
        fetchFromOMDb(`t=${encodeURIComponent(searchTerm)}`)
    ]);

    const combined = [];
    const seenIDs = new Set();

    if (exactRes && exactRes.Response === "True" && exactRes.imdbID) {
        seenIDs.add(exactRes.imdbID);
        combined.push({
            imdbID: exactRes.imdbID,
            Title: exactRes.Title,
            Year: exactRes.Year,
            Poster: exactRes.Poster
        });
    }

    if (searchRes && searchRes.Response === "True" && Array.isArray(searchRes.Search)) {
        searchRes.Search.forEach(movie => {
            if (movie.imdbID && !seenIDs.has(movie.imdbID)) {
                seenIDs.add(movie.imdbID);
                combined.push(movie);
            }
        });
    }

    if (combined.length > 0) {
        setCachedData(cacheKey, combined);
    }

    return combined;
}

async function fetchMoviesByTitles(titleList) {
    const results = await Promise.all(titleList.map(title => fetchMovieByTitle(title)));
    return results.filter(Boolean);
}

// =====================================
// SMART SPELL-CHECK & FUZZY MATCHING
// =====================================
function levenshteinDistance(a, b) {
    const dp = Array.from({ length: a.length + 1 }, () => []);
    for (let i = 0; i <= a.length; i++) dp[i][0] = i;
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;

    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            dp[i][j] = Math.min(
                dp[i - 1][j] + 1,
                dp[i][j - 1] + 1,
                dp[i - 1][j - 1] + cost
            );
        }
    }
    return dp[a.length][b.length];
}

function getAllKnownTitles() {
    const titles = new Set([
        ...TRENDING_WORLDWIDE,
        ...POPULAR_MOVIES,
        ...HERO_SLIDES.map(s => s.title)
    ]);
    Object.values(CATEGORY_MOVIES).forEach(list => {
        list.forEach(t => titles.add(t));
    });
    return [...titles];
}

function getLocalFuzzyMatches(query) {
    const q = query.toLowerCase().trim();
    if (q.length < 3) return [];

    return getAllKnownTitles()
        .map(title => {
            const t = title.toLowerCase();
            const fullDist = levenshteinDistance(q, t);
            const firstWord = t.split(/[:\s]+/)[0];
            const wordDist = levenshteinDistance(q, firstWord);
            const bestDist = Math.min(fullDist, wordDist);
            const maxAllowed = q.length <= 5 ? 2 : Math.floor(Math.max(q.length, firstWord.length) * 0.4);
            return { title, dist: bestDist, allowed: maxAllowed };
        })
        .filter(item => item.dist <= item.allowed)
        .sort((a, b) => a.dist - b.dist)
        .slice(0, 3)
        .map(item => item.title);
}

async function getSuggestedTitles(query) {
    const candidates = [...getLocalFuzzyMatches(query)];
    const seen = new Set(candidates.map(c => c.toLowerCase()));

    const addCandidate = (raw) => {
        if (!raw) return;
        const cleaned = raw.replace(/\s*\(.*?(film|movie|series|show|TV).*?\)\s*/gi, "").trim();
        if (cleaned && !seen.has(cleaned.toLowerCase()) && cleaned.toLowerCase() !== query.toLowerCase()) {
            seen.add(cleaned.toLowerCase());
            candidates.push(cleaned);
        }
    };

    try {
        const res = await fetch(
            `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srinfo=suggestion&srprop=&srlimit=5&format=json&origin=*`
        );
        const data = await res.json();

        if (data?.query?.searchinfo?.suggestion) {
            addCandidate(data.query.searchinfo.suggestion);
        }
        if (Array.isArray(data?.query?.search)) {
            data.query.search.forEach(item => addCandidate(item.title));
        }
    } catch {
        // Ignore suggestion lookup errors
    }

    const words = query.split(/\s+/).filter(w => w.length >= 4);
    if (words.length > 1) {
        const longest = words.sort((a, b) => b.length - a.length)[0];
        addCandidate(longest);
    }

    return candidates.slice(0, 6);
}

// =====================================
// MY LIST (LOCAL STORAGE)
// =====================================
const MY_LIST_KEY = "reelix_my_list";

function getMyList() {
    try {
        return JSON.parse(localStorage.getItem(MY_LIST_KEY)) || [];
    } catch {
        return [];
    }
}

function saveMyList(list) {
    localStorage.setItem(MY_LIST_KEY, JSON.stringify(list));
}

function isInMyList(imdbID) {
    return getMyList().some(movie => movie.imdbID === imdbID);
}

function toggleMyList(movie) {
    let list = getMyList();
    if (isInMyList(movie.imdbID)) {
        list = list.filter(item => item.imdbID !== movie.imdbID);
    } else {
        list.unshift({
            imdbID: movie.imdbID,
            Title: movie.Title,
            Year: movie.Year,
            Poster: movie.Poster
        });
    }
    saveMyList(list);
    renderMyList();
    updateHeroListButton();
}

function renderMyList() {
    const list = getMyList();
    const container = document.getElementById("my-list-movies");
    if (list.length === 0) {
        container.innerHTML = `<p class="empty-message">Your list is empty. Click any movie and press "Add to My List" to save it here.</p>`;
        return;
    }
    displayMovies(list, "my-list-movies");
}

// =====================================
// CREATE MOVIE CARDS
// =====================================
function displayMovies(movies, containerId, emptyText = "No movies found.") {
    const container = document.getElementById(containerId);
    container.innerHTML = "";

    if (!movies || movies.length === 0) {
        container.innerHTML = `<p class="empty-message">${emptyText}</p>`;
        return;
    }

    movies.forEach(movie => {
        const card = document.createElement("div");
        card.classList.add("movie-card");
        card.addEventListener("click", () => {
            openMovieDetails(movie.imdbID);
        });

        const poster = document.createElement("img");
        poster.src = movie.Poster && movie.Poster !== "N/A"
            ? movie.Poster
            : FALLBACK_POSTER;
        poster.alt = movie.Title;
        poster.loading = "lazy";
        poster.onerror = () => {
            poster.onerror = null;
            poster.src = FALLBACK_POSTER;
        };

        const info = document.createElement("div");
        info.classList.add("movie-card-info");

        const title = document.createElement("h3");
        title.textContent = movie.Title;

        const year = document.createElement("p");
        year.textContent = movie.Year;

        info.appendChild(title);
        info.appendChild(year);

        card.appendChild(poster);
        card.appendChild(info);

        container.appendChild(card);
    });
}

// =====================================
// LOAD INITIAL COLLECTIONS
// =====================================
const trendingTitle = document.getElementById("trending-title");
const moviesSection = document.getElementById("movies");
const categoryCards = document.querySelectorAll(".category-card");

async function loadTrendingWorldwide(shouldScroll = false) {
    lastApiError = "";
    categoryCards.forEach(c => c.classList.remove("active"));
    trendingTitle.textContent = "Trending Worldwide (Loading...)";
    if (shouldScroll) {
        moviesSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    const trending = await fetchMoviesByTitles(TRENDING_WORLDWIDE);
    trendingTitle.textContent = "Trending Worldwide";
    displayMovies(
        trending,
        "trending-movies",
        lastApiError ? `API Error: ${lastApiError}` : "No movies found."
    );
}

async function loadPopularMovies() {
    const popular = await fetchMoviesByTitles(POPULAR_MOVIES);
    displayMovies(
        popular,
        "popular-movies",
        lastApiError ? `API Error: ${lastApiError}` : "No movies found."
    );
}

loadTrendingWorldwide(false);
loadPopularMovies();
renderMyList();
initHeroSlider();

document.getElementById("hero-info-btn").addEventListener("click", () => {
    openMovieDetails(HERO_SLIDES[currentHeroIndex].imdbID);
});
document.getElementById("hero-watch-btn").addEventListener("click", () => {
    openMovieDetails(HERO_SLIDES[currentHeroIndex].imdbID);
});
heroListBtn.addEventListener("click", async () => {
    const slide = HERO_SLIDES[currentHeroIndex];
    if (isInMyList(slide.imdbID)) {
        toggleMyList({ imdbID: slide.imdbID });
        return;
    }
    const data = await fetchMovieByTitle(slide.title);
    toggleMyList(data || {
        imdbID: slide.imdbID,
        Title: slide.title,
        Year: slide.year,
        Poster: slide.poster || FALLBACK_POSTER
    });
});

document.getElementById("nav-movies-link").addEventListener("click", () => {
    loadTrendingWorldwide(true);
});

document.getElementById("reset-trending").addEventListener("click", (e) => {
    e.preventDefault();
    loadTrendingWorldwide(true);
});

// =====================================
// CATEGORY FILTER FUNCTIONALITY
// =====================================
async function loadCategoryMovies(category) {
    const titles = CATEGORY_MOVIES[category];
    if (!titles) return;

    lastApiError = "";
    moviesSection.scrollIntoView({ behavior: "smooth", block: "start" });
    trendingTitle.textContent = `Loading ${category} Movies...`;

    const movies = await fetchMoviesByTitles(titles);
    trendingTitle.textContent = `${category} Movies Worldwide`;
    displayMovies(
        movies,
        "trending-movies",
        lastApiError ? `API Error: ${lastApiError}` : "No movies found."
    );
}

categoryCards.forEach(card => {
    card.addEventListener("click", () => {
        categoryCards.forEach(c => c.classList.remove("active"));
        card.classList.add("active");
        const category = card.dataset.category;
        loadCategoryMovies(category);
    });
});

// =====================================
// MOVIE SEARCH FUNCTIONALITY (DESKTOP + MOBILE)
// =====================================
const searchInput = document.getElementById("search-input");
const searchButton = document.getElementById("search-btn");
const mobileSearchToggle = document.getElementById("mobile-search-toggle");
const mobileSearchBar = document.getElementById("mobile-search-bar");
const mobileSearchInput = document.getElementById("mobile-search-input");
const mobileSearchButton = document.getElementById("mobile-search-btn");

async function searchMovies(rawTerm) {
    const searchTerm = (rawTerm ?? searchInput.value).trim();

    if (searchTerm === "") {
        alert("Please enter a movie or series name!");
        return;
    }

    mobileSearchBar.classList.remove("open");
    categoryCards.forEach(c => c.classList.remove("active"));
    moviesSection.scrollIntoView({ behavior: "smooth", block: "start" });
    trendingTitle.textContent = `Searching for "${searchTerm}"...`;

    let movies = await fetchMovies(searchTerm);

    if (movies.length === 0 && lastApiError) {
        trendingTitle.textContent = `Search Unavailable (${lastApiError})`;
        displayMovies(
            [],
            "trending-movies",
            `API Error: ${lastApiError}. Add a fresh OMDb key inside API_KEYS in script.js.`
        );
        return;
    }

    if (movies.length === 0) {
        const suggestions = await getSuggestedTitles(searchTerm);
        for (const suggested of suggestions) {
            movies = await fetchMovies(suggested);
            if (movies.length > 0) {
                displayMovies(movies, "trending-movies");
                trendingTitle.textContent = `Showing results for "${suggested}" (searched: "${searchTerm}")`;
                return;
            }
        }
    }

    displayMovies(movies, "trending-movies");

    if (movies.length === 0) {
        trendingTitle.textContent = `No Movies or Series Found for "${searchTerm}"`;
    } else {
        trendingTitle.textContent = `Search Results for "${searchTerm}"`;
    }
}

searchButton.addEventListener("click", () => searchMovies(searchInput.value));
searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchMovies(searchInput.value);
    }
});

mobileSearchToggle.addEventListener("click", () => {
    mobileSearchBar.classList.toggle("open");
    if (mobileSearchBar.classList.contains("open")) {
        mobileSearchInput.focus();
    }
});

mobileSearchButton.addEventListener("click", () => searchMovies(mobileSearchInput.value));
mobileSearchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        searchMovies(mobileSearchInput.value);
    }
});

// =====================================
// MOVIE DETAILS MODAL + ADD TO MY LIST
// =====================================
const movieModal = document.getElementById("movie-modal");
const closeModalBtn = document.getElementById("close-modal");

async function openMovieDetails(imdbID) {
    const modalBody = document.getElementById("modal-body");

    movieModal.style.display = "flex";
    document.body.classList.add("no-scroll");
    modalBody.innerHTML = "<p>Loading movie details...</p>";

    try {
        const cacheKey = `details_${imdbID}`;
        let movie = getCachedData(cacheKey);

        if (!movie) {
            const data = await fetchFromOMDb(`i=${imdbID}&plot=full`);
            if (!data || data.Response === "False") {
                modalBody.innerHTML = `<p>Could not load movie details${data?.Error ? `: ${data.Error}` : "."}</p>`;
                return;
            }
            movie = data;
            setCachedData(cacheKey, movie);
        }

        const poster = movie.Poster && movie.Poster !== "N/A"
            ? movie.Poster
            : FALLBACK_POSTER;

        addToRecentlyViewed(movie);
        const saved = isInMyList(movie.imdbID);

        modalBody.innerHTML = `
            <div class="modal-layout">
                <img class="modal-poster" src="${poster}" alt="${movie.Title} poster" onerror="this.onerror=null;this.src='${FALLBACK_POSTER}';">
                <div class="modal-info">
                    <h2>${movie.Title}</h2>
                    <p><strong>Year:</strong> ${movie.Year}</p>
                    <p><strong>Genre:</strong> ${movie.Genre}</p>
                    <p><strong>Runtime:</strong> ${movie.Runtime}</p>
                    <p><strong>IMDb Rating:</strong> ${movie.imdbRating}</p>
                    <p><strong>Director:</strong> ${movie.Director}</p>
                    <p><strong>Cast:</strong> ${movie.Actors}</p>
                    <p><strong>Plot:</strong> ${movie.Plot}</p>
                    <button class="modal-list-btn ${saved ? "added" : ""}" id="modal-list-btn">
                        <i class="fa-solid ${saved ? "fa-check" : "fa-plus"}"></i>
                        ${saved ? "Added to My List (Click to Remove)" : "Add to My List"}
                    </button>
                </div>
            </div>
        `;

        const listBtn = document.getElementById("modal-list-btn");
        listBtn.addEventListener("click", () => {
            toggleMyList(movie);
            const nowSaved = isInMyList(movie.imdbID);
            listBtn.classList.toggle("added", nowSaved);
            listBtn.innerHTML = `
                <i class="fa-solid ${nowSaved ? "fa-check" : "fa-plus"}"></i>
                ${nowSaved ? "Added to My List (Click to Remove)" : "Add to My List"}
            `;
        });
    } catch (error) {
        console.error("Movie details error:", error);
        modalBody.innerHTML = "<p>Something went wrong while loading movie details.</p>";
    }
}

function closeMovieModal() {
    movieModal.style.display = "none";
    if (profileModal.style.display !== "flex" && !navLinks.classList.contains("open")) {
        document.body.classList.remove("no-scroll");
    }
}

closeModalBtn.addEventListener("click", closeMovieModal);
movieModal.addEventListener("click", (event) => {
    if (event.target === movieModal) {
        closeMovieModal();
    }
});

// =====================================
// SMART EMAIL LINKS (MOBILE: mailto, DESKTOP: Gmail Web)
// =====================================
const isMobileDevice = /Android|iPhone|iPad|iPod|Opera Mini|IEMobile|WPDesktop/i.test(navigator.userAgent);

document.querySelectorAll(".email-link").forEach(link => {
    link.addEventListener("click", (e) => {
        if (!isMobileDevice) {
            e.preventDefault();
            const email = link.dataset.email;
            const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&su=${encodeURIComponent("REELIX Project Inquiry")}`;
            window.open(gmailUrl, "_blank", "noopener,noreferrer");
        }
        // Mobile par default mailto: chalega jo Gmail app seedha exact address ke saath kholega
    });
});

// =====================================
// MOBILE SLIDE-IN DRAWER MENU
// =====================================
const menuToggle = document.getElementById("menu-toggle");
const drawerClose = document.getElementById("drawer-close");
const navLinks = document.getElementById("nav-links");
const navOverlay = document.getElementById("nav-overlay");
const navLinkItems = document.querySelectorAll("#nav-links a");

function openDrawer() {
    mobileSearchBar.classList.remove("open");
    navLinks.classList.add("open");
    navOverlay.classList.add("open");
    document.body.classList.add("no-scroll");
    menuToggle.setAttribute("aria-expanded", "true");
}

function closeDrawer() {
    navLinks.classList.remove("open");
    navOverlay.classList.remove("open");
    if (movieModal.style.display !== "flex" && profileModal.style.display !== "flex") {
        document.body.classList.remove("no-scroll");
    }
    menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.addEventListener("click", openDrawer);
drawerClose.addEventListener("click", closeDrawer);
navOverlay.addEventListener("click", closeDrawer);

navLinkItems.forEach(link => {
    if (link.id === "mobile-profile-link") return;
    link.addEventListener("click", () => {
        navLinkItems.forEach(item => item.classList.remove("active"));
        link.classList.add("active");
        closeDrawer();
    });
});

// =====================================
// USER PROFILE & RECENTLY VIEWED
// =====================================
const PROFILE_KEY = "reelix_user_profile";
const RECENT_KEY = "reelix_recently_viewed";

const profileBtn = document.getElementById("profile-btn");
const mobileProfileLink = document.getElementById("mobile-profile-link");
const profileModal = document.getElementById("profile-modal");
const closeProfileModalBtn = document.getElementById("close-profile-modal");
const profileAvatarLg = document.getElementById("profile-avatar-lg");
const profileDisplayName = document.getElementById("profile-display-name");
const profileDisplayEmail = document.getElementById("profile-display-email");
const profileNameInput = document.getElementById("profile-name-input");
const profileEmailInput = document.getElementById("profile-email-input");
const profileForm = document.getElementById("profile-form");
const profileLogoutBtn = document.getElementById("profile-logout-btn");
const profileGoListBtn = document.getElementById("profile-go-list-btn");
const profileClearListBtn = document.getElementById("profile-clear-list-btn");
const statMyList = document.getElementById("stat-my-list");
const statRecent = document.getElementById("stat-recent");
const profileRecentList = document.getElementById("profile-recent-list");

function getProfile() {
    try {
        return JSON.parse(localStorage.getItem(PROFILE_KEY)) || null;
    } catch {
        return null;
    }
}

function getRecentlyViewed() {
    try {
        return JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
    } catch {
        return [];
    }
}

function addToRecentlyViewed(movie) {
    let recent = getRecentlyViewed().filter(item => item.imdbID !== movie.imdbID);
    recent.unshift({
        imdbID: movie.imdbID,
        Title: movie.Title,
        Year: movie.Year,
        Poster: movie.Poster
    });
    recent = recent.slice(0, 5);
    localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
}

function updateProfileUI() {
    const profile = getProfile();
    if (profile && profile.name) {
        const initial = profile.name.trim().charAt(0).toUpperCase();
        profileBtn.textContent = initial;
        profileAvatarLg.textContent = initial;
        profileDisplayName.textContent = profile.name;
        profileDisplayEmail.textContent = profile.email || "Saved locally in this browser";
        profileNameInput.value = profile.name;
        profileEmailInput.value = profile.email || "";
    } else {
        profileBtn.innerHTML = `<i class="fa-solid fa-user"></i>`;
        profileAvatarLg.innerHTML = `<i class="fa-solid fa-user"></i>`;
        profileDisplayName.textContent = "Guest User";
        profileDisplayEmail.textContent = "Sign in locally to personalize REELIX";
        profileNameInput.value = "";
        profileEmailInput.value = "";
    }

    const myList = getMyList();
    const recent = getRecentlyViewed();
    statMyList.textContent = myList.length;
    statRecent.textContent = recent.length;

    if (recent.length === 0) {
        profileRecentList.innerHTML = `<p class="empty-message">No recently viewed movies yet.</p>`;
    } else {
        profileRecentList.innerHTML = recent.map(movie => {
            const poster = movie.Poster && movie.Poster !== "N/A"
                ? movie.Poster
                : FALLBACK_POSTER;
            return `
                <div class="recent-item" data-id="${movie.imdbID}">
                    <img src="${poster}" alt="${movie.Title}" onerror="this.onerror=null;this.src='${FALLBACK_POSTER}';">
                    <div>
                        <h4>${movie.Title}</h4>
                        <p>${movie.Year}</p>
                    </div>
                </div>
            `;
        }).join("");

        profileRecentList.querySelectorAll(".recent-item").forEach(item => {
            item.addEventListener("click", () => {
                closeProfileModal();
                openMovieDetails(item.dataset.id);
            });
        });
    }
}

function openProfileModal() {
    closeDrawer();
    updateProfileUI();
    profileModal.style.display = "flex";
    document.body.classList.add("no-scroll");
}

function closeProfileModal() {
    profileModal.style.display = "none";
    if (movieModal.style.display !== "flex" && !navLinks.classList.contains("open")) {
        document.body.classList.remove("no-scroll");
    }
}

profileBtn.addEventListener("click", openProfileModal);

if (mobileProfileLink) {
    mobileProfileLink.addEventListener("click", (e) => {
        e.preventDefault();
        openProfileModal();
    });
}

closeProfileModalBtn.addEventListener("click", closeProfileModal);

profileModal.addEventListener("click", (event) => {
    if (event.target === profileModal) {
        closeProfileModal();
    }
});

profileForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = profileNameInput.value.trim();
    const email = profileEmailInput.value.trim();
    if (!name) return;
    localStorage.setItem(PROFILE_KEY, JSON.stringify({ name, email }));
    updateProfileUI();
});

profileLogoutBtn.addEventListener("click", () => {
    const hasData =
        getProfile() ||
        getRecentlyViewed().length > 0 ||
        getMyList().length > 0;

    if (!hasData) return;

    if (confirm("Reset profile, Recently Viewed history, and My List?")) {
        localStorage.removeItem(PROFILE_KEY);
        localStorage.removeItem(RECENT_KEY);
        saveMyList([]);
        renderMyList();
        updateHeroListButton();
        updateProfileUI();
    }
});

profileGoListBtn.addEventListener("click", () => {
    closeProfileModal();
    document.getElementById("my-list").scrollIntoView({ behavior: "smooth", block: "start" });
});

profileClearListBtn.addEventListener("click", () => {
    if (getMyList().length === 0) return;
    if (confirm("Clear all saved movies from My List?")) {
        saveMyList([]);
        renderMyList();
        updateHeroListButton();
        updateProfileUI();
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeDrawer();
        closeMovieModal();
        closeProfileModal();
        mobileSearchBar.classList.remove("open");
    }
});

updateProfileUI();
