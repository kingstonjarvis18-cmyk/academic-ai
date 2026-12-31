import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Sparkles,
  SlidersHorizontal,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Clock,
  BookOpen,
  Search,
  Check,
} from 'lucide-react';
import {
  AcademicSettings,
  StudyPlanRecord,
  PlannedSession,
  PlannerSubjectItem,
} from '../../types';
import { sendAcademicTool } from '../../services/api';
import {
  saveStudyPlan,
  getAllStudyPlans,
  deleteStudyPlan,
} from '../../storage/planner';
import { ToolHeader } from '../../components/tools/ToolHeader';
import { ToolLayout } from '../../components/tools/ToolLayout';
import { ToolActionButtons } from '../../components/tools/ToolActionButtons';
import { ToolEmptyState } from '../../components/tools/ToolEmptyState';
import { ToolLoadingState } from '../../components/tools/ToolLoadingState';
import { ToolErrorState } from '../../components/tools/ToolErrorState';

interface StudyPlannerPageProps {
  settings: AcademicSettings;
  onRefreshData?: () => Promise<void>;
}

const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export const StudyPlannerPage: React.FC<StudyPlannerPageProps> = ({
  settings,
  onRefreshData,
}) => {
  const [activeTab, setActiveTab] = useState<'generator' | 'history'>('generator');
  const [goal, setGoal] = useState('Final Exam Revision');
  const [hoursPerDay, setHoursPerDay] = useState(3);
  const [preferredDuration, setPreferredDuration] = useState(45);
  const [style, setStyle] = useState<'Balanced' | 'Intensive' | 'Review'>('Balanced');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState('');

  // Available days
  const [availableDays, setAvailableDays] = useState<string[]>([
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ]);

  // Subjects
  const [subjects, setSubjects] = useState<PlannerSubjectItem[]>([
    {
      id: 'sub_1',
      name: settings.subject || 'Mathematics',
      topics: 'Calculus, Vectors',
      priority: 'High',
      difficulty: 'Hard',
    },
    {
      id: 'sub_2',
      name: 'Physics',
      topics: 'Electromagnetism, Optics',
      priority: 'Medium',
      difficulty: 'Medium',
    },
  ]);

  // Options
  const [options, setOptions] = useState({
    includeBreaks: true,
    includeRevision: true,
    includePractice: true,
    includeRestDay: true,
  });

  // State for active plan
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPlan, setCurrentPlan] = useState<StudyPlanRecord | null>(null);
  const [isSaved, setIsSaved] = useState(false);

  // Saved Plans
  const [savedPlans, setSavedPlans] = useState<StudyPlanRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const loadSaved = async () => {
    try {
      const list = await getAllStudyPlans();
      setSavedPlans(list);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadSaved();
  }, []);

  const toggleDay = (day: string) => {
    if (availableDays.includes(day)) {
      if (availableDays.length > 1) {
        setAvailableDays(availableDays.filter((d) => d !== day));
      }
    } else {
      setAvailableDays([...availableDays, day]);
    }
  };

  const addSubject = () => {
    const newSub: PlannerSubjectItem = {
      id: `sub_${Date.now()}`,
      name: '',
      topics: '',
      priority: 'Medium',
      difficulty: 'Medium',
    };
    setSubjects([...subjects, newSub]);
  };

  const updateSubject = (id: string, field: keyof PlannerSubjectItem, value: any) => {
    setSubjects(
      subjects.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
  };

  const removeSubject = (id: string) => {
    if (subjects.length > 1) {
      setSubjects(subjects.filter((s) => s.id !== id));
    }
  };

  const handleGeneratePlan = async () => {
    const validSubs = subjects.filter((s) => s.name.trim().length > 0);
    if (validSubs.length === 0) {
      setError('Please add at least one subject with a name.');
      return;
    }

    setLoading(true);
    setError(null);
    setIsSaved(false);

    try {
      const response = await sendAcademicTool<{
        title: string;
        summary: string;
        totalStudyHours: number;
        schedule: Array<{ date: string; dayName: string; sessions: PlannedSession[] }>;
      }>({
        tool: 'planner',
        input: {
          goal: goal.trim(),
          subjects: validSubs,
          hoursPerDay,
          availableDays,
          startDate,
          endDate,
          preferredDuration,
          style,
          options,
        },
        academicLevel: settings.academicLevel,
        subject: settings.subject,
        language: settings.language,
        responseStyle: settings.responseStyle,
        thinkingMode: true,
      });

      const data = response.data;
      const newPlan: StudyPlanRecord = {
        id: `plan_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: data.title || `${goal} Timetable`,
        academicLevel: settings.academicLevel,
        goal,
        summary: data.summary || '',
        totalStudyHours: data.totalStudyHours || hoursPerDay * 5,
        schedule: data.schedule || [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      setCurrentPlan(newPlan);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to generate study plan.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSessionComplete = async (dayIdx: number, sessionIdx: number) => {
    if (!currentPlan) return;

    const nextSchedule = [...currentPlan.schedule];
    const targetSession = nextSchedule[dayIdx].sessions[sessionIdx];
    targetSession.isCompleted = !targetSession.isCompleted;

    const updatedPlan: StudyPlanRecord = {
      ...currentPlan,
      schedule: nextSchedule,
      updatedAt: Date.now(),
    };

    setCurrentPlan(updatedPlan);

    // If already saved, persist change to IndexedDB immediately
    if (isSaved) {
      try {
        await saveStudyPlan(updatedPlan);
        await loadSaved();
        if (onRefreshData) await onRefreshData();
      } catch {
        // ignore
      }
    }
  };

  const handleSavePlan = async () => {
    if (!currentPlan) return;
    try {
      await saveStudyPlan(currentPlan);
      setIsSaved(true);
      await loadSaved();
      if (onRefreshData) await onRefreshData();
    } catch {
      setError('Failed to save study plan.');
    }
  };

  const handleDeleteSaved = async (id: string) => {
    try {
      await deleteStudyPlan(id);
      await loadSaved();
      if (currentPlan?.id === id) {
        setCurrentPlan(null);
      }
      if (onRefreshData) await onRefreshData();
    } catch {
      // ignore
    }
  };

  const handleCopy = () => {
    if (!currentPlan) return;
    let txt = `${currentPlan.title}\nTotal Study Hours: ${currentPlan.totalStudyHours}h\nSummary: ${currentPlan.summary}\n\n`;
    currentPlan.schedule.forEach((day) => {
      txt += `=== ${day.dayName} (${day.date}) ===\n`;
      day.sessions.forEach((s) => {
        txt += `• [${s.startTime}] ${s.subject} - ${s.topic} (${s.durationMinutes}m, ${s.type})\n`;
        if (s.tasks?.length) {
          txt += `   Tasks: ${s.tasks.join(', ')}\n`;
        }
      });
      txt += '\n';
    });
    navigator.clipboard.writeText(txt);
  };

  const handleDownloadTxt = () => {
    if (!currentPlan) return;
    let txt = `Academic Hub AI - Study Timetable\nGoal: ${currentPlan.goal}\nDate Generated: ${new Date().toLocaleDateString()}\n\n`;
    txt += `Overview:\n${currentPlan.summary}\n\n`;
    currentPlan.schedule.forEach((day) => {
      txt += `--------------------------------------------------\n`;
      txt += `${day.dayName.toUpperCase()} (${day.date})\n`;
      txt += `--------------------------------------------------\n`;
      day.sessions.forEach((s) => {
        txt += `[${s.startTime}] ${s.subject}: ${s.topic} [${s.type} - ${s.durationMinutes} mins]\n`;
        if (s.tasks?.length) {
          s.tasks.forEach((t) => (txt += `   - ${t}\n`));
        }
      });
      txt += '\n';
    });

    const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `study-schedule-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Progress stats
  const totalSessions = currentPlan?.schedule.reduce((acc, d) => acc + d.sessions.length, 0) || 0;
  const completedSessions = currentPlan?.schedule.reduce(
    (acc, d) => acc + d.sessions.filter((s) => s.isCompleted).length,
    0
  ) || 0;
  const completionPct = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;

  const filteredPlans = savedPlans.filter((p) =>
    p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.goal.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <ToolLayout
      header={
        <ToolHeader
          icon={Calendar}
          title="Intelligent Study Planner"
          description="Build personalized, realistic daily timetables balanced across subjects, revision cycles, and exam dates."
          badge={`${settings.academicLevel} • Plan`}
        />
      }
      activeTab={activeTab}
      onTabChange={setActiveTab}
      historyCount={savedPlans.length}
      historySection={
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Saved Study Plans ({savedPlans.length})
              </h2>
              <p className="text-xs text-slate-500">
                Timetables and schedules stored locally on your device.
              </p>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search study plans..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {filteredPlans.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              {savedPlans.length === 0
                ? 'No study plans saved yet. Generate your first timetable in the Create New tab!'
                : 'No plans match your search.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredPlans.map((plan) => (
                <div
                  key={plan.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-md border border-teal-100 dark:border-teal-900">
                        {plan.totalStudyHours}h Total
                      </span>
                      <span className="text-[11px] text-slate-400">
                        {new Date(plan.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-1">
                      {plan.title}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {plan.summary}
                    </p>
                  </div>

                  <div className="pt-3 mt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentPlan(plan);
                        setIsSaved(true);
                        setActiveTab('generator');
                      }}
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      View Timetable
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteSaved(plan.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Delete plan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      }
      inputSection={
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-xs">
          {/* Goal & Dates */}
          <div>
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block mb-1">
              Study Goal / Exam Target
            </label>
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g. Midterm Exams, Medical Board Sprint, AP Calculus Prep..."
              className="w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block mb-1">
                Exam / Target Date (Optional)
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Subjects List */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                Subjects & Priorities
              </label>
              <button
                type="button"
                onClick={addSubject}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Subject</span>
              </button>
            </div>

            <div className="space-y-2">
              {subjects.map((sub) => (
                <div
                  key={sub.id}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={sub.name}
                      onChange={(e) => updateSubject(sub.id, 'name', e.target.value)}
                      placeholder="Subject name (e.g. Physics)"
                      className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 outline-none focus:border-indigo-500"
                    />
                    <select
                      value={sub.priority}
                      onChange={(e) => updateSubject(sub.id, 'priority', e.target.value)}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                      title="Priority"
                    >
                      <option value="High">High Priority</option>
                      <option value="Medium">Medium Priority</option>
                      <option value="Low">Low Priority</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => removeSubject(sub.id)}
                      disabled={subjects.length <= 1}
                      className="p-1 text-slate-400 hover:text-rose-500 disabled:opacity-30"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <input
                    type="text"
                    value={sub.topics || ''}
                    onChange={(e) => updateSubject(sub.id, 'topics', e.target.value)}
                    placeholder="Key chapters or focus areas (comma-separated)..."
                    className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1 text-[11px] text-slate-700 dark:text-slate-300 outline-none focus:border-indigo-500"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Time & Days */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block mb-1">
                  Daily Study Target
                </label>
                <select
                  value={hoursPerDay}
                  onChange={(e) => setHoursPerDay(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                >
                  <option value={2}>2 Hours / Day</option>
                  <option value={3}>3 Hours / Day</option>
                  <option value={4}>4 Hours / Day</option>
                  <option value={5}>5 Hours / Day</option>
                  <option value={6}>6 Hours / Day</option>
                </select>
              </div>

              <div>
                <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block mb-1">
                  Session Block
                </label>
                <select
                  value={preferredDuration}
                  onChange={(e) => setPreferredDuration(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 outline-none focus:border-indigo-500"
                >
                  <option value={25}>25 min (Pomodoro)</option>
                  <option value={45}>45 min (Standard)</option>
                  <option value={60}>60 min (Deep Work)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block mb-1.5">
                Available Days
              </label>
              <div className="flex flex-wrap gap-1.5">
                {DAYS_OF_WEEK.map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`text-[11px] px-2.5 py-1 rounded-lg border font-medium transition-colors ${
                      availableDays.includes(day)
                        ? 'bg-teal-50 dark:bg-teal-950/60 border-teal-300 dark:border-teal-800 text-teal-700 dark:text-teal-300'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={handleGeneratePlan}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{loading ? 'Building Schedule...' : 'Generate Daily Timetable'}</span>
            </button>
          </div>
        </div>
      }
      outputSection={
        <div className="space-y-4">
          {error && <ToolErrorState error={error} onRetry={handleGeneratePlan} />}

          {loading && (
            <ToolLoadingState
              toolName="Study Planner"
              stepDescription="Calculating study workload, arranging spaced revision cycles, and distributing subject priorities..."
              thinkingMode={true}
            />
          )}

          {!loading && !error && !currentPlan && (
            <ToolEmptyState
              icon={Calendar}
              title="Intelligent Timetable Generator"
              description="Define your target exam and subjects to generate a realistic, customizable study schedule with interactive session tracking."
              tips={[
                'Distributes hard and high-priority subjects earlier in the day',
                'Integrates active revision cycles automatically',
                'Interactive checkboxes track daily completion',
              ]}
            />
          )}

          {!loading && currentPlan && (
            <div className="space-y-5">
              {/* Header Card with Progress */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-xs">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                      {currentPlan.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Target: {currentPlan.totalStudyHours} Study Hours • {currentPlan.schedule.length} Days Planned
                    </p>
                  </div>

                  <ToolActionButtons
                    onCopy={handleCopy}
                    onSave={handleSavePlan}
                    onDownloadTxt={handleDownloadTxt}
                    onRegenerate={handleGeneratePlan}
                    isSaved={isSaved}
                  />
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      Session Completion Progress
                    </span>
                    <span className="font-bold text-teal-600 dark:text-teal-400">
                      {completedSessions} of {totalSessions} completed ({completionPct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-teal-600 h-full transition-all duration-300 rounded-full"
                      style={{ width: `${completionPct}%` }}
                    />
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                  {currentPlan.summary}
                </p>
              </div>

              {/* Schedule Days */}
              <div className="space-y-4">
                {currentPlan.schedule.map((day, dayIdx) => (
                  <div
                    key={day.date || dayIdx}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3 shadow-xs"
                  >
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {day.dayName}
                        </span>
                        <span className="text-xs text-slate-400">
                          {day.date}
                        </span>
                      </div>

                      <span className="text-xs text-slate-500 font-medium">
                        {day.sessions.length} sessions
                      </span>
                    </div>

                    {/* Sessions List */}
                    <div className="space-y-2.5">
                      {day.sessions.map((session, sIdx) => {
                        const isDone = !!session.isCompleted;

                        return (
                          <div
                            key={session.id || sIdx}
                            className={`p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                              isDone
                                ? 'bg-slate-50/40 dark:bg-slate-800/20 border-slate-200/50 dark:border-slate-800/50 opacity-60'
                                : 'bg-slate-50/80 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/80'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => handleToggleSessionComplete(dayIdx, sIdx)}
                              className="mt-0.5 text-slate-400 hover:text-teal-600 transition-colors"
                              title={isDone ? 'Mark uncompleted' : 'Mark completed'}
                            >
                              {isDone ? (
                                <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-teal-400" />
                              ) : (
                                <Circle className="w-4 h-4" />
                              )}
                            </button>

                            <div className="flex-1 space-y-1">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <span className={`text-xs font-bold ${isDone ? 'line-through text-slate-400' : 'text-slate-900 dark:text-slate-100'}`}>
                                    {session.subject}
                                  </span>
                                  <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-900">
                                    {session.type}
                                  </span>
                                </div>

                                <div className="flex items-center gap-1 text-[11px] text-slate-500 font-mono">
                                  <Clock className="w-3 h-3 text-slate-400" />
                                  <span>
                                    {session.startTime} ({session.durationMinutes}m)
                                  </span>
                                </div>
                              </div>

                              <p className={`text-xs ${isDone ? 'line-through text-slate-400' : 'text-slate-600 dark:text-slate-300'}`}>
                                {session.topic}
                              </p>

                              {session.tasks && session.tasks.length > 0 && (
                                <div className="pt-1 flex flex-wrap gap-1.5">
                                  {session.tasks.map((task, tIdx) => (
                                    <span
                                      key={tIdx}
                                      className="text-[10px] px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                                    >
                                      • {task}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      }
    />
  );
};
