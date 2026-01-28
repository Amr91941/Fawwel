// حماية الصفحة
if (localStorage.getItem('isAdmin') !== 'true') {
    window.location.href = 'index.html';
}

    // document.getElementById('adminLoginForm')?.addEventListener('submit', function(e) {
    // e.preventDefault();
    // const user = document.getElementById('adminUser').value;
    // const pass = document.getElementById('adminPass').value;
    // if((user === "Ahmed_Y" && pass === "Ay123")
    //     || (user === "Esraa" && pass === "Er123")
    //     || (user === "Naglaa" && pass === "Na123")
    //     || (user === "Ahmed_M" && pass === "Am123")
    //     || (user === "Amr" && pass === "Ab123")
    // ){
    //             localStorage.setItem('isAdmin', 'true');
    //             window.location.href = 'admin.html';
    //         } else {
    //             document.getElementById('loginError').classList.remove('d-none');
    //         }
    //     });

let stations = JSON.parse(localStorage.getItem('customStations')) || [];

function logout() {
    localStorage.removeItem('isAdmin');
    window.location.href = 'index.html';
}

function renderAdminTable(filter = '') {
    const tbody = document.getElementById('adminTableBody');
    if(!tbody) return;
    tbody.innerHTML = '';
    
    stations.forEach((s, index) => {
        if(s.name.includes(filter) || s.location.includes(filter)) {
            tbody.innerHTML += `
                <tr>
                    <td><span class="fw-bold text-primary">${s.name}</span></td>
                    <td>${s.location}</td>
                    <td>
                        <button class="btn btn-sm btn-info text-white" onclick="editStation(${index})"><i class="fas fa-edit"></i></button>
                        <button class="btn btn-sm btn-danger" onclick="deleteStation(${index})"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>`;
        }
    });
}

document.getElementById('stationForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    if (!this.checkValidity()) {
        this.classList.add('was-validated');
        return;
    }

    const index = document.getElementById('editIndex').value;
    const newStation = {
        name: document.getElementById('name').value,
        location: document.getElementById('location').value,
        rating: document.getElementById('rating').value,
        available_fuels: document.getElementById('fuels').value.split(',').map(f => f.trim()),
        google_maps_url: document.getElementById('maps').value || "#",
        has_gas_cng: document.getElementById('fuels').value.includes("غاز") ? "غاز" : "لا يوجد"
    };

    if(index === "-1") {
        stations.push(newStation);
    } else {
        stations[index] = newStation;
    }

    localStorage.setItem('customStations', JSON.stringify(stations));
    resetForm();
    renderAdminTable();
    alert("تم الحفظ بنجاح!");
});

function deleteStation(index) {
    if(confirm('هل أنت متأكد من حذف هذه المحطة؟')) {
        stations.splice(index, 1);
        localStorage.setItem('customStations', JSON.stringify(stations));
        renderAdminTable();
    }
}

function editStation(index) {
    const s = stations[index];
    document.getElementById('name').value = s.name;
    document.getElementById('location').value = s.location;
    document.getElementById('rating').value = s.rating;
    document.getElementById('fuels').value = s.available_fuels.join(', ');
    document.getElementById('maps').value = s.google_maps_url;
    document.getElementById('editIndex').value = index;
    document.getElementById('formTitle').innerText = "تعديل المحطة";
    document.getElementById('cancelBtn').classList.remove('d-none');
    window.scrollTo({top: 0, behavior: 'smooth'});
}

function resetForm() {
    const form = document.getElementById('stationForm');
    form.reset();
    form.classList.remove('was-validated');
    document.getElementById('editIndex').value = "-1";
    document.getElementById('formTitle').innerText = "إضافة محطة جديدة";
    document.getElementById('cancelBtn').classList.add('d-none');
}

document.getElementById('adminSearch')?.addEventListener('input', (e) => renderAdminTable(e.target.value));
renderAdminTable();