const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Configuración de la conexión
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root', // Tu usuario de MySQL
    password: process.env.DB_PASSWORD || '', // Tu contraseña
    database: process.env.DB_NAME || 'tasks_db'
};

// Función para conectar (Pool de conexiones es mejor práctica)
const pool = mysql.createPool(dbConfig);

// RUTA DE PRUEBA: Obtener tareas
app.get('/tasks', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM tasks');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// RUTA DE PRUEBA: Crear tarea
app.post('/tasks', async (req, res) => {
    const { title } = req.body;
    try {
        const [result] = await pool.query('INSERT INTO tasks (title) VALUES (?)', [title]);
        res.json({ id: result.insertId, title, completed: 0 });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


// BORRAR TAREA
app.delete('/tasks/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM tasks WHERE id = ?', [req.params.id]);
        res.json({ message: 'Tarea eliminada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ACTUALIZAR (Marcar como completada)
app.put('/tasks/:id', async (req, res) => {
    const { completed } = req.body;
    try {
        await pool.query('UPDATE tasks SET completed = ? WHERE id = ?', [completed, req.params.id]);
        res.json({ message: 'Tarea actualizada' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(5000, () => console.log('Servidor MySQL corriendo en puerto 5000'));