// js/main.js
import { supabase } from './supabaseClient.js';

const noteForm = document.getElementById('note-form');
const notesContainer = document.getElementById('notes-container');
const logoutButton = document.getElementById('logout-button');
let user = null;

// --- Funciones de Notificación (Toast) ---
function showToast(message, iconClass = 'fa-solid fa-bell') {
    const toastContainer = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="${iconClass}"></i> ${message}`;
    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 5000); // El toast desaparece después de 5 segundos
}

// --- Funciones de Notas (CRUD) ---

// LEER notas
async function fetchNotes() {
    if (!user) return;
    const { data: notes, error } = await supabase
        .from('notes')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching notes:', error);
    } else {
        renderNotes(notes);
        checkDueDates(notes);
    }
}

// RENDERIZAR notas en el HTML
function renderNotes(notes) {
    notesContainer.innerHTML = '';
    notes.forEach(note => {
        const noteCard = document.createElement('div');
        noteCard.className = `note-card ${note.is_completed ? 'completed' : ''}`;
        noteCard.dataset.id = note.id;
        noteCard.dataset.completed = note.is_completed;

        const formattedDate = note.due_date ? new Date(note.due_date).toLocaleDateString() : 'Sin fecha';

        noteCard.innerHTML = `
            <div class="note-card-header">
                <h3 class="note-title">${note.title}</h3>
                <span class="note-category-badge category-${note.category}">${note.category}</span>
            </div>
            <p class="note-content">${note.content}</p>
            <div class="note-footer">
                <span class="note-due-date"><i class="fa-solid fa-calendar-days"></i> Vence: ${formattedDate}</span>
                <div class="note-actions">
                    <button class="complete-btn" title="Marcar como completada"><i class="fa-solid fa-check-circle"></i></button>
                    <button class="delete-btn" title="Eliminar nota"><i class="fa-solid fa-trash-alt"></i></button>
                </div>
            </div>
        `;
        notesContainer.appendChild(noteCard);
    });
}

// CREAR nota
noteForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('note-title').value;
    const content = document.getElementById('note-content').value;
    const category = document.getElementById('note-category').value;
    const dueDate = document.getElementById('note-due-date').value;

    const { error } = await supabase
        .from('notes')
        .insert({
            title: title,
            content: content,
            category: category,
            due_date: dueDate || null,
            user_id: user.id
        });

    if (error) {
        console.error('Error creating note:', error);
        showToast('Error al crear la nota', 'fa-solid fa-xmark-circle');
    } else {
        showToast('¡Nota creada con éxito!', 'fa-solid fa-wand-magic-sparkles');
        noteForm.reset();
        fetchNotes();
    }
});

// Event delegation para ACTUALIZAR y BORRAR
notesContainer.addEventListener('click', async (e) => {
    const target = e.target.closest('button');
    if (!target) return;

    const noteCard = target.closest('.note-card');
    const noteId = noteCard.dataset.id;
    
    // BORRAR nota
    if (target.classList.contains('delete-btn')) {
        const { error } = await supabase.from('notes').delete().match({ id: noteId });
        if (error) {
            console.error('Error deleting note:', error);
            showToast('Error al borrar la nota', 'fa-solid fa-xmark-circle');
        } else {
            showToast('Nota eliminada', 'fa-solid fa-trash');
            fetchNotes();
        }
    }
    
    // ACTUALIZAR (completar) nota
    if (target.classList.contains('complete-btn')) {
        const isCompleted = noteCard.dataset.completed === 'true';
        const { error } = await supabase
            .from('notes')
            .update({ is_completed: !isCompleted })
            .match({ id: noteId });

        if (error) {
            console.error('Error updating note:', error);
            showToast('Error al actualizar la nota', 'fa-solid fa-xmark-circle');
        } else {
            fetchNotes();
        }
    }
});

// --- Lógica de Vencimiento y Autenticación ---

// Chequear fechas de vencimiento
function checkDueDates(notes) {
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Comparar solo la fecha

    notes.forEach(note => {
        if (note.due_date && !note.is_completed) {
            const dueDate = new Date(note.due_date);
            if (dueDate < today) {
                showToast(`¡La nota "${note.title}" está vencida!`, 'fa-solid fa-triangle-exclamation');
            }
        }
    });
}

// CERRAR SESIÓN
logoutButton.addEventListener('click', async () => {
    await supabase.auth.signOut();
    window.location.href = 'login.html';
});

// FUNCIÓN INICIAL
async function init() {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
        window.location.href = 'login.html';
    } else {
        user = session.user;
        fetchNotes();
    }
}

init();