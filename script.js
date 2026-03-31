// ==========================================
// 1. LÓGICA DE LAS PREGUNTAS FRECUENTES (FAQ)
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    // Seleccionamos todos los botones de preguntas
    const preguntas = document.querySelectorAll('.faq-pregunta');

    preguntas.forEach(boton => {
        boton.addEventListener('click', () => {
            // Buscamos el div de respuesta que está justo debajo del botón
            const respuesta = boton.nextElementSibling;
            
            // Alternamos entre mostrar (block) y ocultar (none)
            if (respuesta.style.display === 'block') {
                respuesta.style.display = 'none';
            } else {
                respuesta.style.display = 'block';
            }
        });
    });

    // Cargamos las reseñas al iniciar la web
    obtenerResenas();
});

// ==========================================
// 2. LÓGICA DE LA BASE DE DATOS (FIREBASE)
// ==========================================

/* ¡IMPORTANTE! 
  Para que las reseñas sean públicas y reales, necesitas una base de datos.
  Cuando crees tu proyecto gratuito en Google Firebase, te darán un enlace.
  Reemplaza el valor de databaseURL con tu enlace.
  
  Ejemplo: "https://tuweben2dias-default-rtdb.europe-west1.firebasedatabase.app/"
*/
const firebaseConfig = {
    databaseURL: "https://TU-PROYECTO.firebaseio.com/", 
};

// Generamos un ID único para el usuario que visita la web y lo guardamos en su navegador.
// Esto nos sirve para identificar si ya ha escrito una reseña y dejarle solo editarla.
const userID = localStorage.getItem('review_user_id') || 'user_' + Math.random().toString(36).substr(2, 9);
localStorage.setItem('review_user_id', userID);

let yaTieneResena = false;

// Función para descargar las reseñas de la base de datos y pintarlas en el HTML
async function obtenerResenas() {
    const lista = document.getElementById('lista-resenas');
    lista.innerHTML = '<p>Cargando reseñas...</p>'; // Mensaje de carga

    try {
        // Pedimos los datos a Firebase
        const response = await fetch(`${firebaseConfig.databaseURL}/resenas.json`);
        const data = await response.json();

        lista.innerHTML = ''; // Limpiamos el mensaje de carga
        
        // Añadimos siempre una reseña inicial fija para dar confianza
        lista.innerHTML += `
            <div class="review-item">
                <p>"Rápido, efectivo y bien trabajado. Cumplieron con los tiempos estipulados."</p>
                <p><strong>- Cliente Satisfecho</strong></p>
            </div>
        `;

        // Si hay datos en Firebase, los recorremos y los mostramos
        if (data) {
            Object.keys(data).forEach(id => {
                const r = data[id];
                lista.innerHTML += `
                    <div class="review-item">
                        <p>"${r.comentario}"</p>
                        <p><strong>- ${r.nombre}</strong></p>
                    </div>
                `;
                
                // Si encontramos una reseña que coincide con el ID del usuario actual
                if (id === userID) {
                    yaTieneResena = true;
                    prepararEdicion(r.nombre, r.comentario);
                }
            });
        }
    } catch (error) {
        console.error("Error al cargar reseñas. ¿Has configurado tu URL de Firebase?", error);
        lista.innerHTML = '<p>No se pudieron cargar las reseñas recientes en este momento.</p>';
    }
}

// Cambia el formulario si el usuario ya ha opinado antes
function prepararEdicion(nombre, comentario) {
    document.getElementById('nombre').value = nombre;
    document.getElementById('comentario').value = comentario;
    
    const btn = document.querySelector('.add-review button');
    btn.innerText = "Actualizar mi Reseña";
    btn.style.backgroundColor = "#f39c12"; // Color naranja
}

// Función que se ejecuta al pulsar "Publicar Reseña"
async function agregarResena() {
    const nombre = document.getElementById('nombre').value;
    const comentario = document.getElementById('comentario').value;

    if (!nombre || !comentario) {
        alert("Por favor, completa ambos campos para publicar tu reseña.");
        return;
    }

    // Usamos 'PUT' para sobrescribir los datos de este usuario en concreto (evita spam)
    try {
        await fetch(`${firebaseConfig.databaseURL}/resenas/${userID}.json`, {
            method: 'PUT',
            body: JSON.stringify({ nombre, comentario })
        });

        alert(yaTieneResena ? "Tu reseña se ha actualizado correctamente." : "¡Gracias por tu reseña! Ha sido publicada.");
        obtenerResenas(); // Recargar la lista
    } catch (error) {
        alert("Hubo un error al publicar. Verifica la conexión a la base de datos.");
    }
}