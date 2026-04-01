let welcomeBox = document.getElementById('welcome-box');
let detailsBox = document.getElementById('details-box');
let loadingMsg = document.getElementById('loading-msg');
let errorMsg = document.getElementById('error-msg');
let meetBtn = document.getElementById('meet-btn');
let meetAgainBtn = document.getElementById('meet-again-btn');

function getWeatherDesc(code) {
  if (code <= 1) return 'Clear';
  if (code <= 48) return 'Cloudy'; 
  if (code <= 65 || (code >= 80 && code <= 82)) return 'Rain';
  if (code <= 77 || (code >= 85 && code <= 86)) return 'Snow';
  if (code >= 95) return 'Thunderstorm';
  return 'Unknown';
}

async function fetchPerson() {
  welcomeBox.style.display = 'none';
  detailsBox.style.display = 'none';
  errorMsg.style.display = 'none';
  loadingMsg.style.display = 'block';
  
  try {
    let personResponse = await fetch('https://randomuser.me/api/');
    let personData = await personResponse.json();
    let person = personData.results[0];
    
    let lat = person.location.coordinates.latitude;
    let lon = person.location.coordinates.longitude;
    let countryCode = person.nat; 
    
    let countryResponse = await fetch('https://restcountries.com/v3.1/alpha/' + countryCode);
    let countryData = await countryResponse.json();
    let country = countryData[0];
    
    let languageCode = 'en'; 
    if (country.languages) {
      let keys = Object.keys(country.languages);
      languageCode = keys[0];
    }
    
    let weatherResponse = await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon + '&current_weather=true');
    let weatherData = await weatherResponse.json();
    
    let translationResponse = await fetch('https://api.mymemory.translated.net/get?q=Hello&langpair=en|' + languageCode);
    let translationData = await translationResponse.json();
    let helloText = translationData.responseData.translatedText;
    
    let radioResponse = await fetch('https://de1.api.radio-browser.info/json/stations/bycountrycodeexact/' + countryCode + '?limit=1&order=clickcount&reverse=true');
    let radioData = await radioResponse.json();
    
    document.getElementById('person-img').src = person.picture.large;
    document.getElementById('person-name').textContent = person.name.first + ' ' + person.name.last;
    document.getElementById('person-location').textContent = person.location.city + ', ' + person.location.country;
    
    let temp = Math.round(weatherData.current_weather.temperature);
    let condition = getWeatherDesc(weatherData.current_weather.weathercode);
    document.getElementById('weather-val').textContent = temp + '°C, ' + condition;
    
    document.getElementById('hello-val').textContent = helloText;
    
    if (radioData.length > 0) {
      document.getElementById('radio-val').innerHTML = '<a href="' + radioData[0].url_resolved + '" target="_blank">Listen live</a>';
    } else {
      document.getElementById('radio-val').textContent = "No station found";
    }
    
    loadingMsg.style.display = 'none';
    detailsBox.style.display = 'block';
    
  } catch (error) {
    loadingMsg.style.display = 'none';
    errorMsg.style.display = 'block';
    welcomeBox.style.display = 'block';
  }
}

meetBtn.addEventListener('click', fetchPerson);
meetAgainBtn.addEventListener('click', fetchPerson);
