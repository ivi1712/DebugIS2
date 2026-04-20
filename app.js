const generatedData = {};
const metadataCache = {
  countries: null,
  placeholderUsers: null
};

const DATA = {
  ciudades: [
    "Madrid", "Barcelona", "Sevilla", "Valencia", "Bilbao", "Lisboa", "Paris", "Roma", "Berlin", "Praga"
  ],
  comunidades: [
    "Comunidad de Madrid", "Cataluna", "Andalucia", "Comunidad Valenciana", "Pais Vasco", "Galicia", "Aragon"
  ],
  aduanas: [
    "Aduana T1", "Control Norte", "Puesto Schengen", "Aduana Premium", "Terminal Internacional"
  ],
  modelosAvion: [
    "Airbus A320", "Airbus A321neo", "Boeing 737-800", "Boeing 787-9", "Embraer E195", "CRJ-1000"
  ],
  nombresAvion: [
    "Condor", "Iberus", "Aquila", "Pegaso", "Nereida", "Altair", "Orion", "Atlas", "Centauro", "Boreal"
  ],
  apellidos: [
    "Garcia", "Lopez", "Martin", "Sanchez", "Diaz", "Romero", "Vega", "Navarro", "Ruiz", "Castro"
  ],
  nombresPersona: [
    "Lucia", "Mateo", "Carmen", "Hugo", "Paula", "Daniel", "Sara", "Alvaro", "Nora", "Javier"
  ],
  dominios: [
    "gmail.com", "outlook.com", "ucm.es", "hotmail.com", "example.com"
  ],
  dias: [
    "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"
  ],
  aeropuertosBase: [
    "Adolfo Suarez", "El Prat", "Barajas", "Heathrow", "Orly", "Fiumicino", "Schiphol", "Humberto Delgado"
  ]
};

const LABELS = {
  aeropuerto: {
    nombre: "Nombre",
    codigoIATA: "Codigo IATA",
    tipo: "Tipo",
    comunidadAutonoma: "Comunidad Autonoma",
    aduana: "Aduana"
  },
  avion: {
    nombre: "Nombre",
    modelo: "Modelo",
    capacidad: "Capacidad"
  },
  vuelo: {
    nombre: "Codigo vuelo",
    diaSemana: "Dia semana",
    horaSalida: "Hora salida",
    horaLlegada: "Hora llegada",
    idAeropuertoOrigen: "ID aeropuerto origen",
    idAeropuertoDestino: "ID aeropuerto destino"
  },
  pasajero: {
    nombre: "Nombre",
    dniPasaporte: "DNI/Pasaporte",
    tipo: "Tipo",
    email: "Correo electronico",
    dniTutor: "DNI tutor"
  },
  instanciaVuelo: {
    codigoVuelo: "Codigo instancia",
    precio: "Precio",
    asientosLibres: "Asientos libres",
    idVuelo: "ID vuelo",
    fecha: "Fecha"
  }
};

const API_ENDPOINTS = {
  randomUser:
    "https://randomuser.me/api/?nat=es,fr,gb,us&inc=name,email,login,id,dob,nat&noinfo",
  fakerPersons:
    "https://fakerapi.it/api/v2/persons?_quantity=1&_locale=es_ES&_seed=",
  fakerAddresses:
    "https://fakerapi.it/api/v2/addresses?_quantity=1&_locale=es_ES&_seed=",
  fakerCompanies:
    "https://fakerapi.it/api/v2/companies?_quantity=1&_locale=es_ES&_seed=",
  restCountries:
    "https://restcountries.com/v3.1/all?fields=name,capital,cca2,cca3,region,subregion",
  jsonPlaceholderUsers:
    "https://jsonplaceholder.typicode.com/users"
};

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pad(number) {
  return String(number).padStart(2, "0");
}

function randomLetters(length) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  return Array.from({ length }, () => alphabet[randInt(0, alphabet.length - 1)]).join("");
}

function randomAlphaNum(length) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  return Array.from({ length }, () => alphabet[randInt(0, alphabet.length - 1)]).join("");
}

function randomDigits(length) {
  return Array.from({ length }, () => randInt(0, 9)).join("");
}

function randomSeed() {
  return randInt(1000, 999999);
}

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

async function safeFetch(label, url) {
  try {
    const data = await fetchJson(url);
    return { ok: true, label, data };
  } catch (error) {
    return { ok: false, label, error };
  }
}

function createPersonName() {
  return `${pick(DATA.nombresPersona)} ${pick(DATA.apellidos)}`;
}

function getDniLetter(number) {
  const letters = "TRWAGMYFPDXBNJZSQVHLCKE";
  return letters[number % 23];
}

function createDni() {
  const number = randInt(10000000, 99999999);
  return `${number}${getDniLetter(number)}`;
}

function createAirport() {
  const isNational = Math.random() < 0.5;
  const payload = {
    nombre: `Aeropuerto ${pick(DATA.ciudades)}`,
    codigoIATA: randomLetters(3),
    tipo: isNational ? "Nacional" : "Internacional"
  };

  if (isNational) {
    payload.comunidadAutonoma = pick(DATA.comunidades);
  } else {
    payload.aduana = pick(DATA.aduanas);
  }

  return payload;
}

function createPlane() {
  return {
    nombre: `CS${randomDigits(4)}`,
    modelo: pick(DATA.modelosAvion),
    capacidad: randInt(90, 320)
  };
}

function createFlight() {
  const hour = randInt(5, 20);
  const minute = randInt(0, 1) === 0 ? "00" : "30";
  const duration = randInt(1, 5);
  const arrivalHour = Math.min(hour + duration, 23);

  let origen = randInt(1, 15);
  let destino = randInt(1, 15);
  while (destino === origen) {
    destino = randInt(1, 15);
  }

  return {
    nombre: randomAlphaNum(6),
    diaSemana: pick(DATA.dias),
    horaSalida: `${pad(hour)}:${minute}`,
    horaLlegada: `${pad(arrivalHour)}:${minute}`,
    idAeropuertoOrigen: origen,
    idAeropuertoDestino: destino
  };
}

function createPassenger() {
  const isAdult = Math.random() < 0.6;
  const payload = {
    nombre: createPersonName(),
    dniPasaporte: createDni(),
    tipo: isAdult ? "Adulto" : "Menor de edad"
  };

  if (isAdult) {
    const nameToken = payload.nombre.toLowerCase().replace(/\s+/g, ".");
    payload.email = `${nameToken}${randInt(1, 99)}@${pick(DATA.dominios)}`;
  } else {
    payload.dniTutor = createDni();
  }

  return payload;
}

function createFlightInstance() {
  const today = new Date();
  today.setDate(today.getDate() + randInt(1, 120));
  const yyyy = today.getFullYear();
  const mm = pad(today.getMonth() + 1);
  const dd = pad(today.getDate());

  return {
    codigoVuelo: randomAlphaNum(10),
    precio: Number((randInt(45, 450) + Math.random()).toFixed(2)),
    asientosLibres: randInt(0, 240),
    idVuelo: randInt(1, 25),
    fecha: `${yyyy}-${mm}-${dd}`
  };
}

function createAirportFromApis(country, fakerAddress, fakerCompany) {
  const isNational = Math.random() < 0.5;
  const capital = country?.capital?.[0] || pick(DATA.ciudades);
  const countryName = country?.name?.common || "Europa";
  const companyName =
    fakerCompany?.name ||
    fakerAddress?.street ||
    pick(DATA.aeropuertosBase);

  const payload = {
    nombre: `Aeropuerto ${companyName} ${capital}`.slice(0, 100),
    codigoIATA: randomLetters(3),
    tipo: isNational ? "Nacional" : "Internacional"
  };

  if (isNational) {
    payload.comunidadAutonoma =
      fakerAddress?.state ||
      pick(DATA.comunidades);
  } else {
    payload.aduana = `Control ${countryName}`.slice(0, 60);
  }

  return payload;
}

function createPlaneFromApis(fakerCompany) {
  const localPlane = createPlane();
  const companyModel = fakerCompany?.name || "";

  return {
    nombre: `CS${randomDigits(4)}`,
    modelo: (companyModel ? `${localPlane.modelo} ${companyModel}` : localPlane.modelo).slice(0, 100),
    capacidad: randInt(90, 320)
  };
}

function nextDifferentId(origin) {
  let destination = randInt(1, 30);
  while (destination === origin) {
    destination = randInt(1, 30);
  }
  return destination;
}

function createPassengerFromApis(randomUser, fakerPerson) {
  const isAdult = Math.random() < 0.6;
  const first = randomUser?.name?.first || fakerPerson?.firstname || pick(DATA.nombresPersona);
  const last = randomUser?.name?.last || fakerPerson?.lastname || pick(DATA.apellidos);
  const payload = {
    nombre: `${first} ${last}`.trim(),
    dniPasaporte: createDni(),
    tipo: isAdult ? "Adulto" : "Menor de edad"
  };

  if (isAdult) {
    payload.email =
      randomUser?.email ||
      fakerPerson?.email ||
      `${first.toLowerCase()}.${last.toLowerCase()}${randInt(1, 99)}@${pick(DATA.dominios)}`;
  } else {
    payload.dniTutor = createDni();
  }

  return payload;
}

function createFlightFromApis(countries, placeholderUsers) {
  const countryA = pick(countries || []);
  const local = createFlight();
  const countryCodeA = countryA?.cca2 || randomLetters(2);
  const suffix = randomAlphaNum(4);
  const origin = randInt(1, 15);

  return {
    nombre: `${countryCodeA}${suffix}`.slice(0, 6),
    diaSemana: local.diaSemana,
    horaSalida: local.horaSalida,
    horaLlegada: local.horaLlegada,
    idAeropuertoOrigen: origin,
    idAeropuertoDestino: nextDifferentId(origin)
  };
}

function createFlightInstanceFromApis(flightCode, placeholderUsers, fakerCompany) {
  const local = createFlightInstance();
  const user = pick(placeholderUsers || []);
  const companyCode = (fakerCompany?.vat || user?.username || randomAlphaNum(6))
    .replace(/[^A-Za-z0-9]/g, "")
    .toUpperCase();

  return {
    codigoVuelo: `${flightCode || randomAlphaNum(4)}${companyCode}`.slice(0, 10),
    precio: local.precio,
    asientosLibres: local.asientosLibres,
    idVuelo: randInt(1, 25),
    fecha: local.fecha
  };
}

function sanitizeFlightEntity(entity) {
  const normalized = { ...entity };

  if (normalized.idAeropuertoOrigen === normalized.idAeropuertoDestino) {
    normalized.idAeropuertoDestino = nextDifferentId(normalized.idAeropuertoOrigen);
  }
  return normalized;
}

async function getCountries() {
  if (!metadataCache.countries) {
    const response = await safeFetch("REST Countries", API_ENDPOINTS.restCountries);
    metadataCache.countries = response.ok ? response.data : [];
  }
  return metadataCache.countries;
}

async function getPlaceholderUsers() {
  if (!metadataCache.placeholderUsers) {
    const response = await safeFetch("JSONPlaceholder", API_ENDPOINTS.jsonPlaceholderUsers);
    metadataCache.placeholderUsers = response.ok ? response.data : [];
  }
  return metadataCache.placeholderUsers;
}

async function buildAirportWithApis() {
  const seed = randomSeed();
  const [countries, fakerAddressRes, fakerCompanyRes] = await Promise.all([
    getCountries(),
    safeFetch("FakerAPI", `${API_ENDPOINTS.fakerAddresses}${seed}`),
    safeFetch("FakerAPI", `${API_ENDPOINTS.fakerCompanies}${seed + 1}`)
  ]);

  const result = createAirportFromApis(
    pick(countries),
    fakerAddressRes.data?.data?.[0],
    fakerCompanyRes.data?.data?.[0]
  );

  const sources = ["REST Countries"];
  if (fakerAddressRes.ok || fakerCompanyRes.ok) sources.push("FakerAPI");
  if (!fakerAddressRes.ok && !fakerCompanyRes.ok) sources.push("Fallback local");

  return { data: result, sources };
}

async function buildPlaneWithApis() {
  const seed = randomSeed();
  const [fakerCompanyRes] = await Promise.all([
    safeFetch("FakerAPI", `${API_ENDPOINTS.fakerCompanies}${seed}`)
  ]);

  const result = createPlaneFromApis(fakerCompanyRes.data?.data?.[0]);
  const sources = [];
  if (fakerCompanyRes.ok) sources.push("FakerAPI");
  if (sources.length === 0) sources.push("Fallback local");

  return { data: result, sources };
}

async function buildPassengerWithApis() {
  const seed = randomSeed();
  const [randomUserRes, fakerPersonRes] = await Promise.all([
    safeFetch("RandomUser", API_ENDPOINTS.randomUser),
    safeFetch("FakerAPI", `${API_ENDPOINTS.fakerPersons}${seed}`)
  ]);

  const result = createPassengerFromApis(
    randomUserRes.data?.results?.[0],
    fakerPersonRes.data?.data?.[0]
  );

  const sources = [];
  if (randomUserRes.ok) sources.push("RandomUser");
  if (fakerPersonRes.ok) sources.push("FakerAPI");
  if (sources.length === 0) sources.push("Fallback local");

  return { data: result, sources };
}

async function buildFlightWithApis() {
  const [countries, placeholderUsers] = await Promise.all([
    getCountries(),
    getPlaceholderUsers()
  ]);

  const result = sanitizeFlightEntity(createFlightFromApis(countries, placeholderUsers));
  const sources = [];
  if (countries.length) sources.push("REST Countries");
  if (placeholderUsers.length) sources.push("JSONPlaceholder");
  if (sources.length === 0) sources.push("Fallback local");

  return { data: result, sources };
}

async function buildFlightInstanceWithApis() {
  const seed = randomSeed();
  const [placeholderUsers, fakerCompanyRes] = await Promise.all([
    getPlaceholderUsers(),
    safeFetch("FakerAPI", `${API_ENDPOINTS.fakerCompanies}${seed}`)
  ]);

  const currentFlightCode =
    generatedData.vuelo?.nombre ||
    randomAlphaNum(6);

  const result = createFlightInstanceFromApis(
    currentFlightCode,
    placeholderUsers,
    fakerCompanyRes.data?.data?.[0]
  );

  const sources = [];
  if (placeholderUsers.length) sources.push("JSONPlaceholder");
  if (fakerCompanyRes.ok) sources.push("FakerAPI");
  if (sources.length === 0) sources.push("Fallback local");

  return { data: result, sources };
}

const GENERATORS = {
  aeropuerto: async () => ({ data: createAirport(), sources: ["Fallback local"] }),
  avion: async () => ({ data: createPlane(), sources: ["Fallback local"] }),
  vuelo: async () => ({ data: createFlight(), sources: ["Fallback local"] }),
  pasajero: async () => ({ data: createPassenger(), sources: ["Fallback local"] }),
  instanciaVuelo: async () => ({ data: createFlightInstance(), sources: ["Fallback local"] })
};

const API_GENERATORS = {
  aeropuerto: buildAirportWithApis,
  avion: buildPlaneWithApis,
  vuelo: buildFlightWithApis,
  pasajero: buildPassengerWithApis,
  instanciaVuelo: buildFlightInstanceWithApis
};

function setCardLoading(card, isLoading) {
  const source = card.querySelector(".output-source");
  if (isLoading) {
    source.textContent = "Generando con APIs publicas...";
  }
  card.style.opacity = isLoading ? "0.7" : "1";
}

async function renderEntity(entity) {
  const card = document.querySelector(`[data-entity="${entity}"]`);
  if (!card) return;

  setCardLoading(card, true);

  let result;
  try {
    result = await API_GENERATORS[entity]();
  } catch (error) {
    result = await GENERATORS[entity]();
  }

  const data = result.data;
  generatedData[entity] = data;

  const fieldsBox = card.querySelector(".output-fields");
  const sourceBox = card.querySelector(".output-source");

  fieldsBox.innerHTML = Object.entries(data)
    .map(([key, value]) => {
      const label = LABELS[entity][key] || key;
      return `
        <article class="field-chip">
          <div class="field-chip-header">
            <div>
              <span class="label">${label}</span>
              <span class="value">${value}</span>
            </div>
            <button class="copy-field-btn" type="button" data-copy-value="${String(value).replace(/"/g, "&quot;")}" aria-label="Copiar ${label}">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M9 9.75A2.25 2.25 0 0 1 11.25 7.5h7.5A2.25 2.25 0 0 1 21 9.75v7.5A2.25 2.25 0 0 1 18.75 19.5h-7.5A2.25 2.25 0 0 1 9 17.25v-7.5Z" stroke="currentColor" stroke-width="1.5"/>
                <path d="M15 7.5V6.75A2.25 2.25 0 0 0 12.75 4.5h-7.5A2.25 2.25 0 0 0 3 6.75v7.5a2.25 2.25 0 0 0 2.25 2.25H6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  sourceBox.textContent = `Fuentes: ${result.sources.join(", ")}`;
  setCardLoading(card, false);

  fieldsBox.querySelectorAll(".copy-field-btn").forEach((button) => {
    button.addEventListener("click", async () => {
      await copyText(button.dataset.copyValue || "");
    });
  });
}

async function renderAll() {
  const orderedEntities = [
    "aeropuerto",
    "avion",
    "vuelo",
    "pasajero",
    "instanciaVuelo"
  ];

  for (const entity of orderedEntities) {
    await renderEntity(entity);
  }
}

async function copyText(text) {
  await navigator.clipboard.writeText(text);
  showToast();
}

function showToast() {
  const toast = document.getElementById("toast");
  toast.classList.add("visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    toast.classList.remove("visible");
  }, 1800);
}

document.getElementById("generate-all").addEventListener("click", () => {
  renderAll();
});

document.getElementById("copy-all").addEventListener("click", async () => {
  const pretty = JSON.stringify(generatedData, null, 2);
  await copyText(pretty);
});

document.querySelectorAll(".debug-card").forEach((card) => {
  const entity = card.dataset.entity;
  const generateButton = card.querySelector(".action-generate");
  const copyButton = card.querySelector(".action-copy");

  if (generateButton) {
    generateButton.addEventListener("click", () => {
      renderEntity(entity);
    });
  }

  if (copyButton) {
    copyButton.addEventListener("click", async () => {
      await copyText(JSON.stringify(generatedData[entity], null, 2));
    });
  }
});

renderAll();
