// ================= ESTADO GLOBAL =================
let integrantes = []; // Lista de nombres
let votos = {};       // { nombre: { valor: numero, sprint: string, historia: string } }
let sprintActual = "—";
let historiaActual = "—";

// ================= HELPERS =================
const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

// ================= FUNCIONES =================

// Renderiza integrantes con sus cartas
function renderIntegrantes() {
	const container = $("#integrantes-container");
	container.innerHTML = "";

	integrantes.forEach(nombre => {
		const div = document.createElement("div");
		div.className = "integrante-card";

		const title = document.createElement("p");
		title.textContent = nombre;
		title.style.fontWeight = "bold";
		div.appendChild(title);

		// Crear cartas para cada integrante
		[1, 2, 3, 5, 8, 13, 21].forEach(val => {
			const btn = document.createElement("button");
			btn.className = "card";
			btn.textContent = val;
			btn.addEventListener("click", () => {
				votos[nombre] = {
					valor: val,
					sprint: sprintActual,
					historia: historiaActual
				};
				renderVotos();
			});
			div.appendChild(btn);
		});

		container.appendChild(div);
	});
}

// Renderiza los votos actuales
function renderVotos() {
	const ul = $("#votosList");
	ul.innerHTML = "";
	Object.entries(votos).forEach(([nombre, data]) => {
		const li = document.createElement("li");
		li.textContent = `${nombre} (${data.sprint} / ${data.historia}): ${data.valor}`;
		ul.appendChild(li);
	});
}

// Guardar Sprint e Historia activa
$("#guardarHistoria").addEventListener("click", () => {
	const sprint = $("#sprint-name").value.trim();
	const historia = $("#story-text").value.trim();
	const puntos = $("#story-points").value.trim();

	if (!sprint || !historia) {
		alert("Ingresa al menos Sprint e Historia.");
		return;
	}

	sprintActual = sprint;
	historiaActual = historia;

	$("#sprintActivo").textContent = sprintActual;
	$("#historiaActiva").textContent = historiaActual;

	const li = document.createElement("li");
	li.textContent = `🗂️ [${sprint}] ${historia}${puntos ? ` (${puntos} pts)` : ""}`;
	$("#history-list").prepend(li);

	// limpiar inputs
	$("#story-text").value = "";
	$("#story-points").value = "";
});

// Agregar nuevo integrante
$("#agregarIntegrante").addEventListener("click", () => {
	const input = $("#nuevoIntegrante");
	const nombre = input.value.trim();
	if (!nombre) return;

	if (integrantes.includes(nombre)) {
		alert("Ese integrante ya existe.");
		return;
	}

	integrantes.push(nombre);
	input.value = "";
	renderIntegrantes();
});

// Revelar estadísticas
$("#btnRevelar").addEventListener("click", () => {
	const valores = Object.values(votos).map(v => v.valor).filter(Number.isFinite);
	if (!valores.length) {
		$("#stats").textContent = "Sin votos aún.";
		return;
	}

	// Moda
	const conteo = valores.reduce((acc, v) => ((acc[v] = (acc[v] || 0) + 1), acc), {});
	let moda = valores[0], maxF = 0;
	for (const [n, f] of Object.entries(conteo)) {
		if (f > maxF) { maxF = f; moda = Number(n); }
	}

	// Mediana
	const ord = [...valores].sort((a, b) => a - b);
	const mid = Math.floor(ord.length / 2);
	const mediana = ord.length % 2 === 0 ? (ord[mid - 1] + ord[mid]) / 2 : ord[mid];

	// Rango
	const rango = Math.max(...ord) - Math.min(...ord);

	$("#stats").textContent = `Moda = ${moda}, Mediana = ${mediana}, Rango = ${rango}`;
});

// Revotar (limpiar votos)
$("#btnRevotar").addEventListener("click", () => {
	votos = {};
	renderVotos();
	$("#stats").textContent = "Sin votos aún.";
});

// Exportar CSV
$("#btnExportar").addEventListener("click", () => {
	const filas = [["Integrante", "Sprint", "Historia", "Voto"]];
	for (const [nombre, data] of Object.entries(votos)) {
		filas.push([nombre, data.sprint, data.historia, data.valor ?? ""]);
	}
	const csv = filas.map(r => r.join(",")).join("\n");
	const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = "votos.csv";
	a.click();
	URL.revokeObjectURL(url);
});

// Inicializar
renderIntegrantes();