// ===== PEAK GYM APP — Core Application State & Logic =====

const App = {
  state: {
    user: { name: '', gender: 'male', age: 25, height: 175, weight: 75, targetWeight: 70, goal: 'lose', activityMultiplier: 1.375, daysPerWeek: 5, duration: 30, equipment: 'gym', diet: 'regular', calorieTarget: 2100 },
    meals: [],
    workouts: [],
    streak: 0,
    waterCount: 0,
    onboarded: false
  },

  init() {
    this.load();
    if (this.state.onboarded) {
      window.location.href = 'dashboard.html';
    }
  },

  load() {
    const saved = localStorage.getItem('peak-gym-app');
    if (saved) { Object.assign(this.state, JSON.parse(saved)); }
  },

  save() {
    localStorage.setItem('peak-gym-app', JSON.stringify(this.state));
  },

  reset() {
    localStorage.removeItem('peak-gym-app');
    window.location.href = 'index.html';
  },

  calculateTDEE() {
    const { age, height, weight, gender, activityMultiplier, goal } = this.state.user;
    let bmr = gender === 'male'
      ? 10 * weight + 6.25 * height - 5 * age + 5
      : 10 * weight + 6.25 * height - 5 * age - 161;
    let tdee = Math.round(bmr * activityMultiplier);
    if (goal === 'lose') tdee -= 500;
    else if (goal === 'gain' || goal === 'build') tdee += 300;
    this.state.user.calorieTarget = tdee;
    this.save();
    return tdee;
  },

  calcTargetWeight() {
    const { weight, height } = this.state.user;
    const w = weight || 75;
    const h = height || 175;
    const idealBMI = 22;
    let suggested = Math.round(idealBMI * (h / 100) * (h / 100));
    const maxChange = Math.round(w * 0.1);
    if (Math.abs(suggested - w) > maxChange) {
      suggested = w > suggested ? w - maxChange : w + maxChange;
    }
    this.state.user.targetWeight = suggested;
    return suggested;
  },

  finishOnboarding() {
    this.calculateTDEE();
    this.state.onboarded = true;
    this.save();
    window.location.href = 'dashboard.html';
  },

  // Meals
  getTodayMeals() {
    const today = new Date().toDateString();
    return this.state.meals.filter(m => new Date(m.date).toDateString() === today);
  },

  logMeal(meal) {
    this.state.meals.push({ ...meal, date: new Date().toISOString() });
    this.save();
  },

  // Workouts
  logWorkout(workout) {
    this.state.workouts.push({ ...workout, date: new Date().toISOString() });
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    const hadYesterday = this.state.workouts.some(w => new Date(w.date).toDateString() === yesterday);
    if (hadYesterday || this.state.streak === 0) this.state.streak++;
    this.save();
  },

  getRecentWorkouts(limit = 5) {
    return this.state.workouts.slice(-limit).reverse();
  },

  // Helpers
  getGreeting() {
    const hour = new Date().getHours();
    return hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';
  }
};

// ===== TAB BAR RENDERER =====
function renderTabBar(activeTab) {
  const tabs = [
    { id: 'dashboard', icon: '🏠', label: 'Home', href: 'dashboard.html' },
    { id: 'workout', icon: '🏋️', label: 'Workout', href: 'workout.html' },
    { id: 'add', icon: '+', label: 'Add', href: 'add.html', isAdd: true },
    { id: 'explore', icon: '🔍', label: 'Explore', href: 'explore.html' },
    { id: 'ai', icon: '🤖', label: 'AI', href: 'ai.html' }
  ];
  const tabBar = document.getElementById('tab-bar');
  if (!tabBar) return;
  tabBar.innerHTML = tabs.map(t => {
    const isActive = t.id === activeTab;
    if (t.isAdd) {
      return `<a href="${t.href}" class="tab-item"><div class="tab-add-btn">+</div><span>Add</span></a>`;
    }
    return `<a href="${t.href}" class="tab-item ${isActive ? 'active' : ''}"><span class="tab-icon">${t.icon}</span><span>${t.label}</span></a>`;
  }).join('');
}

// ===== SELECTION HELPERS =====
function selectCard(el) {
  const grid = el.parentElement;
  grid.querySelectorAll('.selection-card').forEach(c => c.classList.remove('selected'));
  el.classList.add('selected');
}

function selectRow(el) {
  const list = el.parentElement;
  list.querySelectorAll('.selection-row').forEach(r => r.classList.remove('selected'));
  el.classList.add('selected');
}
