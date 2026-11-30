export const getWeather = async (lat: number, lon: number) => {
  try {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
    const data = await res.json();
    return data.current_weather;
  } catch (e) { return "Could not fetch weather."; }
};

export const getWikipediaInfo = async (topic: string) => {
  try {
    const res = await fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${topic}`);
    const data = await res.json();
    return data.extract || "No information found.";
  } catch (e) { return "Error searching."; }
};