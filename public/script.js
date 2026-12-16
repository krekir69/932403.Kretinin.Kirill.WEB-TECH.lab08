const API = '/api/contacts';
let currentLetter = ''; 

function initAlphabet() {
    const alphabetDiv = document.getElementById('alphabet');
    const letters = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЩЭЮЯ'.split('');
    
    const allBtn = document.createElement('button');
    allBtn.textContent = 'Все';
    allBtn.onclick = () => filterByLetter('', allBtn);
    alphabetDiv.appendChild(allBtn);

    letters.forEach(letter => {
        const btn = document.createElement('button');
        btn.textContent = letter;
        btn.onclick = () => filterByLetter(letter, btn);
        alphabetDiv.appendChild(btn);
    });
}

function filterByLetter(letter, btnElement) {
    currentLetter = letter;
    document.getElementById('searchInput').value = ''; 
    
    document.querySelectorAll('.alphabet button').forEach(b => b.classList.remove('active'));
    btnElement.classList.add('active');
    
    loadContacts();
}

async function loadContacts() {
    const search = document.getElementById('searchInput').value;
    const res = await fetch(`${API}?search=${search}`);
    let contacts = await res.json();

    if (currentLetter) {
        contacts = contacts.filter(c => c.full_name.toUpperCase().startsWith(currentLetter));
    }

    const list = document.getElementById('contactsList');
    list.innerHTML = '';

    if (contacts.length === 0) {
        list.innerHTML = '<p>Контакты не найдены</p>';
        return;
    }

    contacts.forEach(c => {
        const card = document.createElement('div');
        card.className = 'contact-card';
        card.innerHTML = `
            <h3>${c.full_name}</h3>
            <p>${c.phone}</p>
            ${c.email ? `<p>${c.email}</p>` : ''}
            ${c.notes ? `<p>${c.notes}</p>` : ''}
            <div class="card-actions">
                <button class="btn-edit" onclick="openEdit(${c.id})">Изменить</button>
                <button class="btn-delete" onclick="deleteContact(${c.id})">Удалить</button>
            </div>
        `;
        list.appendChild(card);
    });
}
document.getElementById('searchInput').addEventListener('input', () => {
    currentLetter = ''; 
    document.querySelectorAll('.alphabet button').forEach(b => b.classList.remove('active'));
    loadContacts();
});

const modal = document.getElementById('modal');
document.getElementById('openModalBtn').onclick = () => {
    document.getElementById('contactForm').reset();
    document.getElementById('contactId').value = '';
    document.getElementById('modalTitle').textContent = 'Новый контакт';
    clearErrors();
    modal.showModal();
};
document.getElementById('closeModalBtn').onclick = () => modal.close();

function validate() {
    let isValid = true;
    clearErrors();
    
    const phone = document.getElementById('phone').value;
    const email = document.getElementById('email').value;

    if (!/^\d{11}$/.test(phone)) {
        document.getElementById('phoneError').textContent = 'Неверный формат телефона';
        isValid = false;
    }

    if (email && !email.includes('@') || (email && !email.includes('.'))) {
        document.getElementById('emailError').textContent = 'Неверный формат email';
        isValid = false;
    }

    return isValid;
}

function clearErrors() {
    document.getElementById('phoneError').textContent = '';
    document.getElementById('emailError').textContent = '';
}
document.getElementById('contactForm').onsubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const id = document.getElementById('contactId').value;
    const data = {
        full_name: document.getElementById('fullName').value,
        phone: document.getElementById('phone').value,
        email: document.getElementById('email').value,
        notes: document.getElementById('notes').value
    };

    const method = id ? 'PUT' : 'POST';
    const url = id ? `${API}/${id}` : API;

    await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });

    modal.close();
    loadContacts();
};
window.openEdit = async function(id) {
    const res = await fetch(API);
    const contacts = await res.json();
    const c = contacts.find(item => item.id === id);
    
    document.getElementById('contactId').value = c.id;
    document.getElementById('fullName').value = c.full_name;
    document.getElementById('phone').value = c.phone;
    document.getElementById('email').value = c.email || '';
    document.getElementById('notes').value = c.notes || '';
    document.getElementById('modalTitle').textContent = 'Редактирование';
    clearErrors();
    modal.showModal();
};

window.deleteContact = async function(id) {
    if (confirm('Удалить этот контакт?')) {
        await fetch(`${API}/${id}`, { method: 'DELETE' });
        loadContacts();
    }
};
initAlphabet();
loadContacts();