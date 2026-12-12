const sampleWeather = {
  city:"Chennai"
};
function emptysearch(event){
  event.preventDefault();
  const input=document.getElementById("cityinput")
  const msg=document.getElementById("typesomething")
  const city=input.value.trim();
  if(city==""){
msg.textcontent="✍️You Are Requested To Type The City Name To Load The Page";
input.focus();
return ;
  }
  msg.textcontent="";
  cityLabel=tittleCase(city.toLowerCase());
  
}
let unit = "C"; 
let selected = -1;
let cityLabel = sampleWeather.city; 
let currentlocation=null;
let savedcities=[];
function loadsav(){
  try{
    const list=JSON.parse(localStorage.getItem("savedcities"));
    savedcities=Array.isArray(list)?list:[];

  }catch(e){
    savedcities=[];
  }
}
function saved(){
  localStorage.setItem("savedcities",JSON.stringify(savedcities));
}
function savethis(){
  const status=document.getElementById("status");
  if(!currentlocation)return;
  const exists=savedcities.some(function(c){
    return c.name.toLowerCase()==currentlocation.name.toLowerCase();
  });
  if(exists){
    status.textContent="🔖 City Already Saved";
    return;
  }
 savedcities.push(currentlocation);
  saved();
  rendersaved();
  status.textContent=" ✅ Your Current City Is Saved";

}
function removefav(index){
  savedcities.splice(index,1);
  saved();
  rendersaved();

}
function rendersaved(){
  const box=document.getElementById("saved");
  //box.innerHTML="𝑺𝒂𝒗𝒆𝒅"
savedcities.forEach(function(city,i){
  const chip=document.createElement("span");
  chip.className="chip";
  const open=document.createElement("button");
  open.type="button";
  open.textContent=city.name;
  open.onclick=function(){loadbylocation(city)};
  const del=document.createElement("button");
  del.type="button";
  del.textContent="❌";
  del.setAttribute("aria-label","Remove"+city.name);
  del.onclick=function(){removefav(i)};
chip.appendChild(open);
chip.appendChild(del);
box.appendChild(chip);
});
}

async function getCoordinates(city) {

    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("⚠️Unable to find city,you may have entered an invalid city name");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        return null;
    }

    return data.results[0];
}
async function getWeather(lat, lon) {

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m,apparent_temperature&daily=weather_code,temperature_2m_max,temperature_2m_min,relative_humidity_2m_mean,sunrise,sunset&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to load weather");
    }

    return await response.json();
}
function convertWeatherData(data, city) {

    const current = data.current;
    const daily = data.daily;

    function getCondition(code) {

        if (code === 0) return "sunny";
        if (code <= 3) return "cloudy";
        if (code <= 48) return "cloudy";
        if (code <= 67) return "rainy";
        if (code <= 77) return "snow";
        if (code <= 82) return "rainy";
        if (code <= 86) return "snow";
        if (code <= 99) return "storm";
  return "cloudy";
    }

    function getTime(value) {
        return new Date(value).toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit"
        });
    }

    return {

        city: city,

        current: {
            date: current.time.slice(0, 10),
            temp: current.temperature_2m,
            condition: getCondition(current.weather_code),
            feels: current.apparent_temperature,
            humidity: current.relative_humidity_2m,
            rise: getTime(daily.sunrise[0]),
            set: getTime(daily.sunset[0])
        },

        daily: daily.time.map(function(date, i) {

            return {
                date: date,
                temp: daily.temperature_2m_max[i],
                condition: getCondition(daily.weather_code[i]),
                feels: daily.temperature_2m_min[i],
                humidity: daily.relative_humidity_2m_mean[i],

                rise: getTime(daily.sunrise[i]),
                set: getTime(daily.sunset[i])
            };

        })

    };
}
async function loadbylocation(location){
const status=document.getElementById("status");
try{
  status.textContent="⌛Loading.....";
  const data=await getWeather(location.latitude,location.longitude);
  const newweather=convertWeatherData(data,location.name);
  sampleWeather.city=newweather.city;
  sampleWeather.current=newweather.current;
  sampleWeather.daily=newweather.daily;
  cityLabel=location.name;
  currentlocation={
    name:location.name,
    latitude:location.latitude,
    longitude:location.longitude
  };
  selected=-1;
  localStorage.setItem("last",JSON.stringify(currentlocation));
  render();
  status.textContent="";
}
 catch(error) {
  console.error(error);
  status.textContent="⚠️Unable to load weather. Check your internet connection.";
 }
}
async function searchWeather(city) {

    const status = document.getElementById("status");

    const button = document.querySelector("#searchform button");

    try {

        status.textContent = "⌛Loading....";

        if (button) button.disabled = true;

        const location = await getCoordinates(city);

        if (!location) {
            status.textContent = "🚫City not found,You May Have Entered An Invalid City Name";
            await loadbylocation(location);
            return;
        }
await loadbylocation(location);
      }
      
     catch (error) {

        console.error(error);

        status.textContent =
            "⚠️Unable to load weather. Check your internet connection.";

    } finally {

        if (button) button.disabled = false;

    }
}


function getWeatherEmoji(condition) {
  const c = String(condition).toLowerCase();
  if (c.includes("storm") || c.includes("thunder")) return "⛈️";
  if (c.includes("rain") || c.includes("shower")) return "🌧️";
  if (c.includes("snow")) return "⛄";
  if (c.includes("partly")) return "🌤️";
  if (c.includes("cloud")) return "☁️";
  if (c.includes("sun") || c.includes("clear")) return "☀️";
  return "🌡️";
}

function background(condition){
  const c = String(condition).toLowerCase();
  if (c.includes("storm") || c.includes("thunder")) return "storm";
  if (c.includes("rain") || c.includes("shower")) return "rainy";
  if (c.includes("snow")) return "snow";
  if (c.includes("partly")) return "partly";
  if (c.includes("cloud")) return "cloudy";
  if (c.includes("sun") || c.includes("clear")) return "sunny";
 return "sunny";
}

function toFahrenheit(c) {
  return Math.round(c * 9 / 5 + 32);
}

function formatTemp(c) {
  const value = unit === "C" ? c : toFahrenheit(c);
  return value + "°" + unit;
}

function titleCase(text) {
  return text.split(" ").map(function (w) {
    return w.charAt(0).toUpperCase() + w.slice(1);
  }).join(" ");
}

function formatDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "long" }) + " " +
         d.getDate() + " " +
         d.toLocaleDateString("en-US", { month: "long" });
}

function renderCurrent(data) {
  document.querySelector(".current-temp").setAttribute("bg",background(data.condition))
  document.getElementById("place").innerHTML = "📌 " + cityLabel;
  document.getElementById("date").innerHTML = "📅 " + formatDate(data.date);
  document.getElementById("emoji").innerHTML = getWeatherEmoji(data.condition);
  document.getElementById("temp").innerHTML = formatTemp(data.temp);
  document.getElementById("condition").innerHTML = titleCase(data.condition);
  document.getElementById("feels").innerHTML = "🌡️ Feels Like " + formatTemp(data.feels);
  document.getElementById("humidity").innerHTML = "💧 Humidity " + data.humidity + "%";
  document.getElementById("rise").innerHTML = "🌅 Sun Rise " + data.rise + "(ist)";
  document.getElementById("set").innerHTML = "🌇 Sun Set " + data.set + "(ist)";

}

function renderForecast(days) {
  const box = document.querySelector(".forecast");
  box.querySelectorAll(".day-box").forEach(function (el) { el.remove(); });

  days.forEach(function (day, i) {
    const d = new Date(day.date + "T00:00:00");
    const label = d.toLocaleDateString("en-US", { weekday: "short" }) + "," + d.getDate();

    const div = document.createElement("div");
    div.id = "day" + (i + 1); 
    div.className = "day-box" + (i === selected ? " active" : "");
    div.innerHTML =
      '<p style="font-size: 30px;">' + label + "</p>" +
      getWeatherEmoji(day.condition) + "<br>" +
      formatTemp(day.temp);

    div.onclick = function () { 
      selected = i;
      render();
    };
    box.appendChild(div);
  });
}

function render() {
  const data = selected === -1 ? sampleWeather.current : sampleWeather.daily[selected];
  renderCurrent(data);
  renderForecast(sampleWeather.daily);
  document.getElementById("unitbtn").textContent = unit === "C" ? "To °F" : "To °C";
}


function nextDay() {
  if (selected < sampleWeather.daily.length - 1) selected++;
  render();
}

function previousDay() {
  if (selected > -1) selected--;
  render();
}

function toggleUnit() {
  unit = unit === "C" ? "F" : "C";
  localStorage.setItem("unit", unit);
  render();
}

function handleSearch(event) {
  event.preventDefault(); 
  const input = document.getElementById("cityinput");
  const city = input.value.trim();

  if (city === "") { 
    document.getElementById("status").textContent = "✍️ You Are Requested To Type The City Name To Load The Page";

    /*alert("You Are Requested To Type The City Name To Load The Page");*/
    input.focus();
    return;
  }
searchWeather(city);

}

document.addEventListener("DOMContentLoaded", function () {
  loadsav();
  rendersaved();
  unit=localStorage.getItem("unit") || "C";
  document.getElementById("searchform").addEventListener("submit", handleSearch);
  document.getElementById("unitbtn").addEventListener("click", toggleUnit);
  document.getElementById("fav").addEventListener("click", savethis);
  let last=null;

  try{
    const last=JSON.parse(localStorage.getItem("last"));
  }catch(e){}
    if(last && last.name)
      {
         loadbylocation(last);
      }
      else{
        searchWeather("chennai");
  }
});



