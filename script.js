let temperatureChart;
let humidityChart;
let windChart;


async function searchLocation(){


    const query =
    document.getElementById("searchInput").value;


    if(query.trim() === ""){

        alert("Please enter a location");

        return;

    }



    try{


        // API 1 - Open Meteo Geocoding

        const geoURL =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1`;


        const geoResponse =
        await fetch(geoURL);


        const geoData =
        await geoResponse.json();



        if(!geoData.results || geoData.results.length === 0){

            throw new Error("No location found");

        }



        const place =
        geoData.results[0];




        // API 2 - Weather

        const weatherURL =

        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m&hourly=temperature_2m&forecast_days=1`;



        const weatherResponse =
        await fetch(weatherURL);



        const weatherData =
        await weatherResponse.json();





        // Display

        document.getElementById("location").textContent =
        place.name;


        document.getElementById("country").textContent =
        place.country;


        document.getElementById("population").textContent =
        place.population
        ?
        place.population.toLocaleString()
        :
        "No Data";


        document.getElementById("temperature").textContent =
        weatherData.current.temperature_2m + " °C";






        // Remove old charts

        if(temperatureChart)
            temperatureChart.destroy();

        if(humidityChart)
            humidityChart.destroy();

        if(windChart)
            windChart.destroy();





        // Temperature Chart

        temperatureChart = new Chart(

        document.getElementById("temperatureChart"),

        {

            type:"line",

            data:{

                labels:
                weatherData.hourly.time.map(
                    t=>t.substring(11,16)
                ),

                datasets:[{

                    label:"Temperature °C",

                    data:
                    weatherData.hourly.temperature_2m

                }]

            }

        });





        // Humidity Chart

        humidityChart = new Chart(

        document.getElementById("humidityChart"),

        {

            type:"bar",

            data:{

                labels:["Humidity"],

                datasets:[{

                    label:"%",

                    data:[
                    weatherData.current.relative_humidity_2m
                    ]

                }]

            }

        });





        // Wind Chart

        windChart = new Chart(

        document.getElementById("windChart"),

        {

            type:"radar",

            data:{

                labels:["Wind"],

                datasets:[{

                    label:"km/h",

                    data:[
                    weatherData.current.wind_speed_10m
                    ]

                }]

            }

        });



    }


    catch(error){

        console.error(error);

        alert("Unable to find location");

    }


}