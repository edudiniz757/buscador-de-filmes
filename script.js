const input = document.getElementById("input");
const botao = document.getElementById("botao");
const resultado = document.getElementById("resultado");

botao.addEventListener("click", () => {
  const filme = input.value;
  buscarfilme(filme);
});

const ultimaBusca = localStorage.getItem("ultimaBusca");
if (ultimaBusca) {
  buscarfilme(ultimaBusca, true);
}

async function buscarfilme(filme, silencioso = false) {
  if (!silencioso) {
    resultado.innerHTML = `<p>🔍 Buscando...</p>`;
    botao.disabled = true;
    botao.textContent = "Buscando...";
  }

  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, 2000);

  try {
    const resposta = await fetch(
      `https://www.omdbapi.com/?t=${filme}&apikey=ea5feb5f`,
      { signal: controller.signal },
    );
    clearTimeout(timer);

    if (!resposta.ok) {
      throw new Error("Erro na requisição");
    }
    const dados = await resposta.json();
    if (dados.Response === "False") {
      resultado.innerHTML = `<p>Filme não encontrado</p>`;
      botao.disabled = false;
      botao.textContent = "Buscar";
      return;
    }

    const { Title, Year, Poster, Plot } = dados;

    let sinopse;
    if (Plot === "N/A") {
      sinopse = "Sinopse não disponível";
    } else {
      sinopse = Plot;
    }
    resultado.innerHTML = `
            <h2>${Title} (${Year})</h2>
            <img src="${Poster}" alt="${Title}" />
            <p>Sinopse: ${sinopse}</p>
          `;

    localStorage.setItem("ultimaBusca", filme);
    botao.disabled = false;
    botao.textContent = "Buscar";
  } catch (error) {
    clearTimeout(timer);

    if (error.name === "AbortError") {
      resultado.innerHTML = `<p>⏱️ A busca demorou demais. Tente novamente.</p>`;
    } else {
      resultado.innerHTML = `<p>Ocorreu um erro: ${error.message}</p>`;
    }
    botao.disabled = false;
    botao.textContent = "Buscar";
  }
}
