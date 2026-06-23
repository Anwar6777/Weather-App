from flask import Flask, jsonify, request, abort
from flask_cors import CORS
import requests
from os import getenv
from dotenv import load_dotenv
from datetime import datetime, timezone, timedelta
app = Flask(__name__)
CORS(app)

load_dotenv("./.env")
api_key =  getenv("API_KEY")
url = "http://api.openweathermap.org/data/2.5/weather"


@app.route("/fetch_weather", methods=["POST"])
def fetch_weather():
    try:
        req = request.get_json() 
        params = {
                'q': req["city"],
                "APPID": api_key
        }
        data = {}
        res = requests.get(url, params=params)
        data["code"] = res.status_code
        print(res.status_code, res.json())
        result = res.json()
        if res.status_code == 200:
            data["weatherId"] = f"{result["weather"][0]["id"]}"
            data["location"] = f"{result["name"]}, {result["sys"].get("country", result["name"])}"
            data["datetime"] = [result['dt'], datetime.fromtimestamp(result['dt'], tz=timezone(timedelta(seconds=result['timezone']))).strftime("%A, %d %B %Y ·%I:%M %p")]
            data["temperature"] = f"{(result["main"]["temp"]-273.15):.0f}°C"
            data["weather_condition"] = f"{result["weather"][0]["description"].title()}"
            data["feels_like"] = f"Feels like {(result["main"]["feels_like"]-273.15):.0f}°C"
            data["wind_quality"] = "Good Air" if result["wind"]["speed"] < 10 else "Bad Air" if result["wind"]["speed"] < 20 else "Hazardous Air"
            data["humidity"] = f"{result['main']["humidity"]}%"
            data["windspeed"] = f"{(result['wind']["speed"]*1.609):.0f} km/h"
            data["pressure"] = f"{result['main']["pressure"]} hPa"
            sunrise = datetime.fromtimestamp(result['sys']["sunrise"], tz=timezone(timedelta(seconds=result['timezone'])))
            data["sunrise"] = [result['sys']['sunrise'],f"{sunrise.strftime("%A, %d %B %Y %I:%M %p")}"]
            sunset = datetime.fromtimestamp(result['sys']["sunset"], tz=timezone(timedelta(seconds=result['timezone'])))
            data["sunset"] = [result['sys']['sunset'],f"{sunset.strftime("%A, %d %B %Y %I:%M %p")}"]
            return jsonify(data), 200
        return res.json(), 200
    except requests.exceptions.Timeout as e:
        data["message"] = "Timeout"
        return jsonify(data), data["code"]
    except requests.exceptions.ConnectionError as e:
        data["message"] = "ConnectionError"
        return jsonify(data), data["code"]
    except requests.exceptions.HTTPError as e:
        data["message"] = "HTTPError"
        return jsonify(data), data["code"]
    except ValueError as e:
        print(e)
        data["message"] = "Invalid Json"
        return jsonify(data), data["code"]
    except Exception as e:
        print(e)
        data["message"] = "Unexpected Error"
        return jsonify(data), data["code"]
if __name__ == "__main__":
    app.run(debug= True)