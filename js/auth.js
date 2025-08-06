// js/auth.js
import { supabase } from './supabaseClient.js';

const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const errorMessage = document.getElementById('error-message');
const toggleToSignup = document.getElementById('toggle-to-signup');
const toggleToLogin = document.getElementById('toggle-to-login');

// --- FUNCIÓN PARA MOSTRAR MENSAJES TEMPORALES (TOAST) ---
function showToast(message, type = 'success', iconClass = 'fa-solid fa-check') {
    const toastContainer = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`; // 'success' o 'error'
    toast.innerHTML = `<i class="${iconClass}"></i> ${message}`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 5000); // El toast desaparece después de 5 segundos
}

// --- LÓGICA PARA ALTERNAR FORMULARIOS ---
toggleToSignup.addEventListener('click', (e) => {
    e.preventDefault();
    loginForm.classList.add('hidden');
    signupForm.classList.remove('hidden');
    errorMessage.textContent = ''; // Limpiar errores al cambiar
});

toggleToLogin.addEventListener('click', (e) => {
    e.preventDefault();
    signupForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
    errorMessage.textContent = ''; // Limpiar errores al cambiar
});


// --- LÓGICA DE AUTENTICACIÓN ---

// Redirigir si el usuario ya está logueado
const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
        window.location.href = 'index.html';
    }
};
checkUser();

// Manejador de inicio de sesión
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    errorMessage.textContent = '';

    const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
    });

    if (error) {
        // MEJORA: Dar un mensaje específico si el correo no está confirmado
        if (error.message.includes("Email not confirmed")) {
            errorMessage.textContent = 'Revisa tu bandeja de entrada para confirmar tu correo antes de iniciar sesión.';
        } else {
            errorMessage.textContent = 'Error: Credenciales incorrectas.';
        }
    } else {
        window.location.href = 'index.html';
    }
});

// Manejador de registro
signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    errorMessage.textContent = '';

    const { data, error } = await supabase.auth.signUp({
        email: email,
        password: password,
    });

    if (error) {
        errorMessage.textContent = 'Error: ' + error.message;
    } else {
        // MEJORA: Usar el toast en lugar de alert() con un mensaje claro
        showToast(
            '¡Registro exitoso! Revisa tu correo para confirmar la cuenta.',
            'success',
            'fa-solid fa-envelope-circle-check'
        );
        
        // Limpiar formulario y cambiar a la vista de login
        signupForm.reset();
        signupForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
    }
});