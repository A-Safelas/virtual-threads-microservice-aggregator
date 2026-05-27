import React, { useState } from 'react';
import axios from 'axios';
import { Bar } from 'react-chartjs-2';
import {
    Activity, Zap, Users, Clock, Database,
    TrendingUp, Cpu, Server, FileJson, History, Trash2
} from 'lucide-react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function App() {
    const [users, setUsers] = useState(500);
    const [results, setResults] = useState([]);
    const [scientificData, setScientificData] = useState([]);
    const [loading, setLoading] = useState(false);

    // 1. Stress Test Function
    const runTest = async (type) => {
        setLoading(true);
        try {
            const response = await axios.get(`http://localhost:8080/api/stress-test/${type}?concurrentUsers=${users}`);
            const { timeInMs } = response.data;

            setResults(prev => [...prev, {
                id: Date.now(),
                type: type.toUpperCase(),
                users: users,
                time: timeInMs,
                throughput: ((users / timeInMs) * 1000).toFixed(2)
            }]);
        } catch (err) {
            console.error(err);
            alert("Αποτυχία σύνδεσης με το Backend.");
        } finally {
            setLoading(false);
        }
    };

    // 2. Load Scientific Results (JMH)
    const loadScientificResults = async () => {
        try {
            const response = await axios.get("http://localhost:8080/api/scientific-results");
            const parsed = response.data.map(file => {
                const jmhArray = JSON.parse(file.data);
                const pTime = jmhArray.find(r => r.benchmark.includes("benchmarkPlatform") && r.mode === "avgt")?.primaryMetric.score || 0;
                const vTime = jmhArray.find(r => r.benchmark.includes("benchmarkVirtual") && r.mode === "avgt")?.primaryMetric.score || 0;
                return {
                    testName: file.fileName.replace('.json', ''),
                    platformScore: pTime,
                    virtualScore: vTime,
                    speedup: vTime > 0 ? (pTime / vTime).toFixed(1) : "0"
                };
            });
            setScientificData(parsed);
        } catch (err) {
            console.error(err);
            alert("Σφάλμα κατά τη φόρτωση των δεδομένων JMH.");
        }
    };

    const chartData = {
        labels: results.map((r, index) => `${r.type} #${index + 1}`),
        datasets: [
            {
                label: 'Response Time (ms)',
                data: results.map(r => r.time),
                backgroundColor: results.map(r => r.type === 'VIRTUAL' ? '#3b82f6' : '#ef4444'),
                borderRadius: 8,
            }
        ]
    };

    const clearHistory = () => setResults([]);

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-900">
            <header className="max-w-7xl mx-auto mb-10 text-center">
                <div className="inline-flex items-center justify-center p-2 bg-indigo-100 rounded-full mb-4">
                    <Cpu className="text-indigo-600 w-6 h-6" />
                </div>
                <h1 className="text-4xl font-black text-slate-800 mb-2 uppercase tracking-tighter">Java Loom Performance Lab</h1>
                <p className="text-slate-500 font-medium tracking-wide italic underline decoration-indigo-300 decoration-2 underline-offset-4">
                    Συγκριτική Ανάλυση Πολυνηματισμού: Platform vs Virtual Threads
                </p>
            </header>

            <div className="max-w-7xl mx-auto grid grid-cols-1 xl:grid-cols-4 gap-6">
                {/* Control Panel */}
                <div className="xl:col-span-1 space-y-6">
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
                        <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-slate-700">
                            <Activity className="text-indigo-500 w-5 h-5" /> Live Control
                        </h2>
                        <div className="mb-6">
                            <label className="block text-xs font-black text-slate-400 mb-2 uppercase">Concurrent Users</label>
                            <input
                                type="number"
                                value={users}
                                onChange={(e) => setUsers(Number(e.target.value))}
                                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-mono text-lg text-indigo-700"
                            />
                        </div>
                        <div className="grid grid-cols-1 gap-3">
                            <button onClick={() => runTest('virtual')} disabled={loading} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 active:scale-95">
                                <Zap size={18} fill="white" /> RUN VIRTUAL
                            </button>
                            <button onClick={() => runTest('platform')} disabled={loading} className="bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 active:scale-95">
                                <Users size={18} fill="white" /> RUN PLATFORM
                            </button>
                        </div>
                    </div>
                </div>

                {/* Live Chart Area */}
                <div className="xl:col-span-3">
                    <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200 min-h-[450px]">
                        <h2 className="text-xl font-bold text-slate-700 mb-8 tracking-tight text-center">Live Throughput Visualization</h2>
                        <div className="h-[350px]">
                            {results.length > 0 ? (
                                <Bar data={chartData} options={{ responsive: true, maintainAspectRatio: false }} />
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-slate-300 gap-4 uppercase tracking-widest text-xs font-bold animate-pulse">
                                    <Server size={48} className="opacity-20" />
                                    <p>Awaiting Execution</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* --- NEW SECTION: EXPERIMENT HISTORY LOG --- */}
            {results.length > 0 && (
                <div className="max-w-7xl mx-auto mt-8 bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-700">
                    <div className="p-6 bg-slate-800 border-b border-slate-700 flex justify-between items-center">
                        <div className="flex items-center gap-3 text-slate-200">
                            <History className="text-indigo-400" />
                            <h2 className="text-xl font-bold uppercase tracking-tight">Experiment History Log</h2>
                        </div>
                        <button onClick={clearHistory} className="text-slate-400 hover:text-red-400 transition-colors flex items-center gap-2 text-sm font-bold">
                            <Trash2 size={16} /> CLEAR
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left font-mono text-sm">
                            <thead className="bg-slate-800/50 text-slate-500 uppercase text-xs">
                            <tr>
                                <th className="p-4">Timestamp</th>
                                <th className="p-4">Mode</th>
                                <th className="p-4 text-center">Load (Users)</th>
                                <th className="p-4 text-center">Latency</th>
                                <th className="p-4 text-center">Throughput</th>
                            </tr>
                            </thead>
                            <tbody className="text-slate-300">
                            {results.slice().reverse().map((r) => (
                                <tr key={r.id} className="border-b border-slate-800 hover:bg-slate-800/30 transition-colors">
                                    <td className="p-4 opacity-50">{new Date(r.id).toLocaleTimeString()}</td>
                                    <td className={`p-4 font-black ${r.type === 'VIRTUAL' ? 'text-blue-400' : 'text-red-400'}`}>{r.type}</td>
                                    <td className="p-4 text-center">{r.users}</td>
                                    <td className="p-4 text-center font-bold text-green-400">{r.time} ms</td>
                                    <td className="p-4 text-center text-indigo-300">{r.throughput} ops/sec</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Scientific Data Section */}
            <div className="max-w-7xl mx-auto mt-8 mb-12">
                <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                        <div>
                            <h2 className="text-2xl font-black text-slate-800 flex items-center gap-3">
                                <Database className="text-emerald-600" /> JMH Scientific Validation
                            </h2>
                            <p className="text-slate-500 text-sm italic">Verified baseline data from isolated JVM forks</p>
                        </div>
                        <button onClick={loadScientificResults} className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-xl font-bold flex items-center gap-2 transition-all shadow-md active:scale-95 uppercase tracking-tighter">
                            <FileJson size={18} /> Sync Scientific Data
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {scientificData.map((test, idx) => (
                            <div key={idx} className="relative overflow-hidden bg-slate-50 rounded-2xl border border-slate-100 p-6 hover:shadow-md transition-shadow">
                                <div className="absolute top-0 right-0 p-2 bg-indigo-600 text-white text-[10px] font-black rounded-bl-lg uppercase">
                                    {test.speedup}x Speedup
                                </div>
                                <h4 className="text-xs font-black text-slate-400 mb-4 tracking-widest uppercase border-b pb-2">{test.testName}</h4>
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center text-sm font-bold">
                                        <span className="text-slate-500">PLATFORM</span>
                                        <span className="text-red-500 font-mono">{Math.round(test.platformScore)}ms</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                                        <div className="h-full bg-red-400" style={{width: '100%'}}></div>
                                    </div>
                                    <div className="flex justify-between items-center text-sm font-bold">
                                        <span className="text-slate-500">VIRTUAL</span>
                                        <span className="text-blue-600 font-mono">{Math.round(test.virtualScore)}ms</span>
                                    </div>
                                    <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                                        <div className="h-full bg-blue-500" style={{width: `${(test.virtualScore/test.platformScore)*100}%`}}></div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default App;