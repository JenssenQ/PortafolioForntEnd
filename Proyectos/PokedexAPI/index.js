// Estado de la aplicación
const state = {
    currentOffset: 0,
    limit: 20,
    allPokemon: [],
    filteredPokemon: [],
    currentFilter: ''
};

// Elementos del DOM
const elements = {
    pokemonGrid: document.getElementById('pokemonGrid'),
    searchInput: document.getElementById('searchInput'),
    searchButton: document.getElementById('searchButton'),
    typeFilter: document.getElementById('typeFilter'),
    loadMoreButton: document.getElementById('loadMoreButton'),
    loading: document.getElementById('loading'),
    errorMessage: document.getElementById('errorMessage'),
    themeToggle: document.getElementById('themeToggle'),
    modal: document.getElementById('pokemonModal'),
    modalBody: document.getElementById('modalBody'),
    modalClose: document.getElementById('modalClose')
};

// Inicializar tema
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
}

// Toggle tema
elements.themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
});

// Mostrar loading
function showLoading() {
    elements.loading.classList.add('active');
}

// Ocultar loading
function hideLoading() {
    elements.loading.classList.remove('active');
}

// Mostrar error
function showError(message) {
    elements.errorMessage.textContent = message;
    elements.errorMessage.classList.add('active');
    setTimeout(() => {
        elements.errorMessage.classList.remove('active');
    }, 5000);
}

// Traducir nombres de estadísticas
function translateStat(statName) {
    const translations = {
        'hp': 'PS',
        'attack': 'Ataque',
        'defense': 'Defensa',
        'special-attack': 'Ataque Esp.',
        'special-defense': 'Defensa Esp.',
        'speed': 'Velocidad'
    };
    return translations[statName] || statName;
}

// Obtener lista de Pokémon
async function fetchPokemonList(offset = 0, limit = 20) {
    try {
        showLoading();
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon?offset=${offset}&limit=${limit}`);
        
        if (!response.ok) {
            throw new Error('Error al cargar los Pokémon');
        }
        
        const data = await response.json();
        
        // Obtener detalles de cada Pokémon
        const pokemonPromises = data.results.map(pokemon => fetchPokemonDetails(pokemon.url));
        const pokemonDetails = await Promise.all(pokemonPromises);
        
        return pokemonDetails;
    } catch (error) {
        showError('Error al cargar los Pokémon. Por favor, intenta nuevamente.');
        console.error('Error:', error);
        return [];
    } finally {
        hideLoading();
    }
}

// Obtener detalles de un Pokémon
async function fetchPokemonDetails(url) {
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error('Error al cargar detalles del Pokémon');
        }
        return await response.json();
    } catch (error) {
        console.error('Error:', error);
        return null;
    }
}

// Buscar Pokémon por nombre o número
async function searchPokemon(query) {
    if (!query) {
        return;
    }
    
    try {
        showLoading();
        const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${query.toLowerCase()}`);
        
        if (!response.ok) {
            throw new Error('Pokémon no encontrado');
        }
        
        const pokemon = await response.json();
        elements.pokemonGrid.innerHTML = '';
        renderPokemonCard(pokemon);
    } catch (error) {
        showError('Pokémon no encontrado. Intenta con otro nombre o número.');
        console.error('Error:', error);
    } finally {
        hideLoading();
    }
}

// Renderizar tarjeta de Pokémon
function renderPokemonCard(pokemon) {
    if (!pokemon) return;
    
    const card = document.createElement('div');
    card.className = 'pokemon-card';
    card.onclick = () => showPokemonDetail(pokemon);
    
    const imageUrl = pokemon.sprites.other['official-artwork'].front_default || 
                     pokemon.sprites.front_default || 
                     'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/0.png';
    
    card.innerHTML = `
        <div class="pokemon-image-container">
            <img src="${imageUrl}" alt="${pokemon.name}" class="pokemon-image">
        </div>
        <p class="pokemon-number">#${String(pokemon.id).padStart(3, '0')}</p>
        <h3 class="pokemon-name">${pokemon.name}</h3>
        <div class="pokemon-types">
            ${pokemon.types.map(type => 
                `<span class="type-badge type-${type.type.name}">${type.type.name}</span>`
            ).join('')}
        </div>
    `;
    
    elements.pokemonGrid.appendChild(card);
}

// Renderizar lista de Pokémon
function renderPokemonList(pokemonList) {
    pokemonList.forEach(pokemon => {
        if (pokemon) {
            renderPokemonCard(pokemon);
        }
    });
}

// Mostrar detalles del Pokémon en modal
function showPokemonDetail(pokemon) {
    const imageUrl = pokemon.sprites.other['official-artwork'].front_default || 
                     pokemon.sprites.front_default;
    
    const abilities = pokemon.abilities.map(a => a.ability.name).join(', ');
    
    elements.modalBody.innerHTML = `
        <div class="modal-header">
            <img src="${imageUrl}" alt="${pokemon.name}" class="modal-pokemon-image">
            <h2 class="modal-pokemon-name">${pokemon.name}</h2>
            <p class="pokemon-number">#${String(pokemon.id).padStart(3, '0')}</p>
            <div class="pokemon-types">
                ${pokemon.types.map(type => 
                    `<span class="type-badge type-${type.type.name}">${type.type.name}</span>`
                ).join('')}
            </div>
        </div>
        
        <div class="modal-info">
            <p><strong>Altura:</strong> ${pokemon.height / 10} m</p>
            <p><strong>Peso:</strong> ${pokemon.weight / 10} kg</p>
            <p><strong>Habilidades:</strong> ${abilities}</p>
        </div>
        
        <div class="modal-stats">
            <h3>Estadísticas Base</h3>
            ${pokemon.stats.map(stat => `
                <div class="stat-row">
                    <span class="stat-name">${translateStat(stat.stat.name)}</span>
                    <div class="stat-bar-container">
                        <div class="stat-bar" style="width: ${(stat.base_stat / 255) * 100}%"></div>
                    </div>
                    <span class="stat-value">${stat.base_stat}</span>
                </div>
            `).join('')}
        </div>
    `;
    
    elements.modal.classList.add('active');
}

// Cerrar modal
function closeModal() {
    elements.modal.classList.remove('active');
}

elements.modalClose.addEventListener('click', closeModal);
elements.modal.addEventListener('click', (e) => {
    if (e.target === elements.modal) {
        closeModal();
    }
});

// Filtrar por tipo
function filterByType(type) {
    if (!type) {
        elements.pokemonGrid.innerHTML = '';
        renderPokemonList(state.allPokemon);
        return;
    }
    
    const filtered = state.allPokemon.filter(pokemon => 
        pokemon && pokemon.types.some(t => t.type.name === type)
    );
    
    elements.pokemonGrid.innerHTML = '';
    renderPokemonList(filtered);
}

// Event Listeners
elements.searchButton.addEventListener('click', () => {
    const query = elements.searchInput.value.trim();
    if (query) {
        searchPokemon(query);
    } else {
        loadInitialPokemon();
    }
});

elements.searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const query = elements.searchInput.value.trim();
        if (query) {
            searchPokemon(query);
        } else {
            loadInitialPokemon();
        }
    }
});

elements.typeFilter.addEventListener('change', (e) => {
    state.currentFilter = e.target.value;
    filterByType(state.currentFilter);
});

elements.loadMoreButton.addEventListener('click', async () => {
    state.currentOffset += state.limit;
    const newPokemon = await fetchPokemonList(state.currentOffset, state.limit);
    state.allPokemon = [...state.allPokemon, ...newPokemon];
    
    if (state.currentFilter) {
        filterByType(state.currentFilter);
    } else {
        renderPokemonList(newPokemon);
    }
});

// Cargar Pokémon iniciales
async function loadInitialPokemon() {
    elements.pokemonGrid.innerHTML = '';
    state.currentOffset = 0;
    const pokemon = await fetchPokemonList(0, state.limit);
    state.allPokemon = pokemon;
    renderPokemonList(pokemon);
}

// Inicializar aplicación
function init() {
    initTheme();
    loadInitialPokemon();
}

// Iniciar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}