// Get elements from the HTML
let welcomeBox = document.getElementById('welcome-box');
let detailsBox = document.getElementById('details-box');
let loadingMsg = document.getElementById('loading-msg');
let errorMsg = document.getElementById('error-msg');
let meetBtn = document.getElementById('meet-btn');
let meetAgainBtn = document.getElementById('meet-again-btn');

// Keep it simple: 5 basic weather types
function getWeatherDesc(code) {
  if (code <= 1) return 'Clear';
  if (code <= 48) return 'Cloudy'; 
  if (code <= 65 || (code >= 80 && code <= 82)) return 'Rain';
  if (code <= 77 || (code >= 85 && code <= 86)) return 'Snow';
  if (code >= 95) return 'Thunderstorm';
  return 'Unknown';
}

async function fetchPerson() {
  // Hide other boxes and show the loading message
  welcomeBox.classList.add('hidden');
  detailsBox.classList.add('hidden');
  errorMsg.classList.add('hidden');
  loadingMsg.classList.remove('hidden');
  
  try {
    // 1. Get a random person from the API
    let personResponse = await fetch('https://randomuser.me/api/');
    let personData = await personResponse.json();
    let person = personData.results[0];
    
    // Get their location info so we can make the other API calls
    let lat = person.location.coordinates.latitude;
    let lon = person.location.coordinates.longitude;
    let countryCode = person.nat; 
    
    // 2. Get information about their country
    let countryResponse = await fetch('https://restcountries.com/v3.1/alpha/' + countryCode);
    let countryData = await countryResponse.json();
    let country = countryData[0];
    
    // Find what language they speak (just grab the first one)
    let languageCode = 'en'; 
    if (country.languages) {
      let keys = Object.keys(country.languages);
      languageCode = keys[0];
    }
    
    // 3. Get the local weather
    let weatherResponse = await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon + '&current_weather=true');
    let weatherData = await weatherResponse.json();
    
    // 4. Find out how to say "Hello" in their language
    let translationResponse = await fetch('https://api.mymemory.translated.net/get?q=Hello&langpair=en|' + languageCode);
    let translationData = await translationResponse.json();
    let helloText = translationData.responseData.translatedText;
    
    // 5. Get a local radio station
    let radioResponse = await fetch('https://de1.api.radio-browser.info/json/stations/bycountrycodeexact/' + countryCode + '?limit=1&order=clickcount&reverse=true');
    let radioData = await radioResponse.json();
    
    // -- Put all the data into the HTML screen --
    
    // Picture, Name, and Location
    document.getElementById('person-img').src = person.picture.large;
    document.getElementById('person-name').textContent = person.name.first + ' ' + person.name.last;
    document.getElementById('person-location').textContent = person.location.city + ', ' + person.location.country;
    
    // Weather
    let temp = Math.round(weatherData.current_weather.temperature);
    let condition = getWeatherDesc(weatherData.current_weather.weathercode);
    document.getElementById('weather-val').textContent = temp + '°C, ' + condition;
    
    // Hello Translation
    document.getElementById('hello-val').textContent = helloText;
    
    // Radio Station (Create a working link if one exists)
    if (radioData.length > 0) {
      document.getElementById('radio-val').innerHTML = '<a href="' + radioData[0].url_resolved + '" target="_blank">Listen live</a>';
    } else {
      document.getElementById('radio-val').textContent = "No station found";
    }
    
    // Hide the loading message and show the final result box!
    loadingMsg.classList.add('hidden');
    detailsBox.classList.remove('hidden');
    
  } catch (error) {
    // If anything fails, log it and show the error message inside the app
    console.log("Something went wrong:", error);
    loadingMsg.classList.add('hidden');
    errorMsg.classList.remove('hidden');
    welcomeBox.classList.remove('hidden');
  }
}

// When you click the buttons, run the fetchPerson function
meetBtn.addEventListener('click', fetchPerson);
meetAgainBtn.addEventListener('click', fetchPerson);
