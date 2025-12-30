const tablero = document.getElementById("tablero");
const resultado = document.getElementById("resultado");
const botonDado = document.getElementById("dado");
const numJugadoresSelect = document.getElementById("numJugadores");
const configJugadoresDiv = document.getElementById("configJugadores");
const iniciarBtn = document.getElementById("iniciar");
const marcadorLista = document.getElementById("listaMarcador");
const nuevaPartidaBtn = document.getElementById("nuevaPartida");

// Casillas especiales
const especiales = {
  3: 13, 5: 15, 20: 30, 28: 38, 36: 46, 45: 55, 52: 62, 61: 71, 71: 81,
  11: 1, 17: 7, 27: 17, 35: 25, 49: 39, 56: 46, 62: 52, 73: 63, 84: 74, 97: 87
};

// Crear tablero con imágenes
for (let i = 100; i >= 1; i--) {
  const casilla = document.createElement("div");
  casilla.classList.add("casilla");
  casilla.id = "casilla-" + i;

  const numero = document.createElement("span");
  numero.textContent = i;
  numero.style.position = "absolute";
  numero.style.top = "2px";
  numero.style.left = "2px";
  numero.style.fontSize = "10px";
  casilla.appendChild(numero);

  if (especiales[i]) {
    const img = document.createElement("img");
    img.src = especiales[i] > i ? "imagenes/escalera.png" : "imagenes/serpiente.png";
    img.classList.add("icono-especial");
    casilla.appendChild(img);
  }

  tablero.appendChild(casilla);
}

// Variables de juego
let jugadores = [];
let posiciones = [];
let turno = 0;

// Generar inputs de jugadores según número elegido
function generarInputs(num) {
  configJugadoresDiv.innerHTML = "";
  for (let i = 0; i < num; i++) {
    const div = document.createElement("div");
    div.innerHTML = `
      <label>Nombre Jugador ${i+1}:
        <input type="text" id="nombreJugador${i+1}" value="Jugador ${i+1}">
      </label>
      <label>Color:
        <input type="color" id="colorJugador${i+1}" value="${["#1e90ff","#ff4500","#32cd32","#ff69b4"][i]}">
      </label>
    `;
    configJugadoresDiv.appendChild(div);
  }
}

// Inicializar con 4 jugadores por defecto
generarInputs(4);

// Cambiar número de jugadores
numJugadoresSelect.addEventListener("change", () => {
  generarInputs(parseInt(numJugadoresSelect.value));
});

// Iniciar partida
iniciarBtn.addEventListener("click", () => {
  jugadores = [];
  posiciones = [];
  marcadorLista.innerHTML = "";

  const num = parseInt(numJugadoresSelect.value);

  for (let i = 0; i < num; i++) {
    const nombre = document.getElementById("nombreJugador" + (i+1)).value;
    const color = document.getElementById("colorJugador" + (i+1)).value;

    const ficha = document.createElement("div");
    ficha.classList.add("jugador", `pos${i+1}`);
    ficha.style.backgroundColor = color;
    document.getElementById("casilla-1").appendChild(ficha);

    jugadores.push({ nombre, color, ficha });
    posiciones.push(1); // 👈 inicializa en casilla 1
  }

  turno = 0;
  actualizarMarcador();
  botonDado.disabled = false;
  iniciarBtn.disabled = true;
  numJugadoresSelect.disabled = true;
  configJugadoresDiv.querySelectorAll("input").forEach(inp => inp.disabled = true);
});

// Actualizar marcador con medallas
function actualizarMarcador() {
  const jugadoresInfo = jugadores.map((j, i) => ({
    nombre: j.nombre,
    color: j.color,
    posicion: posiciones[i]
  }));

  jugadoresInfo.sort((a, b) => b.posicion - a.posicion);

  marcadorLista.innerHTML = "";
  for (let i = 0; i < jugadoresInfo.length; i++) {
    let medalla = "";
    if (i === 0) medalla = "🥇";
    else if (i === 1) medalla = "🥈";
    else if (i === 2) medalla = "🥉";

    const li = document.createElement("li");
    li.innerHTML = `
      ${medalla} <span class="icono-color" style="background:${jugadoresInfo[i].color}"></span>
      ${jugadoresInfo[i].nombre} – Casilla ${jugadoresInfo[i].posicion}
    `;
    marcadorLista.appendChild(li);
  }
}

// Mover ficha con animación rebote
function moverFicha(pasos, jugador, posicion, callback) {
  botonDado.disabled = true;
  let destino = posicion + pasos;
  if (destino > 100) destino = 100;
  let pasoActual = 0;

  function moverPaso() {
    if (pasoActual < pasos) {
      posicion++;
      if (posicion > 100) posicion = 100;

      const casillaDestino = document.getElementById("casilla-" + posicion);
      casillaDestino.appendChild(jugador.ficha);

      jugador.ficha.style.animation = "rebote 0.4s ease";
      setTimeout(() => {
        jugador.ficha.style.animation = "";
        pasoActual++;
        moverPaso();
      }, 450);
    } else {
      if (especiales[posicion]) {
        posicion = especiales[posicion];
        const casillaFinal = document.getElementById("casilla-" + posicion);
        casillaFinal.appendChild(jugador.ficha);

        jugador.ficha.style.animation = "rebote 0.4s ease";
        setTimeout(() => {
          jugador.ficha.style.animation = "";
          botonDado.disabled = false;
          if (callback) callback(posicion);
        }, 450);
      } else {
        botonDado.disabled = false;
        if (callback) callback(posicion);
      }
    }
  }

  moverPaso();
}

// Evento dado
botonDado.addEventListener("click", () => {
  const dado = Math.floor(Math.random() * 6) + 1;
  resultado.textContent = "🎲 Sacaste un " + dado;

  const jugadorActual = jugadores[turno];
  moverFicha(dado, jugadorActual, posiciones[turno], (nuevaPos) => {
    posiciones[turno] = nuevaPos;
    actualizarMarcador();

    if (posiciones[turno] >= 100) {
      resultado.textContent = `🏆 ¡${jugadorActual.nombre} ganó!`;
      jugadorActual.ficha.classList.add("victoria");
      botonDado.disabled = true;
      return;
    }

    turno = (turno + 1) % jugadores.length;
    resultado.textContent += ` | Turno de ${jugadores[turno].nombre}`;
  });
});

// Nueva partida
nuevaPartidaBtn.addEventListener("click", () => {
  // Quitar fichas del tablero
  document.querySelectorAll(".jugador").forEach(f => f.remove());

  // Resetear variables
  jugadores = [];
  posiciones = [];
  turno = 0;

  // Limpiar marcador y resultado
  marcadorLista.innerHTML = "";
  resultado.textContent = "";

  // Rehabilitar controles
  iniciarBtn.disabled = false;
  numJugadoresSelect.disabled = false;
  configJugadoresDiv.querySelectorAll("input").forEach(inp => inp.disabled = false);
  botonDado.disabled = true;

  // Regenerar inputs según número actual
  generarInputs(parseInt(numJugadoresSelect.value));
});