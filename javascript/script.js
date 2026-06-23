document.getElementById("searchbtn").addEventListener("click", () => {
  val = document.getElementById("cityname").value
  if (val != "") {
    fetch_weather(val);
  }
})

document.addEventListener("DOMContentLoaded", () => {
  fetch_weather("Gola Gokarannath")
});


async function fetch_weather(city_name) {
  try {
    const city_data = { "city": city_name }
    const response = await fetch("http://127.0.0.1:5000/fetch_weather", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(city_data)
    });

    document.body.classList.add("fade-out");
    await new Promise(resolve => setTimeout(resolve, 300));
    const data = await response.json();
    if (data["code"] == 200) {
      img1 = document.createElement("img")
      img1.src = "./assets/icons/mid_temperature.png"
      img1.style.width = "10px"
      img1.id = "feels_alike_img"
      img1.style.height = "16px"
      img2 = document.createElement("img")
      img2.src = "./assets/icons/leaf.png"
      img2.style.width = "20px"
      img2.style.height = "15px"
      document.getElementById("location").innerText = data["location"]
      document.getElementById("date-time").innerText = data["datetime"].at(1)
      document.getElementById("temperature").innerText = data["temperature"]
      document.getElementById("weather_condition").innerText = data["weather_condition"]

      document.getElementById("feels_like").innerText = ""
      feelse_like_text = document.createTextNode(" " + data["feels_like"]);
      document.getElementById("feels_like").appendChild(img1)
      document.getElementById("feels_like").appendChild(feelse_like_text)

      document.getElementById("wind_quality").innerText = ""
      wind_quality_text = document.createTextNode(data["wind_quality"]);
      document.getElementById("wind_quality").appendChild(img2)
      document.getElementById("wind_quality").appendChild(wind_quality_text)
      document.getElementById("temp").innerText = data["temperature"]
      document.getElementById("hum").innerText = data["humidity"]
      document.getElementById("windspeed").innerText = data["windspeed"]
      document.getElementById("pressure").innerText = data["pressure"]

      WINDOW = 1800
      const dt = data["datetime"].at(0)
      const sunrise_time = data["sunrise"].at(0)
      const sunset_time = data["sunset"].at(0)
      const weatherId = data["weatherId"]

      const day_bg = "url('./assets/background/main_background.png')"
      const night_bg = "url('./assets/background/night_background.png')"
      const sunrise_bg = "url('./assets/background/surise.jpg')"
      const sunset_bg = "url('./assets/background/sunset.jpg')"

      const rainy = "url('./assets/background/rain.jpg')"
      const cloudy = "url('./assets/background/foggy.png')"
      const winter = "url('./assets/background/winter.jpg')"

      const day = "url('./assets/weather/sunny.png')"
      const night = "url('./assets/weather/night.png')"
      const cloud = "url('./assets/weather/cloud.jpg')"
      const rain = "url('./assets/weather/rainy.png')"

      if (weatherId >= 200 && weatherId < 600) {
        document.body.style.backgroundImage = rainy;
        document.getElementById("weather").style.backgroundImage = rain;
      } else if (Math.abs(dt - sunrise_time) <= WINDOW) {
        document.body.style.backgroundImage = sunrise_bg;
        document.getElementById("weather").style.backgroundImage = day;
      } else if (Math.abs(dt - sunset_time) <= WINDOW) {
        document.body.style.backgroundImage = sunset_bg;
        document.getElementById("weather").style.backgroundImage = day;
      } else if (weatherId >= 600 && weatherId < 700) {
        document.body.style.backgroundImage = winter;
        if ((sunrise_time < dt) && (dt < sunset_time)) {
          document.getElementById("weather").style.backgroundImage = day
        } else {
          document.getElementById("weather").style.backgroundImage = night;
        }
      } else if (weatherId >= 700 && weatherId < 900 && weatherId != 800) {
        document.body.style.backgroundImage = cloudy;
        document.getElementById("weather").style.backgroundImage = cloud;
      } else if ((sunrise_time < dt) && (dt < sunset_time)) {
        document.body.style.backgroundImage = day_bg;
        document.getElementById("weather").style.backgroundImage = day
      } else {
        document.body.style.backgroundImage = night_bg;
        document.getElementById("weather").style.backgroundImage = night;
      }

      const tempCelsius = data["temperature"].slice(0, data["temperature"].indexOf("°"))
      if (tempCelsius <= 15) {
        document.getElementById("feels_alike_img").src = "./assets/icons/low_temperature.png"
      } else if (tempCelsius >= 15 && tempCelsius <= 28) {
        document.getElementById("feels_alike_img").setAttribute("src", "./assets/icons/mid_temperature.png")
      } else {
        document.getElementById("feels_alike_img").src = "./assets/icons/high_temperature.png"
      }

      if ((sunrise_time < dt) && (dt < sunset_time)) {
        document.getElementById("temp_img").src = "./assets/icons/main_temperature.png"
      } else {
        document.getElementById("temp_img").src = "./assets/icons/night_temperature.png"
      }
    } else {
      text = data['message'].toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
      // console.log(data, error)
      swal("Error", text, 'error')
    }
    document.body.classList.remove("fade-out");

  } catch (error) {
    console.error('Error:', error);
    swal("Error", "Unexpected Error", 'error')
  }
}
