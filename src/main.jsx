import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  CalendarDays,
  CheckCircle2,
  Edit3,
  ListFilter,
  LogOut,
  Plus,
  Search,
  Trash2,
  UserPlus
} from "lucide-react";
import "./styles.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

const emptyTask = {
  title: "",
  description: "",
  status: "pendente",
  priority: "media",
  dueDate: ""
};

const statusLabels = {
  pendente: "Pendente",
  em_andamento: "Em andamento",
  concluida: "Concluida"
};

const priorityLabels = {
  baixa: "Baixa",
  media: "Media",
  alta: "Alta"
};

function App() {
  const [auth, setAuth] = useState(() => {
    const saved = localStorage.getItem("task-manager-auth");
    return saved ? JSON.parse(saved) : null;
  });
  const [mode, setMode] = useState("login");

  useEffect(() => {
    if (auth) {
      localStorage.setItem("task-manager-auth", JSON.stringify(auth));
    } else {
      localStorage.removeItem("task-manager-auth");
    }
  }, [auth]);

  if (!auth) {
    return <AuthScreen mode={mode} setMode={setMode} onAuth={setAuth} />;
  }

  return <Dashboard auth={auth} onLogout={() => setAuth(null)} />;
}

function AuthScreen({ mode, setMode, onAuth }) {
  const isRegister = mode === "register";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/auth/${isRegister ? "register" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Nao foi possivel autenticar");
      onAuth(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-panel">
        <div>
          <p className="eyebrow">Sistema de gerenciamento</p>
          <h1>Tarefas organizadas por usuario</h1>
          <p className="lede">
            Entre para controlar tarefas, prioridades, prazos e status em um fluxo simples de trabalho.
          </p>
        </div>

        <form className="auth-form" onSubmit={submit}>
          <div className="auth-tabs" role="tablist" aria-label="Autenticacao">
            <button type="button" className={!isRegister ? "active" : ""} onClick={() => setMode("login")}>
              Login
            </button>
            <button type="button" className={isRegister ? "active" : ""} onClick={() => setMode("register")}>
              Cadastro
            </button>
          </div>

          {isRegister && (
            <label>
              Nome
              <input
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Seu nome"
              />
            </label>
          )}

          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              placeholder="voce@email.com"
              required
            />
          </label>

          <label>
            Senha
            <input
              type="password"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              placeholder="Minimo 6 caracteres"
              required
            />
          </label>

          {error && <p className="error">{error}</p>}

          <button className="primary-action" type="submit" disabled={loading}>
            {isRegister ? <UserPlus size={18} /> : <CheckCircle2 size={18} />}
            {loading ? "Aguarde..." : isRegister ? "Criar conta" : "Entrar"}
          </button>
        </form>
      </section>
    </main>
  );
}

function Dashboard({ auth, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyTask);
  const [editingId, setEditingId] = useState(null);
  const [status, setStatus] = useState("todas");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const headers = useMemo(
    () => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${auth.token}`
    }),
    [auth.token]
  );

  async function loadTasks() {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ status, search });

    try {
      const response = await fetch(`${API_URL}/tasks?${params}`, { headers });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Erro ao carregar tarefas");
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, [status]);

  async function submitTask(event) {
    event.preventDefault();
    setError("");

    const method = editingId ? "PUT" : "POST";
    const url = editingId ? `${API_URL}/tasks/${editingId}` : `${API_URL}/tasks`;

    try {
      const response = await fetch(url, {
        method,
        headers,
        body: JSON.stringify(form)
      });
      const data = response.status === 204 ? null : await response.json();
      if (!response.ok) throw new Error(data.message || "Erro ao salvar tarefa");

      setForm(emptyTask);
      setEditingId(null);
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeTask(id) {
    const confirmed = window.confirm("Deseja excluir esta tarefa?");
    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/tasks/${id}`, {
        method: "DELETE",
        headers
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Erro ao excluir tarefa");
      }

      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  function editTask(task) {
    setEditingId(task._id);
    setForm({
      title: task.title,
      description: task.description || "",
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : ""
    });
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Bem-vindo, {auth.user.name}</p>
          <h1>Gerenciador de Tarefas</h1>
        </div>
        <button className="icon-text" onClick={onLogout} title="Sair">
          <LogOut size={18} />
          Sair
        </button>
      </header>

      <section className="workspace">
        <form className="task-form" onSubmit={submitTask}>
          <h2>{editingId ? "Editar tarefa" : "Nova tarefa"}</h2>
          <label>
            Titulo
            <input
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              placeholder="Ex: finalizar relatorio"
              required
            />
          </label>

          <label>
            Descricao
            <textarea
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              placeholder="Detalhes da tarefa"
              rows="4"
            />
          </label>

          <div className="form-grid">
            <label>
              Status
              <select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
                <option value="pendente">Pendente</option>
                <option value="em_andamento">Em andamento</option>
                <option value="concluida">Concluida</option>
              </select>
            </label>

            <label>
              Prioridade
              <select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>
                <option value="baixa">Baixa</option>
                <option value="media">Media</option>
                <option value="alta">Alta</option>
              </select>
            </label>
          </div>

          <label>
            Prazo
            <input
              type="date"
              value={form.dueDate}
              onChange={(event) => setForm({ ...form, dueDate: event.target.value })}
            />
          </label>

          {error && <p className="error">{error}</p>}

          <div className="form-actions">
            <button className="primary-action" type="submit">
              <Plus size={18} />
              {editingId ? "Salvar" : "Criar"}
            </button>
            {editingId && (
              <button
                className="secondary-action"
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyTask);
                }}
              >
                Cancelar
              </button>
            )}
          </div>
        </form>

        <section className="task-list-panel">
          <div className="filters">
            <label className="search-field">
              <Search size={18} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                onKeyDown={(event) => event.key === "Enter" && loadTasks()}
                placeholder="Buscar tarefas"
              />
            </label>
            <label className="status-filter">
              <ListFilter size={18} />
              <select value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="todas">Todas</option>
                <option value="pendente">Pendentes</option>
                <option value="em_andamento">Em andamento</option>
                <option value="concluida">Concluidas</option>
              </select>
            </label>
            <button className="secondary-action" onClick={loadTasks}>
              Buscar
            </button>
          </div>

          {loading ? (
            <p className="empty-state">Carregando tarefas...</p>
          ) : tasks.length === 0 ? (
            <p className="empty-state">Nenhuma tarefa encontrada.</p>
          ) : (
            <div className="task-list">
              {tasks.map((task) => (
                <article className="task-card" key={task._id}>
                  <div className="task-content">
                    <div className="task-title-row">
                      <h3>{task.title}</h3>
                      <span className={`badge ${task.priority}`}>{priorityLabels[task.priority]}</span>
                    </div>
                    {task.description && <p>{task.description}</p>}
                    <div className="task-meta">
                      <span>{statusLabels[task.status]}</span>
                      {task.dueDate && (
                        <span>
                          <CalendarDays size={15} />
                          {new Date(task.dueDate).toLocaleDateString("pt-BR", { timeZone: "UTC" })}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="task-actions">
                    <button type="button" onClick={() => editTask(task)} title="Editar">
                      <Edit3 size={17} />
                    </button>
                    <button type="button" onClick={() => removeTask(task._id)} title="Excluir">
                      <Trash2 size={17} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);
