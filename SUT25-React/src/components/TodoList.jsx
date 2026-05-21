import { useState, useEffect } from "react";
import TodoInput from "./TodoInput";
import TodoItem from "./TodoItem";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

function TodoList() {
  const [todos, setTodos] = useState(
    JSON.parse(localStorage.getItem("todos")) || [
      {
        id: 1,
        text: "Lära mig React",
        done: true,
        category: "studier",
        deadline: "2026-04-01",
      },
      {
        id: 2,
        text: "Bygga en todo-app",
        done: false,
        category: "arbete",
        deadline: "2026-03-28",
      },
      {
        id: 3,
        text: "Spara todos i localStorage",
        done: true,
        category: "studier",
        deadline: "2026-03-30",
      },
    ],
  );

  const [selectedCategory, setSelectedCategory] = useState("");
  const [sortBy, setSortBy] = useState("none");

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  function addTodo(text, category, deadline) {
    const trimmed = text.trim();
    if (!trimmed) return;

    const newTodo = {
      id: Date.now(),
      text: trimmed,
      done: false,
      category: category || "",
      deadline: deadline || "",
    };

    setTodos((prevTodos) => [...prevTodos, newTodo]);
  }

  function toggleTodo(id) {
    setTodos((prevTodos) =>
      prevTodos.map((todo) =>
        todo.id === id ? { ...todo, done: !todo.done } : todo,
      ),
    );
  }

  function deleteTodo(id) {
    setTodos((prevTodos) => prevTodos.filter((todo) => todo.id !== id));
  }

  function handleDragEnd(result) {
    const { source, destination } = result;
    if (!destination) return;
    if (
      source.index === destination.index &&
      source.droppableId === destination.droppableId
    ) {
      return;
    }
    if (selectedCategory || sortBy !== "none") return;

    setTodos((prevTodos) => {
      const updated = [...prevTodos];
      const [moved] = updated.splice(source.index, 1);
      updated.splice(destination.index, 0, moved);
      return updated;
    });
  }

  const filteredTodos = todos.filter((todo) => {
    if (!selectedCategory) return true;
    return todo.category === selectedCategory;
  });

  const sortedTodos = [...filteredTodos].sort((a, b) => {
    if (sortBy === "deadline") {
      if (!a.deadline && !b.deadline) return 0;
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      if (a.deadline < b.deadline) return -1;
      if (a.deadline > b.deadline) return 1;
      return 0;
    }

    if (sortBy === "status") {
      if (a.done === b.done) return 0;
      return a.done ? 1 : -1;
    }

    return 0;
  });

  return (
    <div className="app">
      <h1>Petter to-review list</h1>

      <div className="controls">
        <label>
          Filtrera kategori:&nbsp;
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">Alla</option>
            <option value="arbete">Arbete</option>
            <option value="privat">Privat</option>
            <option value="studier">Studier</option>
          </select>
        </label>

        <label style={{ marginLeft: "1rem" }}>
          Sortera:&nbsp;
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="none">Ingen</option>
            <option value="deadline">Deadline</option>
            <option value="status">Status (klar/ej klar)</option>
          </select>
        </label>
      </div>

      <TodoInput onAddTodo={addTodo} />

      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="todo-list">
          {(provided) => (
            <ul ref={provided.innerRef} {...provided.droppableProps}>
              {sortedTodos.map((todo, index) => (
                <Draggable
                  key={todo.id}
                  draggableId={String(todo.id)}
                  index={index}
                >
                  {(provided, snapshot) => (
                    <li
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      className={`todo-item ${todo.done ? "done" : ""} ${snapshot.isDragging ? "dragging" : ""}`}
                    >
                      <TodoItem
                        id={todo.id}
                        text={todo.text}
                        done={todo.done}
                        category={todo.category}
                        deadline={todo.deadline}
                        onToggle={toggleTodo}
                        onDelete={deleteTodo}
                      />
                    </li>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
            </ul>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
}

export default TodoList;
