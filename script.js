var stations = []; 
var map;
var userLocation = null;
var markers = [];
var currentStations = []; // المحطات الحالية المعروضة (stations أو nearest)

function initMap() {
    // إحداثيات المنيا الافتراضية
    const minya = [28.1099, 30.7503];
    map = L.map('map').setView(minya, 12);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
}

function getLocation() {
    if (navigator.geolocation) {
        document.getElementById('locateBtn').disabled = true;
        document.getElementById('locateBtn').innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>جاري تحديد موقعك...';
        
        navigator.geolocation.getCurrentPosition(showPosition, showError, {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        });
    } else {
        alert("المتصفح لا يدعم تحديد الموقع");
    }
}

function showPosition(position) {
    userLocation = [position.coords.latitude, position.coords.longitude];
    
    // إعادة تفعيل الزر
    document.getElementById('locateBtn').disabled = false;
    document.getElementById('locateBtn').innerHTML = '<i class="fas fa-crosshairs me-2"></i>تحديد موقعي والبحث';
    
    map.setView(userLocation, 14);
    
    // إضافة marker للموقع الحالي
    L.marker(userLocation, {
        icon: L.icon({
            iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
            shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
            iconSize: [25, 41],
            iconAnchor: [12, 41],
            popupAnchor: [1, -34],
            shadowSize: [41, 41]
        })
    }).addTo(map).bindPopup('<h5>موقعك الحالي</h5>').openPopup();
    
    // عرض المحطات الأقرب
    showNearestStations();
}

function showError(error) {
    document.getElementById('locateBtn').disabled = false;
    document.getElementById('locateBtn').innerHTML = '<i class="fas fa-crosshairs me-2"></i>تحديد موقعي والبحث';
    
    switch(error.code) {
        case error.PERMISSION_DENIED:
            alert("تم رفض الإذن لتحديد الموقع. يرجى السماح للموقع في إعدادات المتصفح");
            break;
        case error.POSITION_UNAVAILABLE:
            alert("معلومات الموقع غير متوفرة حالياً. تأكد من تشغيل GPS أو خدمات الموقع");
            break;
        case error.TIMEOUT:
            alert("انتهت مهلة طلب الموقع. تأكد من توفر الإشارة وحاول مرة أخرى");
            break;
        case error.UNKNOWN_ERROR:
            alert("خطأ غير معروف. حاول مرة أخرى");
            break;
    }
}

function calculateDistance(lat1, lng1, lat2, lng2) {
    const R = 6371; // Radius of the earth in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLng/2) * Math.sin(dLng/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const d = R * c; // Distance in km
    return d;
}

function showNearestStations() {
    if (!userLocation) return;
    
    // مسح الماركرز السابقة
    markers.forEach(marker => map.removeLayer(marker));
    markers = [];
    
    const radius = parseInt(document.getElementById('radius').value) / 1000; // km
    
    const nearest = stations.filter(station => {
        if (!station.lat || !station.lng) return false;
        const distance = calculateDistance(userLocation[0], userLocation[1], station.lat, station.lng);
        return distance <= radius;
    }).sort((a, b) => {
        const distA = calculateDistance(userLocation[0], userLocation[1], a.lat, a.lng);
        const distB = calculateDistance(userLocation[0], userLocation[1], b.lat, b.lng);
        return distA - distB;
    });
    
    // إضافة أقرب محطة بلون مميز
    if (nearest.length > 0) {
        const closestStation = nearest[0];
        const distance = calculateDistance(userLocation[0], userLocation[1], closestStation.lat, closestStation.lng);
        
        // ماركر للمحطة الأقرب برمز مميز
        const closestMarker = L.marker([closestStation.lat, closestStation.lng], {
            icon: L.icon({
                iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41]
            })
        }).addTo(map);
        closestMarker.bindPopup(`<h5 style="color:red;">⭐ أقرب محطة</h5><h5>${closestStation.name}</h5><p>${closestStation.location}</p><p>الوقود: ${closestStation.available_fuels.join(', ')}</p><p style="color:green; font-weight:bold;">المسافة: ${distance.toFixed(1)} كم</p>`).openPopup();
        markers.push(closestMarker);
    }
    
    // إضافة باقي المحطات بلون عادي
    nearest.slice(1, 10).forEach(station => {
        const distance = calculateDistance(userLocation[0], userLocation[1], station.lat, station.lng);
        const marker = L.marker([station.lat, station.lng], {
            icon: L.icon({
                iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-yellow.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41]
            })
        }).addTo(map);
        marker.bindPopup(`<h5>${station.name}</h5><p>${station.location}</p><p>الوقود: ${station.available_fuels.join(', ')}</p><p>المسافة: ${distance.toFixed(1)} كم</p>`);
        markers.push(marker);
    });
    
    // عرض المحطات الأقرب في القائمة
    displayStations(nearest);
    currentStations = nearest; // تعيين المحطات الحالية
}

async function fetchStationsData() {
    try {
        const response = await fetch('stations.json'); 
        const data = await response.json();
        
        let baseStations = data.gas_stations || [];
        let customStations = JSON.parse(localStorage.getItem('customStations')) || [];
        
        stations = [...baseStations, ...customStations];
        currentStations = stations; // تعيين المحطات الحالية
        
        if(document.getElementById('stationsContainer')) {
            displayStations(stations);
        }
        // تهيئة الخريطة بعد تحميل البيانات
        if(document.getElementById('map')) {
            initMap();
        }
    } catch (error) {
        console.error("خطأ في جلب البيانات:", error);
    }
}

function displayStations(filteredStations) {
    const container = document.getElementById('stationsContainer');
    const resultsCount = document.getElementById('resultsCount');
    if(!container) return;

    container.innerHTML = '';
    if(resultsCount) resultsCount.innerText = `${filteredStations.length} محطة موجودة`;

    filteredStations.forEach(station => {
        
        // التحقق من صحة رابط الخريطة
        const mapsUrl = (station.google_maps_url && station.google_maps_url.startsWith('http')) 
                        ? station.google_maps_url : `https://www.google.com/maps/search/${encodeURIComponent(station.name + ' ' + station.location)}`;

        container.innerHTML += `
            <div class="col-md-6 col-lg-4">
                <div class="card station-card shadow-sm border-0 h-100">
                    <div class="card-body d-flex flex-column">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <h5 class="card-title fw-bold text-primary mb-0">${station.name}</h5>
                        </div>
                        <p class="text-muted small mb-2"><i class="fas fa-map-marker-alt me-1"></i> ${station.location}</p>
                        
                        <div class="mb-2">
                            ${station.has_gas_cng === "غاز" ? '<span class="gas-badge"><i class="fas fa-leaf"></i> متاح غاز طبيعي</span>' : ''}
                        </div>

                        <div class="mb-3">
                            ${station.available_fuels.map(f => `<span class="fuel-tag">${f}</span>`).join('')}
                        </div>
                        <div class="d-flex justify-content-between align-items-center mt-auto">
                            <div class="text-warning small"><i class="fas fa-star"></i> ${station.rating}</div>
                            <a href="${mapsUrl}" target="_blank" class="btn btn-outline-primary btn-sm rounded-pill">الخريطة</a>
                        </div>
                    </div>
                </div>
            </div>`;
    });
}

function togglePriceSidebar() {
    document.getElementById('priceSidebar')?.classList.toggle('active');
}

function resetFilters() {
    // تحديث البيانات مع الحفاظ على الفلاتر الحالية
    filterStations();
}

function filterStations() {
    const searchTerm = document.getElementById('searchInput')?.value.toLowerCase() || "";
    const fuelTerm = document.getElementById('fuelFilter')?.value || "";

    const filtered = currentStations.filter(s => {
        const matchesName = s.name.toLowerCase().includes(searchTerm) || s.location.toLowerCase().includes(searchTerm);
        const matchesFuel = fuelTerm === "" || (fuelTerm === "غاز" ? s.has_gas_cng === "غاز" : s.available_fuels.includes(fuelTerm));
        return matchesName && matchesFuel;
    });
    displayStations(filtered);
}

document.getElementById('searchInput')?.addEventListener('input', filterStations);
document.getElementById('fuelFilter')?.addEventListener('change', filterStations);
document.getElementById('locateBtn')?.addEventListener('click', getLocation);
document.getElementById('refreshBtn')?.addEventListener('click', () => {
    if (userLocation) {
        showNearestStations();
    } else {
        displayStations(stations);
    }
});

fetchStationsData();

document.getElementById('adminLoginForm')?.addEventListener('submit', function(e) {
e.preventDefault();
const user = document.getElementById('adminUser').value;
const pass = document.getElementById('adminPass').value;
if(user === "Ahmed_Y" && pass === "Ay123"
    || (user === "Esraa" && pass === "Er123")
    || (user === "Naglaa" && pass === "Na123")
    || (user === "Ahmed_M" && pass === "Am123")
    || (user === "Amr" && pass === "Aa123")
) {
    localStorage.setItem('isAdmin', 'true');
    window.location.href = 'admin.html';
    } 
    else {
        document.getElementById('loginError').classList.remove('d-none');
    }
});
