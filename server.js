const express = require("express");
const requestIp = require("request-ip");
const axios = require("axios");
const UAParser = require("ua-parser-js"); 

const app = express();
app.use(requestIp.mw());

async function getGeoLocation(ip) {
  try {
    const response = await axios.get(`https://ipapi.co/${ip}/json/`);
    return response.data;
  } catch (error) {
    console.error("Error al obtener ubicación:", error.message);
    return null;
  }
}

app.get("/", async (req, res) => {
  const ip = req.clientIp;
  const ipConsulta = ip === "::1" ? "8.8.8.8" : ip;
  const geoData = await getGeoLocation(ipConsulta);

 
  const parser = new UAParser(req.headers["user-agent"]);
  const deviceInfo = parser.getResult();

  const logData = {
    ip: ip,
    ciudad: geoData?.city || "Desconocida",
    region: geoData?.region || "Desconocida",
    pais: geoData?.country_name || "Desconocido",
    fecha: new Date().toISOString(),
    so: `${deviceInfo.os.name || "Desconocido"} ${deviceInfo.os.version || ""}`,
    navegador: `${deviceInfo.browser.name || "Desconocido"} ${deviceInfo.browser.version || ""}`,
    dispositivo: `${deviceInfo.device.vendor || "Desconocido"} ${deviceInfo.device.model || ""}`,
    tipo: deviceInfo.device.type || "Desktop"
  };

  console.log("Nuevo acceso:", logData);

  res.send(`
    <h2>✅ Registro de acceso</h2>
    <p><b>IP:</b> ${logData.ip}</p>
    <p><b>Ciudad:</b> ${logData.ciudad}</p>
    <p><b>Región:</b> ${logData.region}</p>
    <p><b>País:</b> ${logData.pais}</p>
    <p><b>Fecha:</b> ${logData.fecha}</p>
    <hr>
    <h2>📱 Dispositivo</h2>
    <p><b>Sistema operativo:</b> ${logData.so}</p>
    <p><b>Navegador:</b> ${logData.navegador}</p>
    <p><b>Dispositivo:</b> ${logData.dispositivo}</p>
    <p><b>Tipo:</b> ${logData.tipo}</p>
  `);
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});