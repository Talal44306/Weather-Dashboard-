// API Configuration - YOU MUST GET YOUR OWN KEY FROM openweathermap.org
const API_KEY = 'YOUR_API_KEY_HERE'; 
const BASE_URL = 'https://api.openweathermap.org/data/2.5';


// DOM Elements - Selecting HTML elements to manipulate
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const currentLocationBtn = document.getElementById('current-location-btn');/* يختار زر الموقع الحالي.
لجلب طقس موقع المستخدم الحالي.
*/

// Weather display elements
const currentCity = document.getElementById('current-city');
const currentTemp = document.getElementById('current-temp');
const currentIcon = document.getElementById('current-icon');

// State variables
let isCelsius = true; // Default temperature unit
let searchHistory = []; // Array to store search history
let currentWeatherData = null; // Store current weather data

// Weather icon mapping - Convert API codes to Font Awesome icons
const weatherIcons = {
    '01d': 'fas fa-sun',     // Clear sky day
    '01n': 'fas fa-moon',    // Clear sky night
    '02d': 'fas fa-cloud-sun', 
    '10d': 'fas fa-cloud-sun-rain',
    '13d': 'fas fa-snowflake'
    // Add more as needed
}/*
const for variables that won't change, let for those that will

API endpoints are stored as constants

DOM elements are selected once and reused

State variables track the application state

Icon mapping object makes it easy to switch icons
*/ 

// Initialize the app when page loads
function initApp() {
    // Load search history from localStorage
    searchHistory = JSON.parse(localStorage.getItem('weatherSearchHistory')) || [];
   
    /*
JSON.parse يحوّل النص إلى Array.

إذا لم توجد بيانات → نستخدم مصفوفة فارغة [].

📌 الهدف: الاحتفاظ بالمدن التي بحث عنها المستخدم سابقًا حتى بعد إغلاق الصفحة.
*/

    // Set default city from localStorage or use 'London'
    const defaultCity = localStorage.getItem('defaultWeatherCity') || 'London';
    
    // Fetch weather for default city 
    fetchWeatherByCity(defaultCity);
    /*
    تستدعي دالة (غير معروضة هنا) لجلب بيانات الطقس من API.

هذه الخطوة تجعل التطبيق يعرض الطقس مباشرة عند الفتح 🌤️
    */ 

    // Set up event listeners
    setupEventListeners();
    
/*تفصل منطق الأحداث (Events) في دالة خاصة.

يجعل الكود أنظف وأسهل صيانة.  */

    // Render search history
    renderSearchHistory();
//تعرض المدن التي تم البحث عنها سابقًا في الواجهة.

}

// Set up all event listeners
//هذه الدالة مسؤولة عن تفاعل المستخدم مع الواجهة.
function setupEventListeners() {
    // Search button click
    searchBtn.addEventListener('click', handleSearch);
    
    // Enter key in search input
    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
    /*إذا ضغط المستخدم Enter داخل مربع الإدخال → يتم البحث.

تجربة مستخدم أفضل 👌*/ 
    
    // Current location button
    currentLocationBtn.addEventListener('click', getCurrentLocationWeather);
    //عند الضغط → يتم جلب طقس موقع المستخدم الحالي باستخدام Geolocation API.

    // Temperature unit toggle
    document.getElementById('toggle-unit-btn').addEventListener('click', toggleTemperatureUnit);
    /* زر لتبديل وحدة الحرارة:

Celsius ↔ Fahrenheit*/ 
}

// Initialize the app when page loads
/*هذه الدالة مسؤولة عن تشغيل التطبيق عند تحميل الصفحة
(عادة تُستدعى عند window.onload).*/

function initApp() {
    // Load search history from localStorage
    searchHistory = JSON.parse(localStorage.getItem('weatherSearchHistory')) || [];
    
/*
localStorage.getItem(...) يجلب البيانات المحفوظة من المتصفح.

البيانات محفوظة كنص (String) → نستخدم JSON.parse لتحويلها إلى Array.

إذا لم توجد بيانات → نستخدم مصفوفة فارغة [].

📌 الهدف: الاحتفاظ بسجل المدن التي بحث عنها المستخدم سابقًا.*/


    // Set default city from localStorage or use 'London'
    const defaultCity = localStorage.getItem('defaultWeatherCity') || 'London';
    
    /*يحاول جلب مدينة محفوظة مسبقًا.

إذا لم يجدها → يستخدم London كقيمة افتراضية.
*/

    // Fetch weather for default city
    fetchWeatherByCity(defaultCity);
    
    /*تستدعي دالة مسؤولة عن جلب بيانات الطقس من الـ API.

هذا يجعل التطبيق يعرض الطقس مباشرة عند فتحه 🌤️*/


    // Set up event listeners
    setupEventListeners();
    
/*تجمع كل الأحداث في مكان واحد.

تنظيم ممتاز للكود وسهل التعديل لاحقًا.
*/

    // Render search history
    renderSearchHistory();

   // تعرض المدن التي تم البحث عنها سابقًا في واجهة المستخدم.    

}

// Set up all event listeners
function setupEventListeners() {
    // Search button click
    searchBtn.addEventListener('click', handleSearch);
    //هذه الدالة تتحكم في تفاعل المستخدم مع التطبيق.
    //عند الضغط على زر البحث → يتم تنفيذ handleSearch().

    // Enter key in search input
    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });

    /*إذا ضغط المستخدم Enter داخل مربع الإدخال → يتم البحث.

تجربة مستخدم أفضل 👌*/ 
    
    // Current location button
    currentLocationBtn.addEventListener('click', getCurrentLocationWeather);
    
    //يجلب طقس موقع المستخدم الحالي باستخدام GBS.


    // Temperature unit toggle
    document.getElementById('toggle-unit-btn').addEventListener('click', toggleTemperatureUnit);

    /*Celsius (°C)

Fahrenheit (°F)*/
}

// Fetch weather data by city name
async function fetchWeatherByCity(city) {
    try {
        showLoading(true);//تُظهر Spinner أو رسالة "Loading..."
        // لتحسين تجربة المستخدم أثناء جلب البيانات ⏳
        /*دالة غير متزامنة (async) لجلب الطقس باستخدام اسم المدينة.
تعتمد على await للتعامل مع طلبات API.
*/


        // Get coordinates for the city first
        const geoResponse = await fetch(
            `${BASE_URL}/weather?q=${city}&appid=${API_KEY}`
        /*نستخدم API الطقس نفسه لجلب:
        إحداثيات المدينة  
        اسمها الصحيح.   
        السبب: التوقعات الجوية تحتاج إحداثيات، وليس اسم المدينة فقط.
        */
        );
        
        if (!geoResponse.ok) {
            throw new Error('City not found');
        }
        /*إذا كانت المدينة غير موجودة أو حصل خطأ (404 مثلاً)
        نرمي خطأ يتم التقاطه في catch.
        */

        
        const geoData = await geoResponse.json();
        /*نحصل على كائن يحتوي:
        coord.lat → خط العرض
        coord.lon → خط الطول
        name → الاسم الرسمي للمدينة
        */

        // Fetch current weather and forecast using coordinates
        const [weatherData, forecastData] = await Promise.all([
            fetchWeatherByCoords(geoData.coord.lat, geoData.coord.lon),
            fetchForecastByCoords(geoData.coord.lat, geoData.coord.lon)
        ]);

        /*Promise.all تنفذ الطلبين في نفس الوقت ⚡
            أسرع من تنفيذهم واحدًا بعد الآخر.
            النتائج:
            weatherData → الطقس الحالي
            forecastData → توقعات الأيام القاد
            */
        
        // Process and display the data
        currentWeatherData = weatherData;
        updateCurrentWeather(weatherData, geoData.name);
        updateForecast(forecastData);
        
        /*حفظ البيانات لاستخدامها لاحقًا (مثل تبديل الوحدات).
        تحديث واجهة المستخدم بالبيانات الجديدة.
        */

        // Add to search history
        addToSearchHistory(geoData.name);
       
    /*يحفظ المدينة في localStorage.
     يسمح للمستخدم بالرجوع للبحث السابق بسهولة.
*/


    } catch (error) {
        showError(`Unable to fetch weather: ${error.message}`);
        /*
أي خطأ (مدينة غير موجودة، مشكلة شبكة...)

يتم عرض رسالة واضحة للمستخدم ❌*/
    } finally {
        showLoading(false);
    }
            /*
        تُنفّذ دائمًا سواء نجح الطلب أو فشل.
     تضمن عدم بقاء الـ loading ظاهرًا.
    */
}


// Fetch weather by latitude and longitude
//تجلب الطقس باستخدام الإحداثيات.
async function fetchWeatherByCoords(lat, lon) {
    const response = await fetch(
        `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
    );
    /*lat → خط العرض
    lon → خط الطول
    units=metric → درجة الحرارة بالسيلسيوس*/

    if (!response.ok) throw new Error('Weather data fetch failed');
    //في حال فشل الطلب يتم رمي خطأ.
    return await response.json();
    //تُرجع بيانات الطقس على شكل JSON
}

//part 4
// Update current weather display with new data
function updateCurrentWeather(data, cityName) {
    // Update city name
    currentCity.textContent = cityName;
    
    // Update date
    document.getElementById('current-date').textContent = formatDate(new Date());
    
    // Update temperature (convert if needed)
    const temp = isCelsius ? data.main.temp : celsiusToFahrenheit(data.main.temp);
    currentTemp.textContent = Math.round(temp);
    
    // Update weather icon
    const iconCode = data.weather[0].icon;
    currentIcon.innerHTML = `<i class="${weatherIcons[iconCode] || 'fas fa-question'}"></i>`;
    
    // Update weather condition
    document.getElementById('current-condition').textContent = 
        data.weather[0].description;
    
    // Update other details
    const windSpeed = isCelsius ? 
        (data.wind.speed * 3.6).toFixed(1) + ' km/h' : 
        (data.wind.speed * 2.237).toFixed(1) + ' mph';
    
    document.getElementById('wind-speed').textContent = windSpeed;
    document.getElementById('humidity').textContent = `${data.main.humidity}%`;
    document.getElementById('pressure').textContent = `${data.main.pressure} hPa`;
}

// Update 5-day forecast
function updateForecast(data) {
    const forecastContainer = document.getElementById('forecast-container');
    forecastContainer.innerHTML = '';
    
    // Filter to get one forecast per day (at 12:00)
    const dailyForecasts = [];
    
    for (let i = 0; i < data.list.length; i++) {
        const forecast = data.list[i];
        const date = new Date(forecast.dt * 1000);
        
        // If it's 12:00, add to daily forecasts
        if (date.getHours() === 12) {
            dailyForecasts.push(forecast);
            
            // Stop when we have 5 days
            if (dailyForecasts.length === 5) break;
        }
    }
    
    // Create forecast cards
    dailyForecasts.forEach(forecast => {
        const date = new Date(forecast.dt * 1000);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        
        const highTemp = isCelsius ? 
            Math.round(forecast.main.temp_max) :
            Math.round(celsiusToFahrenheit(forecast.main.temp_max));
        
        const card = document.createElement('div');
        card.className = 'forecast-card';
        card.innerHTML = `
            <div class="forecast-day">${dayName}</div>
            <div class="forecast-icon">
                <i class="${weatherIcons[forecast.weather[0].icon] || 'fas fa-question'}"></i>
            </div>
            <div class="forecast-temp">
                <div class="temp-high">${highTemp}°</div>
            </div>
            <div class="forecast-condition">${forecast.weather[0].description}</div>
        `;
        
        forecastContainer.appendChild(card);
    });
}

//part 5
// Convert Celsius to Fahrenheit
function celsiusToFahrenheit(celsius) {
    return (celsius * 9/5) + 32;
}

// Format date to readable string
function formatDate(date) {
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    return date.toLocaleDateString('en-US', options);
}

// Show error message to user
function showError(message) {
    // Create error element
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    
    // Style it
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #f44336;
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 1000;
    `;
    
    // Add to page
    document.body.appendChild(errorDiv);
    
    // Remove after 5 seconds
    setTimeout(() => errorDiv.remove(), 5000);
}

// Show loading indicator
function showLoading(isLoading) {
    if (isLoading) {
        const loader = document.createElement('div');
        loader.id = 'loading-overlay';
        loader.innerHTML = `
            <div class="loader">
                <i class="fas fa-cloud-sun fa-spin"></i>
                <p>Loading...</p>
            </div>
        `;
        document.body.appendChild(loader);
    } else {
        const loader = document.getElementById('loading-overlay');
        if (loader) loader.remove();
    }
}

//part 6
// Add city to search history
function addToSearchHistory(city) {
    // Remove if already exists (case insensitive)
    searchHistory = searchHistory.filter(item => 
        item.toLowerCase() !== city.toLowerCase()
    );
    
    // Add to beginning
    searchHistory.unshift(city);
    
    // Keep only last 5 cities
    if (searchHistory.length > 5) {
        searchHistory = searchHistory.slice(0, 5);
    }
    
    // Save to localStorage
    localStorage.setItem('weatherSearchHistory', JSON.stringify(searchHistory));
    
    // Update UI
    renderSearchHistory();
}

// Display search history
function renderSearchHistory() {
    const historyList = document.getElementById('history-list');
    historyList.innerHTML = '';
    
    if (searchHistory.length === 0) {
        historyList.innerHTML = '<p class="empty-history">No recent searches</p>';
        return;
    }
    
    searchHistory.forEach(city => {
        const item = document.createElement('div');
        item.className = 'history-item';
        item.textContent = city;
        
        // Click to search again
        item.addEventListener('click', () => {
            fetchWeatherByCity(city);
        });
        
        historyList.appendChild(item);
    });
}

//part 7
// Get weather for user's current location
function getCurrentLocationWeather() {
    if (!navigator.geolocation) {
        showError('Geolocation not supported by your browser');
        return;
    }
    
    // Request user's location
    navigator.geolocation.getCurrentPosition(
        // Success callback
        async (position) => {
            try {
                showLoading(true);
                const { latitude, longitude } = position.coords;
                
                // Get city name from coordinates (reverse geocoding)
                const geoResponse = await fetch(
                    `https://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${API_KEY}`
                );
                
                const geoData = await geoResponse.json();
                const cityName = geoData[0]?.name || 'Your Location';
                
                // Fetch weather
                const [weatherData, forecastData] = await Promise.all([
                    fetchWeatherByCoords(latitude, longitude),
                    fetchForecastByCoords(latitude, longitude)
                ]);
                
                // Update UI
                currentWeatherData = weatherData;
                updateCurrentWeather(weatherData, cityName);
                updateForecast(forecastData);
                
                // Add to history
                addToSearchHistory(cityName);
                
            } catch (error) {
                showError(`Location error: ${error.message}`);
            } finally {
                showLoading(false);
            }
        },
        // Error callback
        (error) => {
            showError(`Location access denied: ${error.message}`);
        }
    );
}

//part8
// Toggle between Celsius and Fahrenheit
function toggleTemperatureUnit() {
    isCelsius = !isCelsius;
    
    // Update button text
    const unitBtn = document.getElementById('toggle-unit-btn');
    unitBtn.innerHTML = `<i class="fas fa-temperature-low"></i> ${isCelsius ? '°F / °C' : '°C / °F'}`;
    
    // Update unit display
    document.querySelector('.unit').textContent = isCelsius ? '°C' : '°F';
    
    // Update all temperatures if data exists
    if (currentWeatherData) {
        updateCurrentWeather(currentWeatherData, currentCity.textContent);
        updateForecast(currentWeatherData);
    }
}

//part 9
// Handle search button click
function handleSearch() {
    const city = cityInput.value.trim();
    
    if (!city) {
        showError('Please enter a city name');
        return;
    }
    
    fetchWeatherByCity(city);
    cityInput.value = ''; // Clear input
}

// Initialize app when DOM is fully loaded
document.addEventListener('DOMContentLoaded', initApp);