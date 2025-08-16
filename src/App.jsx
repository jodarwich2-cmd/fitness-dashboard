import React from "react";
import { Header, Card, Button, Input, NumberInput, Select } from "./components.jsx";
import { uid, useLocalStorageState } from "./utils.js";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, AreaChart, Area
} from "recharts";

const COLORS = {
  gym: "#C29B2C", // gold
  nutrition: "#16a34a", // green
  body: "#2563eb" // blue
};

export default function App() {
  const [view, setView] = React.useState("home");

  // Databases
  const [exerciseDB, setExerciseDB] = useLocalStorageState("exDB", [
    { id: uid(), name: "Bench Press" },
    { id: uid(), name: "Squat" },
    { id: uid(), name: "Lat Pulldown" }
  ]);
  const [foodDB, setFoodDB] = useLocalStorageState("foodDB", [
    { id: uid(), name: "Chicken breast 100g", calories: 165, protein: 31, carbs: 0, fat: 3.6 },
    { id: uid(), name: "Egg 1x", calories: 78, protein: 6, carbs: 0.6, fat: 5 }
  ]);

  // Logs
  const [gymLog, setGymLog] = useLocalStorageState("gymLog", []);
  const [nutritionLog, setNutritionLog] = useLocalStorageState("nutritionLog", []);
  const [bodyLog, setBodyLog] = useLocalStorageState("bodyLog", []);

  function addExercise(name) {
    if(!name) return;
    setExerciseDB(prev => [{ id: uid(), name }, ...prev]);
  }
  function removeExercise(id) { setExerciseDB(prev => prev.filter(x => x.id !== id)); }

  function addFood(item) { setFoodDB(prev => [{ id: uid(), ...item }, ...prev]); }
  function removeFood(id) { setFoodDB(prev => prev.filter(x => x.id !== id)); }

  function addGymEntry(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const record = {
      id: uid(),
      date: fd.get("date"),
      exerciseId: fd.get("exerciseId"),
      sets: Number(fd.get("sets"))||0,
      reps: Number(fd.get("reps"))||0,
      weight: Number(fd.get("weight"))||0,
      notes: fd.get("notes")||""
    };
    setGymLog(prev => [record, ...prev]);
    e.currentTarget.reset();
  }

  function addNutritionEntry(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const foodId = fd.get("foodId");
    const qty = Number(fd.get("qty"))||1;
    const food = foodDB.find(f => f.id === foodId);
    const record = {
      id: uid(),
      date: fd.get("date"),
      foodId,
      qty,
      calories: Math.round((food?.calories||0) * qty),
      protein: (food?.protein||0) * qty,
      notes: fd.get("notes")||""
    };
    setNutritionLog(prev => [record, ...prev]);
    e.currentTarget.reset();
  }

  function addBodyEntry(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const record = {
      id: uid(),
      date: fd.get("date"),
      weight: Number(fd.get("weight"))||0,
      height: Number(fd.get("height"))||0,
      muscle: Number(fd.get("muscle"))||0,
      fat: Number(fd.get("fat"))||0,
      waist: Number(fd.get("waist"))||0,
      arms: Number(fd.get("arms"))||0,
      chest: Number(fd.get("chest"))||0,
      notes: fd.get("notes")||""
    };
    setBodyLog(prev => [record, ...prev]);
    e.currentTarget.reset();
  }

  function nameOfExercise(id) { return exerciseDB.find(x => x.id === id)?.name || "-"; }
  function nameOfFood(id) { return foodDB.find(x => x.id === id)?.name || "-"; }

  // Chart data
  const gymByDate = Object.values(gymLog.reduce((acc, r) => {
    const key = r.date;
    const vol = r.sets * r.reps * r.weight;
    if(!acc[key]) acc[key] = { date: key, volume: 0, topWeight: 0 };
    acc[key].volume += vol;
    acc[key].topWeight = Math.max(acc[key].topWeight, r.weight);
    return acc;
  }, {})).sort((a,b)=>a.date.localeCompare(b.date));

  const nutriByDate = Object.values(nutritionLog.reduce((acc, r)=>{
    const key = r.date;
    if(!acc[key]) acc[key] = { date: key, calories: 0, protein: 0 };
    acc[key].calories += r.calories;
    acc[key].protein += r.protein;
    return acc;
  }, {})).sort((a,b)=>a.date.localeCompare(b.date));

  const bodyByDate = [...bodyLog].sort((a,b)=>a.date.localeCompare(b.date));

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-8">
      <Header current={view} onNavigate={setView} />

      {view === "home" && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <Card title="Gym Progress" borderColor={COLORS.gym} actions={<Button variant="outline" onClick={()=>setView('gym')}>Open</Button>}>
            <div className="h-64 cursor-pointer" onClick={()=>setView('gym')}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={gymByDate}>
                  <defs>
                    <linearGradient id="gymGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={COLORS.gym} stopOpacity={0.4}/>
                      <stop offset="95%" stopColor={COLORS.gym} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="volume" stroke={COLORS.gym} fill="url(#gymGrad)" name="Volume" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card title="Nutrition" borderColor={COLORS.nutrition} actions={<Button variant="outline" onClick={()=>setView('nutrition')}>Open</Button>}>
            <div className="h-64 cursor-pointer" onClick={()=>setView('nutrition')}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={nutriByDate}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="calories" stroke={COLORS.nutrition} name="Calories" />
                  <Line type="monotone" dataKey="protein" stroke="#065f46" name="Protein" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card title="Body Composition" borderColor={COLORS.body} actions={<Button variant="outline" onClick={()=>setView('body')}>Open</Button>}>
            <div className="h-64 cursor-pointer" onClick={()=>setView('body')}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={bodyByDate}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="weight" stroke={COLORS.body} name="Weight" />
                  <Line type="monotone" dataKey="fat" stroke="#1e3a8a" name="Fat %" />
                  <Line type="monotone" dataKey="muscle" stroke="#60a5fa" name="Muscle %" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {view === "gym" && <GymSection exerciseDB={exerciseDB} addExercise={addExercise} removeExercise={removeExercise} gymLog={gymLog} setGymLog={setGymLog} onBack={()=>setView('home')} />}
      {view === "nutrition" && <NutritionSection foodDB={foodDB} addFood={addFood} removeFood={removeFood} nutritionLog={nutritionLog} setNutritionLog={setNutritionLog} onBack={()=>setView('home')} />}
      {view === "body" && <BodySection bodyLog={bodyLog} setBodyLog={setBodyLog} onBack={()=>setView('home')} />}
    </div>
  );
}

function GymSection({ exerciseDB, addExercise, removeExercise, gymLog, setGymLog, onBack }) {
  const [exerciseName, setExerciseName] = React.useState("");
  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <div className="xl:col-span-2">
        <Card title="Add workout entry" borderColor="#C29B2C" actions={<Button variant="outline" onClick={onBack}>Back</Button>}>
          <form className="grid grid-cols-2 gap-3" onSubmit={(e)=>{
            e.preventDefault();
            const form = e.currentTarget;
            const fd = new FormData(form);
            const record = {
              id: uid(),
              date: fd.get("date"),
              exerciseId: fd.get("exerciseId"),
              sets: Number(fd.get("sets"))||0,
              reps: Number(fd.get("reps"))||0,
              weight: Number(fd.get("weight"))||0,
              notes: fd.get("notes")||""
            };
            setGymLog(prev => [record, ...prev]);
            form.reset();
          }}>
            <div className="col-span-2 md:col-span-1">
              <label className="text-xs text-gray-500">Date</label>
              <Input type="date" name="date" required />
            </div>
            <div className="col-span-2 md:col-span-1">
              <label className="text-xs text-gray-500">Exercise</label>
              <select name="exerciseId" className="rounded-xl border px-3 py-2 text-sm w-full" required>
                {exerciseDB.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
              </select>
            </div>
            <div><label className="text-xs text-gray-500">Sets</label><NumberInput name="sets" min="0" /></div>
            <div><label className="text-xs text-gray-500">Reps</label><NumberInput name="reps" min="0" /></div>
            <div><label className="text-xs text-gray-500">Weight</label><NumberInput name="weight" min="0" /></div>
            <div className="col-span-2"><label className="text-xs text-gray-500">Notes</label><Input name="notes" /></div>
            <div className="col-span-2"><Button type="submit">Add</Button></div>
          </form>
        </Card>

        <Card title="Workout log" borderColor="#C29B2C">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500">
                  <th className="py-2 pr-2">Date</th>
                  <th className="py-2 pr-2">Exercise</th>
                  <th className="py-2 pr-2">Sets</th>
                  <th className="py-2 pr-2">Reps</th>
                  <th className="py-2 pr-2">Weight</th>
                  <th className="py-2 pr-2">Notes</th>
                  <th className="py-2 pr-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {gymLog.map(r => (
                  <tr key={r.id} className="border-t">
                    <td className="py-2 pr-2">{r.date}</td>
                    <td className="py-2 pr-2">{r.exerciseId ? (/* name lookup */ "") : ""}{r.exerciseId}</td>
                    <td className="py-2 pr-2">{r.sets}</td>
                    <td className="py-2 pr-2">{r.reps}</td>
                    <td className="py-2 pr-2">{r.weight}</td>
                    <td className="py-2 pr-2">{r.notes}</td>
                    <td className="py-2 pr-2"><Button variant="outline" onClick={()=>setGymLog(prev=>prev.filter(x=>x.id!==r.id))}>Delete</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <div>
        <Card title="Exercise database" borderColor="#C29B2C">
          <div className="flex gap-2 mb-3">
            <Input placeholder="Exercise name" value={exerciseName} onChange={(e)=>setExerciseName(e.target.value)} />
            <Button onClick={()=>{ addExercise(exerciseName); setExerciseName(""); }}>Add</Button>
          </div>
          <ul className="space-y-2">
            {exerciseDB.map(ex => (
              <li key={ex.id} className="flex items-center justify-between rounded-xl border px-3 py-2">
                <span>{ex.name}</span>
                <Button variant="outline" onClick={()=>removeExercise(ex.id)}>Remove</Button>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

function NutritionSection({ foodDB, addFood, removeFood, nutritionLog, setNutritionLog, onBack }) {
  const [food, setFood] = React.useState({ name: "", calories: "", protein: "", carbs: "", fat: "" });
  const nutriByDate = Object.values(nutritionLog.reduce((acc, r)=>{
    const key = r.date;
    if(!acc[key]) acc[key] = { date: key, calories: 0, protein: 0 };
    acc[key].calories += r.calories;
    acc[key].protein += r.protein;
    return acc;
  }, {})).sort((a,b)=>a.date.localeCompare(b.date));

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <div className="xl:col-span-2">
        <Card title="Add intake entry" borderColor="#16a34a" actions={<Button variant="outline" onClick={onBack}>Back</Button>}>
          <form className="grid grid-cols-2 gap-3" onSubmit={(e)=>{
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const foodId = fd.get("foodId");
            const qty = Number(fd.get("qty"))||1;
            const f = foodDB.find(x => x.id === foodId);
            const rec = {
              id: uid(),
              date: fd.get("date"),
              foodId,
              qty,
              calories: Math.round((f?.calories||0) * qty),
              protein: (f?.protein||0) * qty,
              notes: fd.get("notes")||""
            };
            setNutritionLog(prev => [rec, ...prev]);
            e.currentTarget.reset();
          }}>
            <div className="col-span-2 md:col-span-1"><label className="text-xs text-gray-500">Date</label><Input type="date" name="date" required /></div>
            <div className="col-span-2 md:col-span-1">
              <label className="text-xs text-gray-500">Food</label>
              <select name="foodId" className="rounded-xl border px-3 py-2 text-sm w-full" required>
                {foodDB.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
            <div><label className="text-xs text-gray-500">Quantity (x)</label><NumberInput name="qty" min="0" step="0.1" /></div>
            <div className="col-span-2"><label className="text-xs text-gray-500">Notes</label><Input name="notes" /></div>
            <div className="col-span-2"><Button type="submit">Add</Button></div>
          </form>
        </Card>

        <Card title="Daily nutrition totals" borderColor="#16a34a">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={nutriByDate}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="calories" stroke="#16a34a" name="Calories" />
                <Line type="monotone" dataKey="protein" stroke="#065f46" name="Protein" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Intake log" borderColor="#16a34a">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500">
                  <th className="py-2 pr-2">Date</th>
                  <th className="py-2 pr-2">Food</th>
                  <th className="py-2 pr-2">Qty</th>
                  <th className="py-2 pr-2">Calories</th>
                  <th className="py-2 pr-2">Protein</th>
                  <th className="py-2 pr-2">Notes</th>
                  <th className="py-2 pr-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {nutritionLog.map(r => (
                  <tr key={r.id} className="border-t">
                    <td className="py-2 pr-2">{r.date}</td>
                    <td className="py-2 pr-2">{/* food name */ r.foodId}</td>
                    <td className="py-2 pr-2">{r.qty}</td>
                    <td className="py-2 pr-2">{r.calories}</td>
                    <td className="py-2 pr-2">{r.protein}</td>
                    <td className="py-2 pr-2">{r.notes}</td>
                    <td className="py-2 pr-2"><Button variant="outline" onClick={()=>setNutritionLog(prev=>prev.filter(x=>x.id!==r.id))}>Delete</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <div>
        <Card title="Food database" borderColor="#16a34a">
          <div className="grid grid-cols-2 gap-2 mb-3">
            <Input placeholder="Name" value={food.name} onChange={(e)=>setFood({...food, name: e.target.value})} />
            <NumberInput placeholder="Calories" value={food.calories} onChange={(e)=>setFood({...food, calories: e.target.value})} />
            <NumberInput placeholder="Protein" value={food.protein} onChange={(e)=>setFood({...food, protein: e.target.value})} />
            <NumberInput placeholder="Carbs" value={food.carbs} onChange={(e)=>setFood({...food, carbs: e.target.value})} />
            <NumberInput placeholder="Fat" value={food.fat} onChange={(e)=>setFood({...food, fat: e.target.value})} />
          </div>
          <div className="flex gap-2 mb-4">
            <Button onClick={()=>{
              if(!food.name) return;
              addFood({ name: food.name, calories: Number(food.calories)||0, protein: Number(food.protein)||0, carbs: Number(food.carbs)||0, fat: Number(food.fat)||0 });
              setFood({ name: "", calories: "", protein: "", carbs: "", fat: "" });
            }}>Add</Button>
          </div>
          <ul className="space-y-2">
            {foodDB.map(f => (
              <li key={f.id} className="flex items-center justify-between rounded-xl border px-3 py-2">
                <span>{f.name} · {f.calories} kcal · {f.protein} g protein</span>
                <Button variant="outline" onClick={()=>removeFood(f.id)}>Remove</Button>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

function BodySection({ bodyLog, setBodyLog, onBack }) {
  const bodyByDate = [...bodyLog].sort((a,b)=>a.date.localeCompare(b.date));
  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <div className="xl:col-span-2">
        <Card title="Add body metrics" borderColor="#2563eb" actions={<Button variant="outline" onClick={onBack}>Back</Button>}>
          <form className="grid grid-cols-2 gap-3" onSubmit={(e)=>{
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const rec = {
              id: uid(),
              date: fd.get("date"),
              weight: Number(fd.get("weight"))||0,
              height: Number(fd.get("height"))||0,
              muscle: Number(fd.get("muscle"))||0,
              fat: Number(fd.get("fat"))||0,
              waist: Number(fd.get("waist"))||0,
              arms: Number(fd.get("arms"))||0,
              chest: Number(fd.get("chest"))||0,
              notes: fd.get("notes")||""
            };
            setBodyLog(prev => [rec, ...prev]);
            e.currentTarget.reset();
          }}>
            <div className="col-span-2 md:col-span-1"><label className="text-xs text-gray-500">Date</label><Input type="date" name="date" required /></div>
            <div><label className="text-xs text-gray-500">Weight (kg)</label><NumberInput name="weight" min="0" step="0.1" /></div>
            <div><label className="text-xs text-gray-500">Height (cm)</label><NumberInput name="height" min="0" step="0.1" /></div>
            <div><label className="text-xs text-gray-500">Muscle (%)</label><NumberInput name="muscle" min="0" step="0.1" /></div>
            <div><label className="text-xs text-gray-500">Fat (%)</label><NumberInput name="fat" min="0" step="0.1" /></div>
            <div><label className="text-xs text-gray-500">Waist (cm)</label><NumberInput name="waist" min="0" step="0.1" /></div>
            <div><label className="text-xs text-gray-500">Arms (cm)</label><NumberInput name="arms" min="0" step="0.1" /></div>
            <div><label className="text-xs text-gray-500">Chest (cm)</label><NumberInput name="chest" min="0" step="0.1" /></div>
            <div className="col-span-2"><label className="text-xs text-gray-500">Notes</label><Input name="notes" /></div>
            <div className="col-span-2"><Button type="submit">Add</Button></div>
          </form>
        </Card>

        <Card title="Body trends" borderColor="#2563eb">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={bodyByDate}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="weight" stroke="#2563eb" name="Weight" />
                <Line type="monotone" dataKey="fat" stroke="#1e3a8a" name="Fat %" />
                <Line type="monotone" dataKey="muscle" stroke="#60a5fa" name="Muscle %" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Measurements log" borderColor="#2563eb">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500">
                  <th className="py-2 pr-2">Date</th>
                  <th className="py-2 pr-2">Weight</th>
                  <th className="py-2 pr-2">Fat %</th>
                  <th className="py-2 pr-2">Muscle %</th>
                  <th className="py-2 pr-2">Waist</th>
                  <th className="py-2 pr-2">Arms</th>
                  <th className="py-2 pr-2">Chest</th>
                  <th className="py-2 pr-2">Notes</th>
                  <th className="py-2 pr-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bodyLog.map(r => (
                  <tr key={r.id} className="border-t">
                    <td className="py-2 pr-2">{r.date}</td>
                    <td className="py-2 pr-2">{r.weight}</td>
                    <td className="py-2 pr-2">{r.fat}</td>
                    <td className="py-2 pr-2">{r.muscle}</td>
                    <td className="py-2 pr-2">{r.waist}</td>
                    <td className="py-2 pr-2">{r.arms}</td>
                    <td className="py-2 pr-2">{r.chest}</td>
                    <td className="py-2 pr-2">{r.notes}</td>
                    <td className="py-2 pr-2"><Button variant="outline" onClick={()=>setBodyLog(prev=>prev.filter(x=>x.id!==r.id))}>Delete</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card title="How to use" borderColor="#2563eb">
          <ul className="list-disc pl-5 text-sm space-y-1">
            <li>Use the Overview to see your three charts.</li>
            <li>Click a chart or the tab to go to its section.</li>
            <li>Each section has a database (for Gym and Nutrition), a log, and charts.</li>
            <li>All data is saved automatically in your browser.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
