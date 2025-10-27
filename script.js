async function PesquisarPokemon() {
    const nomeInput = document.getElementById("btnPokemon");
    const nome = nomeInput.value.trim().toLowerCase();
    const nomeEl = document.getElementById("NomePokemon");
    const numeroEl = document.getElementById("NumeroPokemon");
    const tipoEl = document.getElementById("TipoPokemon");
    const fotoEl = document.getElementById("FotoPokemon");

    // Limpa conteúdo antes da busca
    nomeEl.textContent = "";
    numeroEl.textContent = "";
    tipoEl.textContent = "";
    fotoEl.innerHTML = "";

    if (!nome) {
        nomeEl.textContent = "⚠️ Digite o nome de um Pokémon!";
        return;
    }

    try {
        const resposta = await fetch(`https://pokeapi.co/api/v2/pokemon/${nome}`);
        if (!resposta.ok) throw new Error("Pokémon não encontrado!");
        const dados = await resposta.json();

        nomeEl.textContent = `Nome: ${dados.name.toUpperCase()}`;
        numeroEl.textContent = `Número: #${dados.id}`;
        tipoEl.textContent = `Tipo: ${dados.types.map(t => t.type.name).join(", ")}`;

        const imagem =
            dados.sprites?.other?.["official-artwork"]?.front_default ||
            dados.sprites?.other?.["home"]?.front_default ||
            dados.sprites?.other?.["dream_world"]?.front_default ||
            dados.sprites?.front_default ||
            "./assets/not-found.png";

        const fallback = "./assets/not-found.png";
        const imgEl = criarImgComFallback(imagem, fallback, dados.name);

        fotoEl.innerHTML = "<p>Carregando imagem...</p>";
        fotoEl.appendChild(imgEl);

        await imgEl._setSrcAndAwait(imagem);

        const carregando = fotoEl.querySelector("p");
        if (carregando) carregando.remove();

    } catch (erro) {
        nomeEl.textContent = "❌ Pokémon não encontrado!";
    }
}

// Cria uma <img> com fallback
function criarImgComFallback(url, fallbackUrl, alt = "") {
    const img = document.createElement("img");
    img.alt = alt || "Pokémon";
    img.title = alt || "";

    img.addEventListener("error", () => {
        if (img.src !== fallbackUrl) img.src = fallbackUrl;
    });

    img.addEventListener("load", () => {
        if (img.naturalWidth === 0 || img.naturalHeight === 0) img.src = fallbackUrl;
    });

    async function setSrcAndAwait(u) {
        img.src = u;
        try {
            if (img.decode) await img.decode();
        } catch { /* ignora erro, 'error' já trata */ }
    }

    img._setSrcAndAwait = setSrcAndAwait;
    return img;
}

// Permite pressionar ENTER para pesquisar
document.getElementById("btnPokemon").addEventListener("keypress", e => {
    if (e.key === "Enter") PesquisarPokemon();
});
