import express from 'express';
import fetch from 'node-fetch';
import { HttpsProxyAgent } from 'https-proxy-agent';
import { JSDOM } from 'jsdom';

const router = express.Router();
const proxyAgent = new HttpsProxyAgent('http://14a5230dbbae6:9470d3d513@178.210.242.186:12323');

// Weather API route with real data from multiple sources
router.get('/:lat/:lon', async (req, res) => {
  try {
    const { lat, lon } = req.params;

    // Try multiple weather APIs for real data
    let weatherData = null;
    let source = 'sample';

    // 1. Try OpenWeatherMap first
    try {
      const apiKey = process.env.OPENWEATHER_API_KEY || 'demo_key';
      const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=imperial`;

      const response = await fetch(weatherUrl, {
        agent: proxyAgent,
        headers: {
          'User-Agent': 'GolfMasterPro/1.0'
        }
      });

      if (response.ok) {
        const data = await response.json();
        weatherData = {
          temperature: Math.round(data.main.temp),
          condition: data.weather[0].main,
          windSpeed: Math.round(data.wind.speed),
          windDirection: getWindDirection(data.wind.deg),
          humidity: data.main.humidity,
          source: 'openweathermap'
        };
        source = 'openweathermap';
      }
    } catch (owmError) {
      console.log('OpenWeatherMap failed, trying alternatives...');
    }

    // 2. Try WeatherAPI.com as backup
    if (!weatherData) {
      try {
        const apiKey = process.env.WEATHER_API_KEY || 'demo_key';
        const weatherUrl = `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${lat},${lon}`;

        const response = await fetch(weatherUrl, {
          agent: proxyAgent,
          headers: {
            'User-Agent': 'GolfMasterPro/1.0'
          }
        });

        if (response.ok) {
          const data = await response.json();
          weatherData = {
            temperature: Math.round(data.current.temp_f),
            condition: data.current.condition.text,
            windSpeed: Math.round(data.current.wind_mph),
            windDirection: data.current.wind_dir,
            humidity: data.current.humidity,
            source: 'weatherapi'
          };
          source = 'weatherapi';
        }
      } catch (waError) {
        console.log('WeatherAPI failed, trying more alternatives...');
      }
    }

    // 3. Try AccuWeather as final backup
    if (!weatherData) {
      try {
        const apiKey = process.env.ACCUWEATHER_API_KEY || 'demo_key';
        // First get location key
        const locationUrl = `https://dataservice.accuweather.com/locations/v1/cities/geoposition/search?apikey=${apiKey}&q=${lat},${lon}`;

        const locationResponse = await fetch(locationUrl, {
          agent: proxyAgent,
          headers: {
            'User-Agent': 'GolfMasterPro/1.0'
          }
        });

        if (locationResponse.ok) {
          const locationData = await locationResponse.json();
          const locationKey = locationData.Key;

          // Now get weather data
          const weatherUrl = `https://dataservice.accuweather.com/currentconditions/v1/${locationKey}?apikey=${apiKey}`;

          const weatherResponse = await fetch(weatherUrl, {
            agent: proxyAgent,
            headers: {
              'User-Agent': 'GolfMasterPro/1.0'
            }
          });

          if (weatherResponse.ok) {
            const weatherDataArray = await weatherResponse.json();
            const data = weatherDataArray[0];

            weatherData = {
              temperature: Math.round(data.Temperature.Imperial.Value),
              condition: data.WeatherText,
              windSpeed: Math.round(data.Wind.Speed.Imperial.Value),
              windDirection: data.Wind.Direction.English,
              humidity: data.RelativeHumidity,
              source: 'accuweather'
            };
            source = 'accuweather';
          }
        }
      } catch (accuError) {
        console.log('AccuWeather failed, trying web scraping...');
      }
    }

    // 4. Try web scraping from Weather.com as final option
    if (!weatherData) {
      try {
        console.log('Attempting to scrape weather data from weather.com...');

        // Convert lat/lon to approximate city name for Weather.com URL
        // In production, you'd use a geocoding service
        const weatherComUrl = `https://weather.com/weather/today/l/${lat},${lon}`;

        const response = await fetch(weatherComUrl, {
          agent: proxyAgent,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1'
          }
        });

        if (response.ok) {
          const html = await response.text();
          const dom = new JSDOM(html);
          const document = dom.window.document;

          // Extract weather data from Weather.com HTML
          // These selectors may need updating based on Weather.com's current structure
          const tempElement = document.querySelector('[data-testid="TemperatureValue"]') ||
                             document.querySelector('.CurrentConditions--tempValue--3a50n') ||
                             document.querySelector('[class*="tempValue"]');

          const conditionElement = document.querySelector('[data-testid="wxPhrase"]') ||
                                  document.querySelector('.CurrentConditions--phraseValue--2Z18W') ||
                                  document.querySelector('[class*="phraseValue"]');

          const windElement = document.querySelector('[data-testid="Wind"]') ||
                             document.querySelector('.Wind--windWrapper--3Ly7c') ||
                             document.querySelector('[class*="windWrapper"]');

          const humidityElement = document.querySelector('[data-testid="Humidity"]') ||
                                 document.querySelector('.Humidity--humidity--2XbO8') ||
                                 document.querySelector('[class*="humidity"]');

          // Parse the extracted data
          let temperature = 72;
          let condition = 'Partly Cloudy';
          let windSpeed = 8;
          let windDirection = 'SW';
          let humidity = 65;

          if (tempElement) {
            const tempText = tempElement.textContent || '';
<<<<<<< HEAD
            const tempMatch = tempText.match(/(\d+)°F/);
=======
            const tempMatch = tempText.match(/(\d+)°/);
>>>>>>> ba5305ed37710bc1fe1b63b6cca63dd80b6123e8
            if (tempMatch) {
              temperature = parseInt(tempMatch[1]);
            }
          }

          if (conditionElement) {
            condition = conditionElement.textContent?.trim() || 'Partly Cloudy';
          }

          if (windElement) {
            const windText = windElement.textContent || '';
            const windMatch = windText.match(/(\d+)\s*mph\s*(\w+)/);
            if (windMatch) {
              windSpeed = parseInt(windMatch[1]);
              windDirection = windMatch[2];
            }
          }

          if (humidityElement) {
            const humidityText = humidityElement.textContent || '';
            const humidityMatch = humidityText.match(/(\d+)%/);
            if (humidityMatch) {
              humidity = parseInt(humidityMatch[1]);
            }
          }

          weatherData = {
            temperature,
            condition,
            windSpeed,
            windDirection,
            humidity,
            source: 'weather.com'
          };
          source = 'weather.com';

          console.log('Successfully scraped weather data from Weather.com:', weatherData);
        }
      } catch (scrapeError) {
        console.log('Weather.com scraping failed, using sample data...');
      }
    }

    // Return real data if available, otherwise sample data
    if (weatherData) {
      res.json(weatherData);
    } else {
      // Fallback to sample data if all APIs fail
      res.json({
        temperature: 72,
        condition: 'Partly Cloudy',
        windSpeed: 8,
        windDirection: 'SW',
        humidity: 65,
        source: 'sample'
      });
    }

  } catch (error) {
    console.error('Weather API error:', error);
    // Return sample data on error
    res.json({
      temperature: 72,
      condition: 'Partly Cloudy',
      windSpeed: 8,
      windDirection: 'SW',
      humidity: 65,
      source: 'sample'
    });
  }
});

// Helper function to convert wind degrees to direction
function getWindDirection(degrees) {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(degrees / 22.5) % 16;
  return directions[index];
}

export default router;