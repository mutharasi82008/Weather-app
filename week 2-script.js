const sampleWeather = {
  city: "Chennai,TN,IN",
  current: { date: "2026-11-22", temp: 31, condition: "sunny", feels: 35, humidity: 54, rise: "6:00am", set: "6:30pm" },
  daily: [
    { date: "2026-11-23", temp: 30, condition: "sunny", feels: 32, humidity: 55, rise: "5:35am", set: "6:30pm" },
    { date: "2026-11-24", temp: 28, condition: "rainy", feels: 30, humidity: 80, rise: "5:30am", set: "6:25pm" },
    { date: "2026-11-25", temp: 32, condition: "cloudy", feels: 35, humidity: 60, rise: "6:00am", set: "6:30pm" },
    { date: "2026-11-26", temp: 25, condition: "storm", feels: 31, humidity: 65, rise: "5:28am", set: "6:20pm" },
    { date: "2026-11-27", temp: 10, condition: "snow", feels: 32, humidity: 55, rise: "6:00am", set: "6:30pm" },
    { date: "2026-11-28", temp: 28, condition: "rainy", feels: 30, humidity: 85, rise: "6:00am", set: "6:30pm" },
    { date: "2026-11-29", temp: 32, condition: "cloudy", feels: 35, humidity: 60, rise: "5:00am", set: "6:30pm" }
  ]
};
function emptysearch(event){
  event.preventDefault();
  const input=document.getElementById("cityinput")
  const msg=document.getElementById("typesomething")
  const city=input.value.trim();
  if(city==""){
msg.textcontent="You Are Requested To Type The City Name To Load The Page";
input.focus();
return ;
  }
  msg.textcontent="";
  citylabel=tittlecase(city.toLowerCase());
  
}
let unit = "C"; 
let selected = -1;
let cityLabel = sampleWeather.city; 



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
  document.getElementById("feels").innerHTML = "🌡️ Feels Like ~" + formatTemp(data.feels);
  document.getElementById("humidity").innerHTML = "💧 Humidity ~" + data.humidity + "%";
  document.getElementById("rise").innerHTML = "🌅 Sun Rise " + data.rise + "(ist)";
  document.getElementById("set").innerHTML = "🌇 SunSet " + data.set + "(ist)";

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
  render();
}

function handleSearch(event) {
  event.preventDefault(); 
  const input = document.getElementById("cityinput");
  const city = input.value.trim();

  if (city === "") { 
    input.focus();
    alert("You Are Requested To Type The City Name To Load The Page");
    return;
  }

  cityLabel = titleCase(city.toLowerCase()); 
  render();
}

document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("searchform").addEventListener("submit", handleSearch);
  document.getElementById("unitbtn").addEventListener("click", toggleUnit);
  render();
});
