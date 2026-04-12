let welcomeBox = document.getElementById('welcome-box');
let detailsBox = document.getElementById('details-box');
let loadingMsg = document.getElementById('loading-msg');
let errorMsg = document.getElementById('error-msg');
let countryInput = document.getElementById('country-input');
let searchMsg = document.getElementById('search-msg');

let allPeople = [];

function weatherDesc(code) {
  if (code <= 1) return 'Clear';
  if (code <= 48) return 'Cloudy';
  if (code <= 65 || (code >= 80 && code <= 82)) return 'Rain';
  if (code <= 77 || (code >= 85 && code <= 86)) return 'Snow';
  if (code >= 95) return 'Thunderstorm';
  return 'Unknown';
}

document.getElementById('theme-toggle').addEventListener('click', function () {
  document.body.classList.toggle('dark');
  this.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
});

async function loadPeople() {
  let res = await fetch('https://randomuser.me/api/?results=50');
  let data = await res.json();
  allPeople = data.results;
}

loadPeople();

async function showPersonDetails(person) {
  welcomeBox.style.display = 'none';
  detailsBox.style.display = 'none';
  errorMsg.style.display = 'none';
  loadingMsg.style.display = 'block';

  try {
    let weatherRes = await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + person.location.coordinates.latitude + '&longitude=' + person.location.coordinates.longitude + '&current_weather=true');
    let weatherData = await weatherRes.json();

    let radioRes = await fetch('https://de1.api.radio-browser.info/json/stations/bycountrycodeexact/' + person.nat + '?limit=1&order=clickcount&reverse=true');
    let radioData = await radioRes.json();

    document.getElementById('person-img').src = person.picture.large;
    document.getElementById('person-name').textContent = person.name.first + ' ' + person.name.last;
    document.getElementById('person-location').textContent = person.location.city + ', ' + person.location.country;

    if (weatherData.current_weather) {
      let temp = Math.round(weatherData.current_weather.temperature);
      let condition = weatherDesc(weatherData.current_weather.weathercode);
      document.getElementById('weather-val').textContent = temp + '°C, ' + condition;
    } else {
      document.getElementById('weather-val').textContent = 'Unknown';
    }

    if (radioData.length > 0) {
      document.getElementById('radio-val').innerHTML = '<a href="' + radioData[0].url_resolved + '" target="_blank">Listen live</a>';
    } else {
      document.getElementById('radio-val').textContent = 'No station found';
    }

    loadingMsg.style.display = 'none';
    detailsBox.style.display = 'block';

  } catch (err) {
    console.log('Error:', err);
    loadingMsg.style.display = 'none';
    errorMsg.textContent = 'Failed to fetch data. Try again.';
    errorMsg.style.display = 'block';
    welcomeBox.style.display = 'block';
  }
}

document.getElementById('meet-btn').addEventListener('click', function () {
  if (allPeople.length === 0) return;
  let randomIndex = Math.floor(Math.random() * allPeople.length);
  showPersonDetails(allPeople[randomIndex]);
});

document.getElementById('search-btn').addEventListener('click', function () {
  let input = countryInput.value.trim().toLowerCase();

  if (!input) {
    searchMsg.textContent = 'Please type a country name.';
    searchMsg.style.display = 'block';
    return;
  }

  let matches = allPeople.filter(function (person) {
    return person.location.country.toLowerCase().includes(input);
  });

  if (matches.length === 0) {
    searchMsg.textContent = 'No person found from "' + countryInput.value + '". Try another country.';
    searchMsg.style.display = 'block';
    return;
  }

  searchMsg.style.display = 'none';
  let picked = matches[Math.floor(Math.random() * matches.length)];
  showPersonDetails(picked);
});

document.getElementById('meet-again-btn').addEventListener('click', function () {
  welcomeBox.style.display = 'block';
  detailsBox.style.display = 'none';
  countryInput.value = '';
  loadPeople();
});
