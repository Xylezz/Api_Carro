const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// ===== BASE DE DATOS EN MEMORIA =====
let carros = [
  { id: 1, marca: "Toyota", modelo: "Corolla", año: 2020, color: "Blanco", precio: 15000 },
  { id: 2, marca: "Honda", modelo: "Civic", año: 2019, color: "Negro", precio: 16000 },
  { id: 3, marca: "Mazda", modelo: "3", año: 2021, color: "Rojo", precio: 20000 }
];
let nextId = 4;

// ===== API =====

// Obtener todos los carros
app.get("/api/carros", (req, res) => {
  res.json(carros);
});

// Obtener un carro por ID
app.get("/api/carros/:id", (req, res) => {
  const carro = carros.find(c => c.id === parseInt(req.params.id));
  if (!carro) return res.status(404).json({ error: "Carro no encontrado" });
  res.json(carro);
});

// Agregar carro
app.post("/api/carros", (req, res) => {
  const { marca, modelo, año, color, precio } = req.body;
  const nuevoCarro = { id: nextId++, marca, modelo, año, color, precio };
  carros.push(nuevoCarro);
  res.status(201).json(nuevoCarro);
});

// Eliminar carro
app.delete("/api/carros/:id", (req, res) => {
  const id = parseInt(req.params.id);
  carros = carros.filter(c => c.id !== id);
  res.json({ mensaje: "Carro eliminado" });
});

// ===== FRONTEND =====
app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <title>API de Carros</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; font-family: 'Segoe UI', sans-serif; }
        body { background: linear-gradient(135deg,#1e3c72,#2a5298); color:#333; min-height:100vh; display:flex; flex-direction:column; align-items:center; padding:20px;}
        h1 { color:white; font-size:2.5rem; margin-bottom:20px; text-shadow:2px 2px 5px rgba(0,0,0,0.3);}
        form { background:white; padding:20px; border-radius:12px; box-shadow:0 6px 15px rgba(0,0,0,0.2); display:flex; flex-wrap:wrap; gap:15px; margin-bottom:30px; max-width:800px;}
        form input, form button { flex:1 1 200px; padding:10px; border-radius:8px; border:1px solid #ccc; font-size:1rem; }
        form input:focus { border-color:#2a5298; box-shadow:0 0 6px rgba(42,82,152,0.3);}
        form button { background:#2a5298; color:white; border:none; cursor:pointer; transition:0.3s;}
        form button:hover { background:#1e3c72; }
        #carros { display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:20px; width:100%; max-width:1000px;}
        .car-card { background:white; padding:20px; border-radius:15px; box-shadow:0 6px 12px rgba(0,0,0,0.15); transition:transform 0.2s;}
        .car-card:hover { transform:translateY(-5px);}
        .car-card h3 { margin-bottom:10px; color:#2a5298;}
        .car-card p { margin:5px 0; font-size:0.95rem; color:#555;}
        .delete-btn { margin-top:10px; background:#e74c3c; color:white; border:none; padding:8px 12px; border-radius:8px; cursor:pointer; font-size:0.9rem; transition:0.3s;}
        .delete-btn:hover { background:#c0392b;}
      </style>
    </head>
    <body>
      <h1>🚗 API de Carros</h1>

      <form id="carForm">
        <input type="text" id="marca" placeholder="Marca" required>
        <input type="text" id="modelo" placeholder="Modelo" required>
        <input type="number" id="año" placeholder="Año" required>
        <input type="text" id="color" placeholder="Color" required>
        <input type="number" id="precio" placeholder="Precio (USD)" required>
        <button type="submit">Agregar Carro</button>
      </form>

      <section id="carros"></section>

      <script>
        const form = document.getElementById('carForm');
        const carrosContainer = document.getElementById('carros');

        async function cargarCarros() {
          const res = await fetch('/api/carros');
          const data = await res.json();
          carrosContainer.innerHTML = data.map(car => \`
            <div class="car-card">
              <h3>\${car.marca} \${car.modelo}</h3>
              <p><b>Año:</b> \${car.año}</p>
              <p><b>Color:</b> \${car.color}</p>
              <p><b>Precio:</b> $\${car.precio}</p>
              <button class="delete-btn" onclick="eliminarCarro(\${car.id})">Eliminar</button>
            </div>
          \`).join('');
        }

        form.addEventListener('submit', async e => {
          e.preventDefault();
          const nuevoCarro = {
            marca: document.getElementById('marca').value,
            modelo: document.getElementById('modelo').value,
            año: document.getElementById('año').value,
            color: document.getElementById('color').value,
            precio: document.getElementById('precio').value
          };
          await fetch('/api/carros', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nuevoCarro)
          });
          form.reset();
          cargarCarros();
        });

        async function eliminarCarro(id) {
          await fetch(\`/api/carros/\${id}\`, { method: 'DELETE' });
          cargarCarros();
        }

        cargarCarros();
      </script>
    </body>
    </html>
  `);
});

// ===== INICIAR SERVIDOR =====
app.listen(PORT, () => {
  console.log(`✅ API de carros corriendo en http://localhost:${PORT}`);
});
