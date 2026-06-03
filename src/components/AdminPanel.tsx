import React, { useState, useEffect } from "react";
import { Cpu, Users, Trash, ShieldAlert, CheckCircle2, Loader2, Sparkles, AlertCircle, Search, Circle } from "lucide-react";
import { request } from "../api";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  grade: string;
  interests: string[];
  xp: number;
  streak: number;
  role: string;
  createdAt: string;
  suspended?: boolean;
}

export default function AdminPanel() {
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [errorString, setErrorString] = useState("");

  const loadStudentUsers = async () => {
    setLoading(true);
    setErrorString("");
    try {
      const data = await request("/api/admin/users");
      setUsers(data);
    } catch (err: any) {
      console.error(err);
      setErrorString(err.message || "Admin validation failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudentUsers();
  }, []);

  const handleToggleSuspend = async (targetUserId: string, currentStatus: boolean) => {
    try {
      await request("/api/admin/users/suspend", {
        method: "POST",
        body: JSON.stringify({
          targetUserId,
          suspend: !currentStatus
        })
      });
      loadStudentUsers(); // refresh
    } catch (err: any) {
      alert(`Suspension failed: ${err.message}`);
    }
  };

  const handleDeleteUser = async (targetUserId: string) => {
    if (!window.confirm("Are you absolutely sure you want to delete this student account permanently? This action cannot be reversed.")) {
      return;
    }
    
    try {
      await request("/api/admin/users/delete", {
        method: "POST",
        body: JSON.stringify({ targetUserId })
      });
      loadStudentUsers(); // refresh
    } catch (err: any) {
      alert(`Deletion failed: ${err.message}`);
    }
  };

  const filteredUsers = users.filter((u) => {
    const text = (u.name + u.email + u.grade).toLowerCase();
    return text.includes(searchQuery.toLowerCase());
  });

  const totalXP = users.reduce((acc, u) => acc + u.xp, 0);
  const avgXP = users.length > 0 ? Math.round(totalXP / users.length) : 0;
  const activeStreakCount = users.filter(u => u.streak > 3).length;

  if (errorString) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-left max-w-xl mx-auto space-y-4">
        <ShieldAlert className="w-12 h-12 text-red-600" />
        <h3 className="text-sm font-bold text-red-950 font-sans">Administrative Console Access Blocked</h3>
        <p className="text-xs text-red-750 font-semibold leading-relaxed">
          Reason: {errorString}. You are currently logged in as a normal classroom student. This dashboard requires an official Administrative Master account (e.g. admin@tutor.ai).
        </p>
      </div>
    );
  }

  return (
    <div id="admin-panel-workspace" className="p-6 bg-white border border-slate-200 rounded-3xl shadow-sm text-left">
      <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center border border-rose-150">
            <Cpu className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Virtual Tutor Admin Oversight panel</h2>
            <p className="text-xs text-slate-500 font-medium">Global classroom statistics diagnostics, student registration status, and platform controls</p>
          </div>
        </div>

        <button
          onClick={loadStudentUsers}
          className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-xl font-bold text-xs"
        >
          Refresh Data
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-400">
          <Loader2 className="w-10 h-10 text-rose-600 mx-auto animate-spin" />
          <p className="text-xs font-semibold mt-3 font-mono">Loading school roster indices...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Quick metric grids */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Registered Learners</span>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{users.length}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Average Scholar Level (XP)</span>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{avgXP} XP</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider font-mono">Sustained High Streaks (&ge;3 Days)</span>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{activeStreakCount} students</p>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <input
              type="text"
              id="admin-search-user"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search students by name, grade, or email..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-xs font-medium focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />
          </div>

          {/* Student details sheets table */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs text-slate-650">
                <thead className="bg-slate-50 border-b border-slate-200 uppercase text-[10px] font-extrabold font-mono text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Learner Name</th>
                    <th className="px-4 py-3">Grade Level</th>
                    <th className="px-4 py-3">Accumulated XP</th>
                    <th className="px-4 py-3">Streak</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3 text-right">Moderations Panel Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-705">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                        No enrolled scholar records matching search filters.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => (
                      <tr key={u.id} className={u.suspended ? "bg-amber-50/40" : ""}>
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-extrabold text-slate-900 text-sm">{u.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono mt-0.5">{u.email}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-lg text-[10px] font-bold">
                            {u.grade}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono font-extrabold text-slate-800">{u.xp} XP</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center space-x-1">
                            <span className="text-amber-500 font-mono font-bold">🔥 {u.streak}</span>
                            <span className="text-[9px] text-slate-400">days</span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold tracking-wide uppercase font-mono ${
                            u.role === "admin" ? "bg-rose-100 text-rose-800" : "bg-indigo-100 text-indigo-800"
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          {u.role !== "admin" ? (
                            <div className="flex items-center justify-end space-x-2">
                              {/* Suspend toggle */}
                              <button
                                onClick={() => handleToggleSuspend(u.id, !!u.suspended)}
                                className={`px-2.5 py-1 rounded text-[10px] font-bold transition-all ${
                                  u.suspended
                                    ? "bg-green-100 text-green-700 hover:bg-green-200"
                                    : "bg-amber-100 text-amber-700 hover:bg-amber-200"
                                }`}
                              >
                                {u.suspended ? "Unsuspend" : "Suspend"}
                              </button>

                              {/* Delete account */}
                              <button
                                onClick={() => handleDeleteUser(u.id)}
                                className="p-1 px-1.5 bg-red-50 text-red-650 hover:bg-red-100 rounded text-[10px] font-bold transition-all"
                              >
                                <Trash className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400 italic">System Owner</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
