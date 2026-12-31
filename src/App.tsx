import React, { useState, useEffect } from 'react';
import { NavView } from './types';
import { useAcademicStorage } from './hooks/useAcademicStorage';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { ChatPage } from './pages/ChatPage';
import { HistoryPage } from './pages/HistoryPage';
import { SavedPage } from './pages/SavedPage';
import { SettingsPage } from './pages/SettingsPage';
import { ToolsDashboardPage } from './pages/tools/ToolsDashboardPage';
import { SummarizerPage } from './pages/tools/SummarizerPage';
import { NotesPage } from './pages/tools/NotesPage';
import { MCQPage } from './pages/tools/MCQPage';
import { QuizPage } from './pages/tools/QuizPage';
import { FlashcardsPage } from './pages/tools/FlashcardsPage';
import { MathSolverPage } from './pages/tools/MathSolverPage';
import { CodingAssistantPage } from './pages/tools/CodingAssistantPage';
import { StudyPlannerPage } from './pages/tools/StudyPlannerPage';
import { MyStudyPage } from './pages/MyStudyPage';
import { ResearchHubPage } from './pages/tools/ResearchHubPage';
import { ResearchAssistantPage } from './pages/tools/ResearchAssistantPage';
import { WebResearchPage } from './pages/tools/WebResearchPage';
import { MethodologyPage } from './pages/tools/MethodologyPage';
import { ResearchPaperPage } from './pages/tools/ResearchPaperPage';
import { LiteratureReviewPage } from './pages/tools/LiteratureReviewPage';
import { CitationAssistantPage } from './pages/tools/CitationAssistantPage';
import { TeachMePage } from './pages/tools/TeachMePage';
import { ExamPrepPage } from './pages/tools/ExamPrepPage';
import { DocumentStudyPage } from './pages/tools/DocumentStudyPage';
import { StudyAnalyticsPage } from './pages/tools/StudyAnalyticsPage';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { APP_ICON_PATH } from './constants/branding';

export default function App() {
  const [currentView, setCurrentView] = useState<NavView>('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [pendingPrompt, setPendingPrompt] = useState<string | undefined>(undefined);

  const {
    settings,
    updateSettings,
    chats,
    activeChatId,
    activeChat,
    setActiveChatId,
    messages,
    isLoadingMessages,
    createNewChat,
    renameChat,
    deleteChatById,
    addMessageToChat,
    savedItems,
    saveAiAnswer,
    removeSavedItem,
    isInitialized,
    refreshAll,
  } = useAcademicStorage();

  const handleStartNewChat = async (initialPrompt?: string) => {
    const newId = await createNewChat();
    setActiveChatId(newId);
    if (initialPrompt) {
      setPendingPrompt(initialPrompt);
    }
    setCurrentView('tutor');
  };

  const handleSelectChat = (chatId: string) => {
    setActiveChatId(chatId);
    setCurrentView('tutor');
  };

  const handleToggleThinking = async () => {
    await updateSettings({ highThinkingEnabled: !settings.highThinkingEnabled });
  };

  if (!isInitialized) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white select-none p-6 text-center">
        <img
          src={APP_ICON_PATH}
          alt="Academic Hub AI logo"
          className="w-16 h-16 rounded-2xl object-contain mb-4 shadow-xl shadow-black/50 border border-slate-700/50 animate-pulse"
        />
        <h2 className="text-base font-bold text-white tracking-tight">Academic Hub AI</h2>
        <p className="text-xs text-slate-400 mt-1">Loading study workspace...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      {/* Sidebar (Desktop Persistent & Mobile Drawer) */}
      <Sidebar
        currentView={currentView}
        onNavigate={(view) => setCurrentView(view)}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        onNewChat={() => handleStartNewChat()}
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={handleSelectChat}
        highThinkingEnabled={settings.highThinkingEnabled}
        onToggleThinking={handleToggleThinking}
      />

      {/* Main Content Area (Offset for desktop sidebar) */}
      <div className="md:pl-64 flex flex-col flex-1 min-h-screen">
        {/* Global Header */}
        <Header
          currentView={currentView}
          onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
          settings={settings}
          onUpdateSettings={updateSettings}
          onNewChat={() => handleStartNewChat()}
        />

        {/* View Routing */}
        <main className="flex-1 flex flex-col">
          <ErrorBoundary key={currentView}>
          {currentView === 'home' && (
            <LandingPage
              onNavigate={(view) => setCurrentView(view)}
              onStartNewChat={(prompt) => handleStartNewChat(prompt)}
            />
          )}

          {currentView === 'dashboard' && (
            <DashboardPage
              settings={settings}
              chats={chats}
              savedItems={savedItems}
              onNavigate={(view) => setCurrentView(view)}
              onSelectChat={handleSelectChat}
              onStartNewChat={(prompt) => handleStartNewChat(prompt)}
            />
          )}

          {currentView === 'tutor' && (
            <ChatPage
              activeChat={activeChat}
              activeChatId={activeChatId}
              messages={messages}
              settings={settings}
              isLoadingMessages={isLoadingMessages}
              onSendMessage={addMessageToChat}
              onRenameChat={renameChat}
              onDeleteChat={deleteChatById}
              onSaveAnswer={saveAiAnswer}
              onStartNewChat={createNewChat}
              onUpdateSettings={updateSettings}
              initialPrompt={pendingPrompt}
              onClearInitialPrompt={() => setPendingPrompt(undefined)}
            />
          )}

          {currentView === 'tools' && (
            <ToolsDashboardPage onNavigate={(view) => setCurrentView(view)} />
          )}

          {currentView === 'summarizer' && (
            <SummarizerPage
              settings={settings}
              onRefreshData={refreshAll}
            />
          )}

          {currentView === 'notes' && (
            <NotesPage
              settings={settings}
              onRefreshData={refreshAll}
            />
          )}

          {currentView === 'mcq' && (
            <MCQPage
              settings={settings}
              onRefreshData={refreshAll}
            />
          )}

          {currentView === 'quiz' && (
            <QuizPage
              settings={settings}
              onRefreshData={refreshAll}
            />
          )}

          {currentView === 'flashcards' && (
            <FlashcardsPage
              settings={settings}
              onRefreshData={refreshAll}
            />
          )}

          {currentView === 'math' && (
            <MathSolverPage
              settings={settings}
              onRefreshData={refreshAll}
            />
          )}

          {currentView === 'coding' && (
            <CodingAssistantPage
              settings={settings}
              onRefreshData={refreshAll}
            />
          )}

          {currentView === 'planner' && (
            <StudyPlannerPage
              settings={settings}
              onRefreshData={refreshAll}
            />
          )}

          {currentView === 'my-study' && (
            <MyStudyPage onNavigate={(view) => setCurrentView(view)} />
          )}

          {currentView === 'research-hub' && (
            <ResearchHubPage onNavigate={(view) => setCurrentView(view)} />
          )}

          {currentView === 'research-assistant' && (
            <ResearchAssistantPage
              settings={settings}
              onRefreshData={refreshAll}
            />
          )}

          {currentView === 'web-research' && (
            <WebResearchPage
              settings={settings}
              onRefreshData={refreshAll}
            />
          )}

          {currentView === 'methodology' && (
            <MethodologyPage
              settings={settings}
              onRefreshData={refreshAll}
            />
          )}

          {currentView === 'paper' && (
            <ResearchPaperPage
              settings={settings}
              onRefreshData={refreshAll}
            />
          )}

          {currentView === 'literature-review' && (
            <LiteratureReviewPage
              settings={settings}
              onRefreshData={refreshAll}
            />
          )}

          {currentView === 'citation' && (
            <CitationAssistantPage
              settings={settings}
              onRefreshData={refreshAll}
            />
          )}

          {currentView === 'teach-me' && (
            <TeachMePage
              settings={settings}
              onRefreshData={refreshAll}
            />
          )}

          {currentView === 'exam-prep' && (
            <ExamPrepPage
              settings={settings}
              onRefreshData={refreshAll}
            />
          )}

          {currentView === 'document-study' && (
            <DocumentStudyPage
              settings={settings}
              onRefreshData={refreshAll}
            />
          )}

          {currentView === 'analytics' && (
            <StudyAnalyticsPage onNavigate={(view) => setCurrentView(view)} />
          )}

          {currentView === 'history' && (
            <HistoryPage
              chats={chats}
              onSelectChat={handleSelectChat}
              onDeleteChat={deleteChatById}
              onRenameChat={renameChat}
              onNewChat={() => handleStartNewChat()}
            />
          )}

          {currentView === 'saved' && (
            <SavedPage
              savedItems={savedItems}
              onRemoveSaved={removeSavedItem}
              onSelectChat={handleSelectChat}
              onNavigateToChat={() => setCurrentView('tutor')}
            />
          )}

          {currentView === 'settings' && (
            <SettingsPage
              settings={settings}
              onUpdateSettings={updateSettings}
              onRefreshData={refreshAll}
            />
          )}
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
