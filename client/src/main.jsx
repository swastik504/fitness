import React from 'react';
import ReactDOM from 'react-dom/client';
import { Activity, Beef, Dumbbell, Flame, LogOut, Plus, Target, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { api, setAuthToken } from './services/api.js';
import './styles.css';

const initialWorkout = {
  title: '',
  type: 'strength',
  durationMin: 45,
  caloriesBurned: 300,
  intensity: 'moderate',
  notes: ''
};

const initialMeal = {
  foodName: '',
  mealType: 'breakfast',
  calories: 450,
  protein: 30,
  carbs: 45,
  fats: 14,
  servingSize: '1 serving'
};

const initialGoal = {
  title: '',
  category: 'workout',
  metric: 'sessions',
  targetValue: 5,
  currentValue: 1,
  unit: 'workouts'
};

function App() {
  const [auth, setAuth] = React.useState(() => {
    const token = localStorage.getItem('fitforge_token');
    const user = localStorage.getItem('fitforge_user');
    if (token) setAuthToken(token);
    return token && user ? { token, user: JSON.parse(user) } : null;
  });
  const [mode, setMode] = React.useState('login');

  const handleAuth = (payload) => {
    localStorage.setItem('fitforge_token', payload.token);
    localStorage.setItem('fitforge_user', JSON.stringify(payload.user));
    setAuthToken(payload.token);
    setAuth(payload);
  };

  const logout = () => {
    localStorage.removeItem('fitforge_token');
    localStorage.removeItem('fitforge_user');
    setAuthToken(null);
    setAuth(null);
  };

  if (!auth) {
    return <AuthScreen mode={mode} setMode={setMode} onAuth={handleAuth} />;
  }

  return <Dashboard user={auth.user} onLogout={logout} />;
}

function AuthScreen({ mode, setMode, onAuth }) {
  const [form, setForm] = React.useState({ name: '', email: 'demo@fitforge.test', password: 'password123' });
  const [error, setError] = React.useState('');
  const isRegister = mode === 'register';

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    try {
      const path = isRegister ? '/auth/register' : '/auth/login';
      const { data } = await api.post(path, form);
      onAuth(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not authenticate. Check the API and credentials.');
    }
  };

  return (
    <main className="auth-layout">
      <section className="auth-copy">
        <div className="brand">FIT<span>FORGE</span></div>
        <p className="eyebrow">MERN Fitness Tracker</p>
        <h1>Train with data that keeps up.</h1>
        <p className="hero-copy">
          Log workouts, meals, goals, and weekly progress through a JWT-secured MongoDB-backed dashboard.
        </p>
        <div className="hero-metrics">
          <Metric value="14d" label="trend charts" />
          <Metric value="REST" label="API layer" />
          <Metric value="JWT" label="secure auth" />
        </div>
      </section>
      <form className="auth-panel" onSubmit={submit}>
        <h2>{isRegister ? 'Create account' : 'Welcome back'}</h2>
        {isRegister && (
          <label>
            Name
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </label>
        )}
        <label>
          Email
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        </label>
        <label>
          Password
          <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        </label>
        {error && <div className="error">{error}</div>}
        <button className="primary" type="submit">{isRegister ? 'Register' : 'Login'}</button>
        <button className="text-button" type="button" onClick={() => setMode(isRegister ? 'login' : 'register')}>
          {isRegister ? 'Already have an account?' : 'Need an account?'}
        </button>
      </form>
    </main>
  );
}

function Dashboard({ user, onLogout }) {
  const [summary, setSummary] = React.useState(null);
  const [charts, setCharts] = React.useState({ workouts: [], nutrition: [] });
  const [workouts, setWorkouts] = React.useState([]);
  const [nutrition, setNutrition] = React.useState([]);
  const [goals, setGoals] = React.useState([]);
  const [workoutForm, setWorkoutForm] = React.useState(initialWorkout);
  const [mealForm, setMealForm] = React.useState(initialMeal);
  const [goalForm, setGoalForm] = React.useState(initialGoal);
  const [notice, setNotice] = React.useState('');

  const loadData = React.useCallback(async () => {
    const [summaryRes, chartRes, workoutsRes, nutritionRes, goalsRes] = await Promise.all([
      api.get('/progress/summary'),
      api.get('/progress/charts'),
      api.get('/workouts'),
      api.get('/nutrition'),
      api.get('/goals')
    ]);
    setSummary(summaryRes.data);
    setCharts(chartRes.data);
    setWorkouts(workoutsRes.data.workouts);
    setNutrition(nutritionRes.data.nutrition);
    setGoals(goalsRes.data.goals);
  }, []);

  React.useEffect(() => {
    loadData().catch(() => setNotice('API unavailable. Start the backend or update VITE_API_URL.'));
  }, [loadData]);

  const submitWorkout = async (event) => {
    event.preventDefault();
    await api.post('/workouts', { ...workoutForm, exercises: [{ name: workoutForm.title, sets: [] }] });
    setWorkoutForm(initialWorkout);
    await loadData();
  };

  const submitMeal = async (event) => {
    event.preventDefault();
    await api.post('/nutrition', mealForm);
    setMealForm(initialMeal);
    await loadData();
  };

  const submitGoal = async (event) => {
    event.preventDefault();
    await api.post('/goals', goalForm);
    setGoalForm(initialGoal);
    await loadData();
  };

  const completeGoal = async (goal) => {
    await api.put(`/goals/${goal._id}`, { currentValue: goal.targetValue, completed: true });
    await loadData();
  };

  const workoutChart = normalizeChart(charts.workouts, 'minutes');
  const nutritionChart = normalizeChart(charts.nutrition, 'calories');

  return (
    <main>
      <nav className="nav">
        <div className="brand">FIT<span>FORGE</span></div>
        <div className="nav-actions">
          <span>{user.name}</span>
          <button className="icon-button" onClick={onLogout} title="Logout"><LogOut size={18} /></button>
        </div>
      </nav>

      <section className="dashboard">
        <div className="section-heading">
          <p className="eyebrow">Dashboard</p>
          <h1>Today's command center</h1>
        </div>
        {notice && <div className="error">{notice}</div>}

        <div className="stats-grid">
          <Stat icon={Dumbbell} label="Weekly sessions" value={summary?.workout.sessions || 0} meta={`/ ${summary?.weeklyWorkoutTarget || 0} target`} />
          <Stat icon={Flame} label="Burned" value={summary?.workout.caloriesBurned || 0} meta="kcal this week" />
          <Stat icon={Beef} label="Protein" value={Math.round(summary?.nutrition.protein || 0)} meta="g logged" />
          <Stat icon={Target} label="Goals" value={`${summary?.goalProgress || 0}%`} meta={`${summary?.activeGoals || 0} active`} />
        </div>

        <div className="chart-grid">
          <ChartPanel title="Training volume" icon={TrendingUp}>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={workoutChart}>
                <CartesianGrid stroke="#303030" vertical={false} />
                <XAxis dataKey="label" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip contentStyle={{ background: '#242424', border: '1px solid #333' }} />
                <Bar dataKey="minutes" fill="#e24b4a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartPanel>
          <ChartPanel title="Calorie intake" icon={Activity}>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={nutritionChart}>
                <CartesianGrid stroke="#303030" vertical={false} />
                <XAxis dataKey="label" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip contentStyle={{ background: '#242424', border: '1px solid #333' }} />
                <Area dataKey="calories" stroke="#ef9f27" fill="#ef9f2740" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </ChartPanel>
        </div>

        <div className="workspace-grid">
          <EntryPanel title="Add workout" onSubmit={submitWorkout}>
            <input placeholder="Workout title" value={workoutForm.title} onChange={(e) => setWorkoutForm({ ...workoutForm, title: e.target.value })} required />
            <div className="two-col">
              <select value={workoutForm.type} onChange={(e) => setWorkoutForm({ ...workoutForm, type: e.target.value })}>
                <option value="strength">Strength</option>
                <option value="cardio">Cardio</option>
                <option value="mobility">Mobility</option>
                <option value="sport">Sport</option>
                <option value="recovery">Recovery</option>
              </select>
              <select value={workoutForm.intensity} onChange={(e) => setWorkoutForm({ ...workoutForm, intensity: e.target.value })}>
                <option value="easy">Easy</option>
                <option value="moderate">Moderate</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div className="two-col">
              <input type="number" min="1" value={workoutForm.durationMin} onChange={(e) => setWorkoutForm({ ...workoutForm, durationMin: Number(e.target.value) })} />
              <input type="number" min="0" value={workoutForm.caloriesBurned} onChange={(e) => setWorkoutForm({ ...workoutForm, caloriesBurned: Number(e.target.value) })} />
            </div>
          </EntryPanel>

          <EntryPanel title="Log nutrition" onSubmit={submitMeal}>
            <input placeholder="Food name" value={mealForm.foodName} onChange={(e) => setMealForm({ ...mealForm, foodName: e.target.value })} required />
            <select value={mealForm.mealType} onChange={(e) => setMealForm({ ...mealForm, mealType: e.target.value })}>
              <option value="breakfast">Breakfast</option>
              <option value="lunch">Lunch</option>
              <option value="dinner">Dinner</option>
              <option value="snack">Snack</option>
            </select>
            <div className="macro-grid">
              {['calories', 'protein', 'carbs', 'fats'].map((key) => (
                <input key={key} type="number" min="0" value={mealForm[key]} onChange={(e) => setMealForm({ ...mealForm, [key]: Number(e.target.value) })} />
              ))}
            </div>
          </EntryPanel>

          <EntryPanel title="Create goal" onSubmit={submitGoal}>
            <input placeholder="Goal title" value={goalForm.title} onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })} required />
            <div className="two-col">
              <input placeholder="Metric" value={goalForm.metric} onChange={(e) => setGoalForm({ ...goalForm, metric: e.target.value })} required />
              <input placeholder="Unit" value={goalForm.unit} onChange={(e) => setGoalForm({ ...goalForm, unit: e.target.value })} required />
            </div>
            <div className="two-col">
              <input type="number" min="0" value={goalForm.currentValue} onChange={(e) => setGoalForm({ ...goalForm, currentValue: Number(e.target.value) })} />
              <input type="number" min="0" value={goalForm.targetValue} onChange={(e) => setGoalForm({ ...goalForm, targetValue: Number(e.target.value) })} />
            </div>
          </EntryPanel>
        </div>

        <div className="lists-grid">
          <ListPanel title="Recent workouts" items={workouts.map((item) => `${item.title} - ${item.durationMin} min - ${item.caloriesBurned} kcal`)} />
          <ListPanel title="Recent meals" items={nutrition.map((item) => `${item.foodName} - ${item.calories} kcal - ${item.protein}g protein`)} />
          <section className="panel">
            <h2>Goals</h2>
            <div className="list">
              {goals.map((goal) => (
                <div className="list-row" key={goal._id}>
                  <span>{goal.title}</span>
                  <button className="mini" onClick={() => completeGoal(goal)}>{goal.completed ? 'Done' : `${goal.currentValue}/${goal.targetValue} ${goal.unit}`}</button>
                </div>
              ))}
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}

function Metric({ value, label }) {
  return <div><strong>{value}</strong><span>{label}</span></div>;
}

function Stat({ icon: Icon, label, value, meta }) {
  return (
    <article className="stat-card">
      <Icon size={22} />
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{meta}</small>
    </article>
  );
}

function ChartPanel({ title, icon: Icon, children }) {
  return (
    <section className="panel">
      <div className="panel-title"><Icon size={18} /><h2>{title}</h2></div>
      {children}
    </section>
  );
}

function EntryPanel({ title, onSubmit, children }) {
  return (
    <form className="panel entry" onSubmit={onSubmit}>
      <div className="panel-title"><Plus size={18} /><h2>{title}</h2></div>
      {children}
      <button className="primary" type="submit">Save</button>
    </form>
  );
}

function ListPanel({ title, items }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      <div className="list">
        {items.slice(0, 5).map((item, index) => <div className="list-row" key={index}>{item}</div>)}
      </div>
    </section>
  );
}

function normalizeChart(rows, key) {
  const formatter = new Intl.DateTimeFormat('en', { weekday: 'short' });
  return rows.map((row) => ({
    ...row,
    label: formatter.format(new Date(`${row._id}T00:00:00`)),
    [key]: row[key] || 0
  }));
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
