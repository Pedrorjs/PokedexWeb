const listEl = document.getElementById("pokemonList");
const statusEl = document.getElementById("status");

let offset = 0;
const limit = 20;
let showingFavorites = false;
const typeColors = {
    fire: "#f08030",
    water: "#6890f0",
    grass: "#78c850",
    electric: "#f8d030",
    psychic: "#f85888",
    ice: "#98d8d8",
    dragon: "#7038f8",
    dark: "#705848",
    fairy: "#ee99ac"
};

// FAVORITOS
function getFavorites() {
    return JSON.parse(localStorage.getItem("favorites")) || [];
}

function toggleFavorite(name) {
    let favs = getFavorites();

    if (favs.includes(name)) {
        favs = favs.filter(f => f !== name);
    } else {
        favs.push(name);
    }

    localStorage.setItem("favorites", JSON.stringify(favs));
    loadPokemons();
}

// LISTAR
async function loadPokemons() {
    statusEl.innerText = "Carregando...";
    listEl.innerHTML = "";

    try {
        if (showingFavorites) {
            const favs = getFavorites();
            if (favs.length === 0) {
                statusEl.innerText = "Nenhum favorito.";
                return;
            }

            for (let name of favs) {
                const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
                const data = await res.json();
                createCard(data);
            }

        } else {
            const res = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`);
            const data = await res.json();

            for (let p of data.results) {
                const res2 = await fetch(p.url);
                const poke = await res2.json();
                createCard(poke);
            }
        }

        statusEl.innerText = "";

    } catch (err) {
        statusEl.innerText = "Erro ao carregar.";
    }
}

// CARD
function createCard(pokemon) {
    const card = document.createElement("div");
    card.className = "card";

    const favs = getFavorites();
    const isFav = favs.includes(pokemon.name);

    const type = pokemon.types[0].type.name;
    card.style.background = typeColors[type] || "#fff";
    card.style.color = "#fff";

    card.innerHTML = `
    <img src="${pokemon.sprites.front_default}" />
    <h3>${pokemon.name}</h3>
    <button>${isFav ? "★" : "☆"}</button>
  `;

    card.onclick = () => showDetails(pokemon);

    card.querySelector("button").onclick = (e) => {
        e.stopPropagation();
        toggleFavorite(pokemon.name);
    };

    listEl.appendChild(card);
}

// DETALHES
function showDetails(pokemon) {
    const modal = document.getElementById("modal");
    const details = document.getElementById("details");

    details.innerHTML = `
    <h2>${pokemon.name}</h2>
    <img src="${pokemon.sprites.front_default}" />
    <p>ID: ${pokemon.id}</p>
    <p>Tipo: ${pokemon.types.map(t => t.type.name).join(", ")}</p>
    <p>Altura: ${pokemon.height}</p>
    <p>Peso: ${pokemon.weight}</p>
  `;

    modal.classList.remove("hidden");
}

// FECHAR MODAL
document.getElementById("close").onclick = () => {
    document.getElementById("modal").classList.add("hidden");
};

// PAGINAÇÃO
document.getElementById("next").onclick = () => {
    offset += limit;
    showingFavorites = false;
    loadPokemons();
};

document.getElementById("prev").onclick = () => {
    if (offset >= limit) offset -= limit;
    showingFavorites = false;
    loadPokemons();
};

// BUSCA
document.getElementById("search").addEventListener("keypress", async (e) => {
    if (e.key === "Enter") {
        const value = e.target.value.toLowerCase();

        if (!value) return;

        statusEl.innerText = "Carregando...";
        listEl.innerHTML = "";

        try {
            const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${value}`);
            const data = await res.json();

            createCard(data);
            statusEl.innerText = "";

        } catch {
            statusEl.innerText = "Pokémon não encontrado.";
        }
    }
});

// FAVORITOS VIEW
document.getElementById("btnFavoritos").onclick = () => {
    showingFavorites = true;
    loadPokemons();
};

// INICIAL
loadPokemons();