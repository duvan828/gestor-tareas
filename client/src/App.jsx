import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  const [tasks, setTasks] = useState([])
  const [newTask, setNewTask] = useState('')

  // URL del Backend (Node.js + Express)
  const API_URL = 'http://localhost:5000/tasks'


  const fetchTasks = async () => {
    try {
      const response = await axios.get(API_URL)
      setTasks(response.data)
    } catch (error) {
      console.error("Error al conectar con el servidor:", error)
    }
  }

  // 1. LEER TAREAS (Al cargar la página)
  useEffect(() => {
    fetchTasks()
  }, [])

  // 2. CREAR TAREA
  const handleAddTask = async (e) => {
    e.preventDefault()
    if (!newTask.trim()) return // No permitir tareas vacías

    try {
      // Enviamos el título al backend
      const response = await axios.post(API_URL, { title: newTask })
      
      // Actualizamos la lista visualmente agregando la nueva tarea
      // (response.data contiene la tarea creada con su ID de MySQL)
      setTasks([...tasks, response.data])
      
      setNewTask('') // Limpiar input
    } catch (error) {
      console.error("Error al crear tarea:", error)
    }
  }

  // 3. BORRAR TAREA
  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`)
      
      // Filtramos la lista para quitar la tarea borrada
      setTasks(tasks.filter(task => task.id !== id))
    } catch (error) {
      console.error("Error al eliminar:", error)
    }
  }

  // 4. (Opcional) MARCAR COMO COMPLETADA
  // Nota: Para que esto funcione, necesitas la ruta PUT en tu backend
  const toggleComplete = async (task) => {
    try {
        const updatedStatus = !task.completed;
        await axios.put(`${API_URL}/${task.id}`, { completed: updatedStatus });
        
        // Actualizar UI
        setTasks(tasks.map(t => 
            t.id === task.id ? { ...t, completed: updatedStatus } : t
        ));
    } catch (error) {
        console.error("Error actualizando tarea", error);
    }
  }

  return (
    <div className="app-container">
      <div className="card">
        <h1>📝 Mis Tareas</h1>
        
        {/* Formulario */}
        <form onSubmit={handleAddTask} className="input-group">
          <input 
            type="text" 
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="¿Qué tienes pendiente hoy?"
          />
          <button type="submit">Agregar</button>
        </form>

        {/* Lista de Tareas */}
        <ul className="task-list">
          {tasks.length === 0 && <p className="empty-msg">No hay tareas pendientes 🎉</p>}
          
          {tasks.map((task) => (
            <li key={task.id} className={task.completed ? 'completed' : ''}>
              <span onClick={() => toggleComplete(task)}>
                {task.title}
              </span>
              <button 
                className="delete-btn" 
                onClick={() => handleDelete(task.id)}
              >
                🗑️
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default App