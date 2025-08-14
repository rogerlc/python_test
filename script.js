let preguntasFalladas = [];

// Diccionario general de palabras
const diccionario = {
  install: "instalar",
  version: "versión",
  python: "Python",
  environment: "entorno",
  pyenv: "pyenv (gestor de versiones Python)",
  create: "crear",
  new: "nuevo",
  specific: "específico",
  list: "listar",
  all: "todos",
  terminal: "terminal",
  sessions: "sesiones",
  projects: "proyectos"
};

// Generar preguntas dinámicamente
window.onload = function() {
  const quizDiv = document.getElementById('quiz');
  preguntas.forEach((q, index) => {
    const div = document.createElement('div');
    div.className = 'pregunta';
    div.dataset.index = index;

    let html = `<p>${index+1}. ${q.question}</p>`;
    const tipo = Array.isArray(q.correct) && q.correct.length>1 ? 'checkbox' : 'radio';

    q.options.forEach(opt => {
      html += `<label><input type="${tipo}" name="q${index}" value="${opt}"> ${opt}</label><br>`;
    });

    html += `<div class="explicacion">${q.explanation || ''}</div>`;

    // Contenedores para traducciones
    html += `<div class="traduccion" id="translation-${index}"></div>`;
    html += `<div class="traduccion" id="traduccionSeleccion-${index}"></div>`;

    // Botones individuales de cada pregunta
    html += `
      <div class="botones-pregunta">
        <button onclick="leerPregunta(preguntas[${index}].question)">🔊 Read Question</button>
        <button onclick="leerPreguntaLento(preguntas[${index}].question)">🐢 Read & Translate Slow</button>
        <button onclick="traducirPregunta(${index})">🌐 Translate</button>
        <button onclick="translateWord(${index})">🔍 Translate Word</button>
        <button onclick="checkPronunciation(${index})">🎤 Check Pronunciation</button>
      </div>
    `;

    div.innerHTML = html;
    quizDiv.appendChild(div);
  });
};

// Leer pregunta
function leerPregunta(texto){
  const speech = new SpeechSynthesisUtterance(texto);
  speech.lang = 'en-US';
  window.speechSynthesis.speak(speech);
}

function leerPreguntaLento(texto){
  const speech = new SpeechSynthesisUtterance(texto);
  speech.lang = 'en-US';
  speech.rate = 0.4;
  window.speechSynthesis.speak(speech);
}

// Traducir pregunta completa
function traducirPregunta(idx){
  const cont = document.getElementById(`translation-${idx}`);
  if(!preguntas[idx].fullTranslation){ cont.innerText='Traducción no disponible.'; return; }
  cont.innerText = cont.innerText ? '' : preguntas[idx].fullTranslation;
}

// Traducir palabra seleccionada
function translateWord(idx){
  const selection = window.getSelection().toString().trim().toLowerCase();
  const cont = document.getElementById(`traduccionSeleccion-${idx}`);
  if(!selection){ cont.innerText='Please select a word first.'; return; }

  if(preguntas[idx].translations && preguntas[idx].translations[selection]){
    cont.innerText = preguntas[idx].translations[selection];
  } else if(diccionario[selection]){
    cont.innerText = diccionario[selection];
  } else {
    cont.innerText = `No translation found for "${selection}".`;
  }
}

// Pronunciation por pregunta
function checkPronunciation(idx){
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if(!SpeechRecognition){ alert("Your browser does not support Speech Recognition."); return; }

  const recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.start();

  recognition.onresult = function(event){
    const spokenText = event.results[0][0].transcript.toLowerCase().trim();
    const expectedText = preguntas[idx].question.toLowerCase().trim();

    const spokenWords = spokenText.split(/\s+/);
    const expectedWords = expectedText.split(/\s+/);
    const wrongWords = expectedWords.filter(w => !spokenWords.includes(w));

    let ventana = window.open('', '_blank');
    let contenido = `<html><head><title>Pronunciation Result</title>
      <style>body{font-family:sans-serif;padding:20px;} button{margin:3px;padding:5px 10px;border-radius:5px;cursor:pointer;}</style>
      </head><body>`;
    
    contenido += `<h2>Expected: ${preguntas[idx].question}</h2>`;
    contenido += `<h2>You said: ${event.results[0][0].transcript}</h2>`;

    if(wrongWords.length===0){
      contenido += `<p style="color:green;">🎉 Congratulations! You pronounced everything correctly.</p>`;
    } else {
      contenido += `<p style="color:red;">❌ Words you mispronounced:</p><ul>`;
      wrongWords.forEach(w=>{
        contenido += `<li>${w} <button onclick="const s=new SpeechSynthesisUtterance('${w}'); s.lang='en-US'; window.speechSynthesis.speak(s);">🔊 Hear</button></li>`;
      });
      contenido += `</ul>`;
    }

    contenido += `<button onclick="window.close()">❌ Close</button></body></html>`;
    ventana.document.write(contenido);
    ventana.document.close();
  };

  recognition.onerror = function(event){
    alert("Error in Speech Recognition: " + event.error);
  };
}

// Calificar examen
function checkPronunciation(idx) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    alert("Your browser does not support Speech Recognition.");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.continuous = true; // Escucha continuamente

  let silenceTimer;

  recognition.onresult = function (event) {
    // Tomamos el último resultado final
    const lastResultIndex = event.results.length - 1;
    const spokenText = event.results[lastResultIndex][0].transcript.toLowerCase().trim();
    const expectedText = preguntas[idx].question.toLowerCase().trim();

    // Separar palabras y detectar errores
    const spokenWords = spokenText.split(/\s+/);
    const expectedWords = expectedText.split(/\s+/);
    const wrongWords = expectedWords.filter(w => !spokenWords.includes(w));

    // Mostrar resultados en ventana emergente
    let ventana = window.open('', '_blank');
    let contenido = `<html><head><title>Pronunciation Result</title>
      <style>body { font-family:sans-serif; padding:20px; } button { margin:3px; padding:5px 10px; border-radius:5px; cursor:pointer; }</style>
      </head><body>`;
    contenido += `<h2>Expected: ${preguntas[idx].question}</h2>`;
    contenido += `<h2>You said: ${spokenText}</h2>`;

    if (wrongWords.length === 0) {
      contenido += `<p style="color:green;">🎉 Congratulations! You pronounced everything correctly.</p>`;
    } else {
      contenido += `<p style="color:red;">❌ Words you mispronounced:</p><ul>`;
      wrongWords.forEach(w => {
        contenido += `<li>${w} <button onclick="const s=new SpeechSynthesisUtterance('${w}'); s.lang='en-US'; window.speechSynthesis.speak(s);">🔊 Hear</button></li>`;
      });
      contenido += `</ul>`;
    }

    contenido += `<button onclick="window.close()">❌ Close</button></body></html>`;
    ventana.document.write(contenido);
    ventana.document.close();

    recognition.stop(); // detener reconocimiento después de procesar
  };

  recognition.onend = function () {
    clearTimeout(silenceTimer);
  };

  recognition.onerror = function (event) {
    alert("Error in Speech Recognition: " + event.error);
  };

  recognition.start();

  // Detectar 3 segundos de silencio para detener
  recognition.onspeechend = function () {
    clearTimeout(silenceTimer);
    silenceTimer = setTimeout(() => recognition.stop(), 3000);
  };
}


// Reiniciar examen
function reiniciar(){
  document.querySelectorAll('input').forEach(inp=>{ inp.checked=false; inp.parentElement.classList.remove('correct','incorrect'); });
  document.querySelectorAll('.explicacion').forEach(div=> div.style.display='none');
  document.querySelectorAll('.traduccion').forEach(div=> div.innerText='');
  preguntasFalladas=[];
}

// Repaso preguntas falladas
function repaso(){
  if(preguntasFalladas.length===0){ alert('No failed questions to review.'); return; }
  let nuevaVentana = window.open('', '_blank');
  let contenido = `<html><head><title>Repaso</title><style>body{font-family:sans-serif;padding:20px;} label.correct{background:#d4edda;color:#155724;font-weight:bold;display:block;padding:5px;border-radius:4px;} label.incorrect{background:#f8d7da;color:#721c24;font-weight:bold;display:block;padding:5px;border-radius:4px;} button{margin:5px;padding:10px 20px;border:none;border-radius:5px;cursor:pointer;background:#4CAF50;color:white;}</style></head><body>`;
  contenido += `<h1>Preguntas Falladas</h1><button onclick="window.close()" style="background:#f44336;color:white;">❌ Close</button>`;
  preguntasFalladas.forEach((q,idx)=>{
    contenido += `<div class="pregunta"><p>${idx+1}. ${q.question}</p>`;
    q.options.forEach(opt=>{
      contenido += `<label><input type="radio" name="q${idx}" value="${opt}"> ${opt}</label><br>`;
    });
    contenido += `</div><hr>`;
  });
  contenido += `<button onclick="calificarRepaso()">✅ Calificar Repaso</button>`;
  contenido += `<script>
    const preguntasFalladasWindow=${JSON.stringify(preguntasFalladas)};
    function calificarRepaso(){
      let correctas=0;
      preguntasFalladasWindow.forEach((q,i)=>{
        const div=document.getElementsByClassName('pregunta')[i];
        const inputs=div.querySelectorAll('input');
        const correcta=Array.isArray(q.correct)?q.correct:[q.correct];
        let seleccion=[];
        inputs.forEach(inp=>{if(inp.checked) seleccion.push(inp.value);});
        let acierto=seleccion.length===correcta.length && seleccion.every(r=>correcta.includes(r));
        inputs.forEach(inp=>{
          const label=inp.parentElement;
          label.classList.remove('correct','incorrect');
          if(correcta.includes(inp.value)) label.classList.add('correct');
          else if(inp.checked && !correcta.includes(inp.value)) label.classList.add('incorrect');
        });
        if(acierto) correctas++;
      });
      alert('You got '+correctas+' out of '+preguntasFalladasWindow.length+' correct.');
    }
  <\/script>`;
  contenido += `</body></html>`;
  nuevaVentana.document.write(contenido);
  nuevaVentana.document.close();
}

// Cerrar ventana examen
function cerrarVentana(){ window.open('','_self').close(); }
