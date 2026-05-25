const NOMBRE_HOJA = "Hoja 1"; 

// === FUNCIÓN POST: Recibe las respuestas del Formulario ===
function doPost(e) {
  try {
    const libro = SpreadsheetApp.getActiveSpreadsheet();
    const hoja = libro.getSheetByName(NOMBRE_HOJA);
    
    // CORRECCIÓN: Si la hoja está vacía, getLastColumn() da 0. Forzamos a que lea al menos 1 columna.
    let ultimaColumna = hoja.getLastColumn();
    if (ultimaColumna < 1) {
      ultimaColumna = 13; // Fecha + 12 preguntas
    }
    
    const headers = hoja.getRange(1, 1, 1, ultimaColumna).getValues()[0];
    const datosEntrantes = JSON.parse(e.postData.contents);
    const nuevaFila = [];
    
    for (let i = 0; i < headers.length; i++) {
      const encabezado = headers[i];
      if (encabezado === "Fecha" || encabezado === "") {
        if (i === 0) nuevaFila.push(new Date()); // Primera columna es Fecha
      } else {
        nuevaFila.push(datosEntrantes[encabezado] || ""); 
      }
    }
    
    hoja.appendRow(nuevaFila);
    
    return ContentService.createTextOutput(JSON.stringify({ "status": "success", "message": "Guardado." }))
                         .setMimeType(ContentService.MimeType.JSON);
                         
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ "status": "error", "message": error.toString() }))
                         .setMimeType(ContentService.MimeType.JSON);
  }
}

// === FUNCIÓN GET: Envía los datos acumulados al Panel de Gráficas ===
function doGet(e) {
  try {
    const libro = SpreadsheetApp.getActiveSpreadsheet();
    const hoja = libro.getSheetByName(NOMBRE_HOJA);
    
    const totalFilas = hoja.getLastRow();
    let totalColumnas = hoja.getLastColumn();
    
    if (totalColumnas < 1) totalColumnas = 13;
    
    if (totalFilas <= 1) {
      return ContentService.createTextOutput(JSON.stringify({ "status": "success", "totalRespuestas": 0, "datos": [] }))
                           .setMimeType(ContentService.MimeType.JSON);
    }
    
    const headers = hoja.getRange(1, 1, 1, totalColumnas).getValues()[0];
    const filasDatos = hoja.getRange(2, 1, totalFilas - 1, totalColumnas).getValues();
    
    const respuestasEstructuradas = filasDatos.map(fila => {
      const objetoRespuesta = {};
      headers.forEach((header, index) => {
        if (header === "Fecha") {
          objetoRespuesta[header] = Utilities.formatDate(new Date(fila[index]), "GMT-6", "yyyy-MM-dd HH:mm:ss");
        } else if (header !== "") {
          objetoRespuesta[header] = fila[index];
        }
      });
      return objetoRespuesta;
    });
    
    return ContentService.createTextOutput(JSON.stringify({
      "status": "success",
      "totalRespuestas": respuestasEstructuradas.length,
      "datos": respuestasEstructuradas
    }))
    .setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ "status": "error", "message": error.toString() }))
                         .setMimeType(ContentService.MimeType.JSON);
  }
}