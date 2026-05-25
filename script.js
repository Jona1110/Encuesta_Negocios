// Arreglo de objetos con las 12 preguntas definitivas y sus respectivas variables
const surveyQuestions = [
    {
        id: 1,
        variable: "X1: Facilidad de uso percibida",
        question: "¿Consideras que aprender a utilizar las herramientas de IA para tus tareas fue un proceso rápido y sencillo?"
    },
    {
        id: 2,
        variable: "X1: Facilidad de uso percibida",
        question: "¿Te resulta fácil redactar instrucciones (prompts) claras para obtener exactamente lo que necesitas de la IA?"
    },
    {
        id: 3,
        variable: "X2: Utilidad percibida y ahorro de tiempo",
        question: "¿El uso de herramientas de IA te ayuda a terminar tus tareas académicas de forma más rápida?"
    },
    {
        id: 4,
        variable: "X2: Utilidad percibida y ahorro de tiempo",
        question: "¿Utilizas la IA principalmente para sintetizar lecturas largas o estructurar esquemas de trabajo?"
    },
    {
        id: 5,
        variable: "X3: Confianza y calidad de las respuestas",
        question: "¿Confías plenamente en que la información que te proporciona la IA es precisa y verdadera?"
    },
    {
        id: 6,
        variable: "X3: Confianza y calidad de las respuestas",
        question: "¿Consideras necesario verificar en buscadores tradicionales (Google, libros) los datos importantes que te da la IA?"
    },
    {
        id: 7,
        variable: "X4: Dependencia tecnológica y pérdida de habilidades",
        question: "¿Te preocupa que el uso frecuente de la IA afecte tu capacidad de analizar y pensar críticamente por ti mismo?"
    },
    {
        id: 8,
        variable: "X4: Dependencia tecnológica y pérdida de habilidades",
        question: "¿Sientes que tu habilidad para redactar textos desde cero ha disminuido desde que usas estas herramientas?"
    },
    {
        id: 9,
        variable: "Y: Disposición al uso continuo e impacto",
        question: "¿Consideras que el uso de la IA ha tenido un impacto positivo en tus calificaciones o rendimiento académico?"
    },
    {
        id: 10,
        variable: "Y: Disposición al uso continuo e impacto",
        question: "¿Planeas seguir utilizando herramientas de IA en tus próximos semestres universitarios?"
    },
    {
        id: 11,
        variable: "Y: Disposición al uso continuo e impacto",
        question: "¿Consideras que la IA es una herramienta indispensable que todo estudiante debería aprender a usar?"
    },
    {
        id: 12,
        variable: "Y: Disposición al uso continuo e impacto",
        question: "¿Recomendarías a otros compañeros el uso de estas tecnologías para optimizar su desempeño escolar?"
    }
];

const likertOptions = [
    "Totalmente en desacuerdo",
    "En desacuerdo",
    "Neutral",
    "De acuerdo",
    "Totalmente de acuerdo"
];

// === CONFIGURACIÓN DE LA CONEXIÓN ===
// Mantenemos tu URL activa de Google Apps Script
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbzUnmrZ1_piy8odxYKBNj9826R8pB_FNKuXykmB97y1xkrmGR1aRaHyIkFX-DiRT0PwPw/exec";

let currentStep = 0;
const totalSteps = surveyQuestions.length;

// Elementos del DOM
const wrapper = document.querySelector('.questions-wrapper');
const progressBar = document.getElementById('progressBar');
const progressText = document.getElementById('progressText');
const btnPrev = document.getElementById('btnPrev');
const btnNext = document.getElementById('btnNext');
const btnSubmit = document.getElementById('btnSubmit');
const surveyForm = document.getElementById('surveyForm');
const successMessage = document.getElementById('successMessage');
const header = document.querySelector('.survey-header');

// Función para renderizar dinámicamente las preguntas en el DOM
function renderSurvey() {
    surveyQuestions.forEach((q, index) => {
        const stepDiv = document.createElement('div');
        stepDiv.classList.add('question-step');
        if (index === 0) stepDiv.classList.add('active');
        stepDiv.setAttribute('data-step', index);

        // Renderizado del bloque interno
        stepDiv.innerHTML = `
            <span class="variable-badge">${q.variable}</span>
            <p class="question-text">${q.id}. ${q.question}</p>
            <div class="options-container">
                ${likertOptions.map((option, i) => `
                    <label class="option-label">
                        <input type="radio" name="question_${q.id}" value="${i + 1}" required>
                        ${option}
                    </label>
                `).join('')}
            </div>
        `;
        wrapper.appendChild(stepDiv);
    });
}

// Función para actualizar barra de progreso y estado de los botones
function updateNavigation() {
    const steps = document.querySelectorAll('.question-step');
    steps.forEach(step => step.classList.remove('active'));
    steps[currentStep].classList.add('active');

    // Progreso Matemático
    const progressPercentage = ((currentStep + 1) / totalSteps) * 100;
    progressBar.style.width = `${progressPercentage}%`;
    progressText.innerText = `Pregunta ${currentStep + 1} de ${totalSteps}`;

    // Manejo del estado de botones
    btnPrev.disabled = currentStep === 0;

    if (currentStep === totalSteps - 1) {
        btnNext.classList.add('hidden');
        btnSubmit.classList.remove('hidden');
    } else {
        btnNext.classList.remove('hidden');
        btnSubmit.classList.add('hidden');
    }
}

// Validar si la pregunta actual ha sido respondida antes de avanzar
function checkCurrentQuestionAnswered() {
    const currentQuestionId = surveyQuestions[currentStep].id;
    const radios = document.getElementsByName(`question_${currentQuestionId}`);
    for (let radio of radios) {
        if (radio.checked) return true;
    }
    return false;
}

// Función auxiliar para reestablecer el botón en caso de error de conexión
function resetSubmitButton() {
    btnSubmit.disabled = false;
    btnSubmit.innerText = "Enviar Encuesta";
}

// Listeners de Navegación
btnNext.addEventListener('click', () => {
    if (checkCurrentQuestionAnswered()) {
        if (currentStep < totalSteps - 1) {
            currentStep++;
            updateNavigation();
        }
    } else {
        alert("Por favor, selecciona una opción para poder continuar.");
    }
});

btnPrev.addEventListener('click', () => {
    if (currentStep > 0) {
        currentStep--;
        updateNavigation();
    }
});

// Evento Submit del Formulario modificado para enviar el TEXTO de la opción Likert
surveyForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Bloquear botón para evitar múltiples envíos accidentales
    btnSubmit.disabled = true;
    btnSubmit.innerText = "Enviando respuestas...";
    
    // Recolección estructurada de datos (Llave -> Valor de Texto)
    const formData = new FormData(surveyForm);
    const results = {};
    
    formData.forEach((value, key) => {
        // 'value' contiene originalmente el número del radio button ("1" al "5")
        const indexNum = parseInt(value, 10) - 1; // Ajustamos al índice base 0 de un array (0 al 4)
        
        // Mapeamos el número al texto de la escala Likert correspondiente
        if (indexNum >= 0 && indexNum < likertOptions.length) {
            results[key] = likertOptions[indexNum]; // Ej: "Totalmente de acuerdo", "Neutral", etc.
        } else {
            results[key] = value; // Respaldo de seguridad en caso de inconsistencia externa
        }
    });

    // Envío asíncrono a la API de Google Sheets usando Fetch
    fetch(WEB_APP_URL, {
        method: "POST",
        mode: "cors",
        headers: {
            "Content-Type": "text/plain"
        },
        body: JSON.stringify(results)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error("Respuesta de red no válida.");
        }
        return response.json();
    })
    .then(data => {
        if (data.status === "success") {
            // Animación de transición hacia la pantalla de éxito
            surveyForm.classList.add('hidden');
            header.classList.add('hidden');
            successMessage.classList.remove('hidden');
        } else {
            alert("Hubo un problema en el servidor: " + data.message);
            resetSubmitButton();
        }
    })
    .catch(error => {
        console.error("Error técnico detectado en la petición:", error);
        alert("Ocurrió un error al intentar enviar la encuesta. Por favor, verifica tu conexión a internet.");
        resetSubmitButton();
    });
});

// Inicializar la aplicación al cargar el documento
document.addEventListener('DOMContentLoaded', () => {
    renderSurvey();
    updateNavigation();
});

// ... (Mantener surveyQuestions, likertOptions y WEB_APP_URL igual que antes) ...

const ADMIN_PASSWORD = "1234"; // CAMBIA ESTO

// Elementos nuevos del DOM
const openAdminBtn = document.getElementById('openAdminBtn');
const adminAuth = document.getElementById('adminAuth');
const adminPass = document.getElementById('adminPass');
const loginBtn = document.getElementById('loginBtn');
const closeAuthBtn = document.getElementById('closeAuthBtn');
const adminDashboard = document.getElementById('adminDashboard');
const closeDashboardBtn = document.getElementById('closeDashboardBtn');
const chartsContainer = document.getElementById('chartsContainer');
const totalResponsesEl = document.getElementById('totalResponses');

// --- LÓGICA DE ADMIN ---

openAdminBtn.addEventListener('click', () => adminAuth.classList.remove('hidden'));
closeAuthBtn.addEventListener('click', () => adminAuth.classList.add('hidden'));

loginBtn.addEventListener('click', () => {
    if (adminPass.value === ADMIN_PASSWORD) {
        adminAuth.classList.add('hidden');
        adminPass.value = "";
        loadDashboard();
    } else {
        alert("Contraseña incorrecta");
    }
});

closeDashboardBtn.addEventListener('click', () => adminDashboard.classList.add('hidden'));

async function loadDashboard() {
    adminDashboard.classList.remove('hidden');
    chartsContainer.innerHTML = "<p>Cargando datos desde Google Sheets...</p>";

    try {
        const response = await fetch(WEB_APP_URL);
        const result = await response.json();

        if (result.status === "success") {
            totalResponsesEl.innerText = result.totalRespuestas;
            renderCharts(result.datos);
        } else {
            chartsContainer.innerHTML = "<p>Error al cargar: " + result.message + "</p>";
        }
    } catch (error) {
        chartsContainer.innerHTML = "<p>Error de conexión.</p>";
    }
}

function renderCharts(data) {
    chartsContainer.innerHTML = ""; // Limpiar mensaje de carga

    surveyQuestions.forEach((q) => {
        const key = `question_${q.id}`;
        
        // Contar frecuencia de cada opción Likert para esta pregunta
        const counts = likertOptions.map(option => {
            return data.filter(row => row[key] === option).length;
        });

        // Crear contenedor para la gráfica
        const chartCard = document.createElement('div');
        chartCard.classList.add('chart-card');
        chartCard.innerHTML = `
            <h4>${q.id}. ${q.question}</h4>
            <canvas id="chart_${q.id}"></canvas>
        `;
        chartsContainer.appendChild(chartCard);

        // Generar Gráfica con Chart.js
        const ctx = document.getElementById(`chart_${q.id}`).getContext('2d');
        new Chart(ctx, {
            type: 'bar', // Puedes cambiar a 'pie' o 'doughnut'
            data: {
                labels: likertOptions,
                datasets: [{
                    label: 'Respuestas',
                    data: counts,
                    backgroundColor: [
                        '#fee2e2', '#fef3c7', '#dcfce7', '#dbeafe', '#e0e7ff'
                    ],
                    borderColor: '#4f46e5',
                    borderWidth: 1
                }]
            },
            options: {
                indexAxis: 'y', // Barras horizontales para que se lea mejor el texto largo
                plugins: { legend: { display: false } },
                scales: { x: { beginAtZero: true, ticks: { stepSize: 1 } } }
            }
        });
    });
}

// ... (El resto de tus funciones renderSurvey, updateNavigation y el Submit se quedan igual) ...