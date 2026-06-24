// app.js
// Mock Data Sources
const mockAQI = {
    current: 127,
    pollutants: {
        pm25: 35.4,
        pm10: 54,
        no2: 21.3,
        so2: 9.7,
        o3: 48.2,
        co: 0.7
    },
    location: "New York City",
    forecast: [120, 135, 128, 140, 130],
    healthAdvice: {
        good: ["Enjoy outdoor activities", "Open windows for ventilation"],
        moderate: ["Sensitive groups should reduce outdoor exertion", "Keep windows closed during peak hours"],
        unhealthy: ["Everyone should reduce outdoor activities", "Use air purifiers"],
        hazardous: ["Avoid all outdoor activities", "Use N95 masks when going out"]
    }
};

// DOM Elements
const elements = {
    aqiValue: document.querySelector('.aqi-value'),
    aqiLabel: document.querySelector('.aqi-label'),
    pollutantCards: document.querySelector('#pollutant-cards'),
    healthTips: document.querySelector('#health-tips'),
    newsFeed: document.querySelector('#news-feed'),
    mapContainer: document.querySelector('#map-container'),
    reportSection: null // will be assigned later
};

/* Data storage for historical sensor data */
const sensorDataHistory = [];

// Initialize Map
let map;
let selectedMarker = null;

const OPENWEATHER_API_KEY = 'b1b15e88fa797225412429c1c50c122a1'; // Demo API key from OpenWeatherMap (sample key)

async function fetchWeather(lat, lon) {
    try {
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric`);
        if (!response.ok) {
            throw new Error('Failed to fetch weather data');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Weather fetch error:', error);
        return null;
    }
}

function updateWeatherDisplays(weatherData) {
    if (!weatherData) {
        document.getElementById('weather-hero').textContent = 'Weather: Unable to load';
        document.getElementById('weather-forecast').textContent = 'Weather: Unable to load';
        return;
    }
    const description = weatherData.weather[0].description;
    const temp = weatherData.main.temp;
    const weatherText = `Weather: ${description.charAt(0).toUpperCase() + description.slice(1)}, ${temp}°C`;

    document.getElementById('weather-hero').textContent = weatherText;
    document.getElementById('weather-forecast').textContent = weatherText;
}

function initMap() {
    map = L.map('map-container').setView([22.8046, 86.2029], 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(map);
    
    // Add sample marker
    L.marker([22.8046, 86.2029])
        .addTo(map)
        .bindPopup('Main Monitoring Station<br>AQI: 127')
        .openPopup();

    // Initial weather fetch for default location
    fetchWeather(22.8046, 86.2029).then(updateWeatherDisplays);

    // Add click event listener to map
    map.on('click', async function(e) {
        const latlng = e.latlng;
        // For demo, map some latlng ranges to location names and AQI status
        let locationName = `Lat: ${latlng.lat.toFixed(3)}, Lng: ${latlng.lng.toFixed(3)}`;
        let aqiValue = 127;
        let aqiCategory = 'unhealthy';

        // Example: if clicked near Jamsedpur coordinates, show Jamsedpur unhealthy
        const jamsedpurLat = 22.8046;
        const jamsedpurLng = 86.2029;
        const distance = map.distance(latlng, L.latLng(jamsedpurLat, jamsedpurLng));
        if (distance < 20000) { // within 20 km
            locationName = 'Jamsedpur';
            aqiValue = 127;
            aqiCategory = 'unhealthy';
        }

        // Update location display
        const locationDisplay = document.getElementById('location-display');
        locationDisplay.textContent = `Location: ${locationName} - ${aqiCategory.charAt(0).toUpperCase() + aqiCategory.slice(1)}`;

        // Update AQI display
        updateAQIDisplay(aqiValue);

        // Update pollutant cards and health tips with mock data for demo
        updateUIWithSensorData({
            aqi: aqiValue,
            pollutants: mockAQI.pollutants
        });

        // Fetch and update weather data
        const weatherData = await fetchWeather(latlng.lat, latlng.lng);
        updateWeatherDisplays(weatherData);

        // Add or move marker to clicked location
        if (selectedMarker) {
            selectedMarker.setLatLng(latlng);
            selectedMarker.setPopupContent(`${locationName}<br>AQI: ${aqiValue}`);
        } else {
            selectedMarker = L.marker(latlng)
                .addTo(map)
                .bindPopup(`${locationName}<br>AQI: ${aqiValue}`)
                .openPopup();
        }
    });
}

// Initialize Chart
let qualityChart;
function initChart() {
    const ctx = document.getElementById('forecast-chart').getContext('2d');
    qualityChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Today', '+1 Day', '+2 Days', '+3 Days', '+4 Days'],
            datasets: [{
                label: 'AQI Forecast',
                data: mockAQI.forecast,
                borderColor: '#2c3e50',
                tension: 0.4,
                fill: true,
                backgroundColor: 'rgba(44, 62, 80, 0.1)'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { 
                    title: { display: true, text: 'AQI Value' },
                    beginAtZero: true
                }
            }
        }
    });
}

// Update AQI Display
function updateAQIDisplay(aqi) {
    elements.aqiValue.textContent = aqi;
    
    // Determine AQI category
    let category = 'moderate';
    if (aqi <= 50) category = 'good';
    else if (aqi <= 100) category = 'moderate';
    else if (aqi <= 150) category = 'unhealthy';
    else if (aqi <= 200) category = 'very-unhealthy';
    else category = 'hazardous';

    // Update display classes
    elements.aqiValue.parentElement.className = `aqi-display aqi-${category}`;
    elements.aqiLabel.textContent = category.toUpperCase();
}

// Generate Pollutant Cards
function generatePollutantCards(pollutants) {
    const pollutantsArr = [
        { name: 'PM2.5', value: pollutants.pm25, unit: 'μg/m³', safe: 12 },
        { name: 'PM10', value: pollutants.pm10, unit: 'μg/m³', safe: 54 },
        { name: 'NO₂', value: pollutants.no2, unit: 'ppb', safe: 53 },
        { name: 'SO₂', value: pollutants.so2, unit: 'ppb', safe: 35 },
        { name: 'O₃', value: pollutants.o3, unit: 'ppb', safe: 70 },
        { name: 'CO', value: pollutants.co, unit: 'ppm', safe: 9 }
    ];

    elements.pollutantCards.innerHTML = pollutantsArr.map(pollutant => `
        <div class="col-md-4 col-lg-3 mb-3">
            <div class="card h-100">
                <div class="card-body text-center">
                    <h5 class="card-title">${pollutant.name}</h5>
                    <div class="pollutant-value" style="color: ${getPollutantColor(pollutant.name, pollutant.value)};">
                        ${pollutant.value} ${pollutant.unit}
                    </div>
                    <small>Safe level: ${pollutant.safe}${pollutant.unit}</small>
                    <div class="progress mt-2" style="height: 5px;">
                        <div class="progress-bar" 
                             style="width: ${(pollutant.value / pollutant.safe) * 100}%">
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `).join('');

    // Animate pollutant values fade-in
    const values = document.querySelectorAll('.pollutant-value');
    values.forEach((val, index) => {
        val.style.animationDelay = `${index * 0.2}s`;
        val.classList.add('fadeInValue');
    });
}

// Helper function to get color based on pollutant and value
function getPollutantColor(name, value) {
    const thresholds = {
        'PM2.5': [12, 35.4, 55.4, 150.4],
        'PM10': [54, 154, 254, 354],
        'NO₂': [53, 100, 360, 649],
        'SO₂': [35, 75, 185, 304],
        'O₃': [70, 120, 180, 240],
        'CO': [4.4, 9.4, 12.4, 15.4]
    };
    const colors = ['#2a9d8f', '#e9c46a', '#f4a261', '#e76f51', '#d62828']; // green to red

    const t = thresholds[name];
    if (!t) return '#264653'; // default color

    if (value <= t[0]) return colors[0];
    if (value <= t[1]) return colors[1];
    if (value <= t[2]) return colors[2];
    if (value <= t[3]) return colors[3];
    return colors[4];
}

// Generate Health Tips
function generateHealthTips(category) {
    const tips = mockAQI.healthAdvice[category] || [];
    
    elements.healthTips.innerHTML = tips.map(tip => `
        <div class="col-md-6">
            <div class="health-tip p-3 mb-3 bg-white shadow-sm rounded">
                <i class="fas fa-info-circle me-2"></i>
                ${tip}
            </div>
        </div>
    `).join('');
}

// Generate News Feed
function generateNewsFeed() {
    const newsItems = [
        { 
            title: "New Air Quality Standards Implemented",
            content: "Government announces stricter regulations for industrial emissions...",
            time: "2h ago"
        },
        {
            title: "Wildfire Smoke Impacts Regional Air Quality",
            content: "Current wildfires causing elevated PM2.5 levels across the region...",
            time: "5h ago"
        }
    ];

    elements.newsFeed.innerHTML = newsItems.map(item => `
        <div class="news-item bg-white p-3 mb-3 rounded shadow-sm">
            <div class="d-flex justify-content-between">
                <h5>${item.title}</h5>
                <span class="text-muted">${item.time}</span>
            </div>
            <p class="mb-0">${item.content}</p>
        </div>
    `).join('');
}

// Fetch real sensor data and send to backend API
async function fetchSensorData() {
    // Simulate sensor readings for 4 sensors
    const sensorData = {
        aqi: Math.floor(100 + Math.random() * 50),
        pollutants: {
            pm25: parseFloat((Math.random() * 50).toFixed(1)),
            pm10: parseFloat((Math.random() * 60).toFixed(1)),
            no2: parseFloat((Math.random() * 40).toFixed(1)),
            so2: parseFloat((Math.random() * 20).toFixed(1)),
            o3: parseFloat((Math.random() * 70).toFixed(1)),
            co: parseFloat((Math.random() * 2).toFixed(2))
        },
        timestamp: new Date().toISOString()
    };

    // Send data to backend PHP API
    try {
        const response = await fetch('save_sensor_data.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sensorData)
        });
        const result = await response.json();
        if (!result.success) {
            console.error('Failed to save sensor data:', result.error);
        }
    } catch (error) {
        console.error('Error sending sensor data:', error);
    }

    return sensorData;
}

function storeSensorData(data) {
    sensorDataHistory.push(data);
    // Keep only last 100 records to limit memory usage
    if (sensorDataHistory.length > 100) {
        sensorDataHistory.shift();
    }
}

// Update forecast chart with historical AQI data
function updateHistoricalChart() {
    const labels = sensorDataHistory.map(d => d.timestamp.toLocaleTimeString());
    const data = sensorDataHistory.map(d => d.aqi);

    qualityChart.data.labels = labels;
    qualityChart.data.datasets[0].data = data;
    qualityChart.update();
}

// Update UI with live sensor data
function updateUIWithSensorData(data) {
    updateAQIDisplay(data.aqi);
    generatePollutantCards(data.pollutants);

    // Determine category for health tips
    let category = 'moderate';
    if (data.aqi <= 50) category = 'good';
    else if (data.aqi <= 100) category = 'moderate';
    else if (data.aqi <= 150) category = 'unhealthy';
    else if (data.aqi <= 200) category = 'very-unhealthy';
    else category = 'hazardous';

    generateHealthTips(category);
}

// Simulate real-time updates with sensor data fetching
async function simulateRealTimeUpdates() {
    const sensorData = await fetchSensorData();
    storeSensorData(sensorData);
    updateUIWithSensorData(sensorData);
    updateHistoricalChart();
}

window.addEventListener('load', () => {
    initMap();
    initChart();
    generateNewsFeed();

    // Initial fetch and update
    simulateRealTimeUpdates();

    // Update every 10 seconds
    setInterval(simulateRealTimeUpdates, 10000);

    // AI form event listener
    const aiForm = document.getElementById('ai-form');
    const aiInput = document.getElementById('ai-input');
    const aiResponse = document.getElementById('ai-response');

    aiForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = aiInput.value.trim();
        if (!query) return;

        aiResponse.textContent = 'Thinking...';

        setTimeout(() => {
            let response = "Sorry, I don't have an answer for that. Please try asking about air quality or pollutants.";
            const q = query.toLowerCase();
            if (q.includes('pm2.5') || q.includes('pm25')) {
                response = "PM2.5 refers to fine particulate matter smaller than 2.5 micrometers, which can penetrate deep into the lungs and affect health.";
            } else if (q.includes('aqi')) {
                response = "AQI stands for Air Quality Index, a measure used to communicate how polluted the air currently is or forecast to become.";
            } else if (q.includes('health')) {
                response = "Poor air quality can cause respiratory issues, cardiovascular problems, and worsen existing health conditions.";
            } else if (q.includes('protect')) {
                response = "To protect yourself, limit outdoor activities on high pollution days, use air purifiers indoors, and wear masks if necessary.";
            }

            aiResponse.textContent = response;
        }, 1500);

        aiInput.value = '';
    });
});

// Responsive Chart
window.addEventListener('resize', () => {
    qualityChart.resize();
});
