import React, { useState } from 'react';
import {
  ArrowLeft,
  CalendarHeart,
  Check,
  Download,
  Eye,
  Heart,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Mail,
  Menu,
  MessageSquareHeart,
  Music,
  Palette,
  PartyPopper,
  Save,
  Sparkles,
  UserPen,
  X,
} from 'lucide-react';
import {
  BackupPayload,
  BirthdayConfig,
  StoredAudioRecord,
  StoredImageRecord,
} from '../../types/birthday';
import { BgmEditorPanel } from './BgmEditorPanel';
import {
  DesignEditorPanel,
  ExportAndBackupPanel,
  PreviewPanel,
  SectionManagementPanel,
} from './DesignSectionsExportEditors';
import {
  FutureEditorPanel,
  HiddenMessagesEditorPanel,
  MemoriesEditorPanel,
  NicknamesEditorPanel,
  ReasonsEditorPanel,
} from './MemoriesAndCardsEditors';
import {
  BirthdayMessagesPanel,
  DashboardTab,
  LoveLetterPanel,
  OverviewPanel,
  PersonalDetailsPanel,
} from './OverviewAndTextEditors';

interface EditingDashboardProps {
  config: BirthdayConfig;
  imagesMap: Record<string, StoredImageRecord>;
  audioRecord: StoredAudioRecord | null;
  hasUnsavedChanges: boolean;
  isSaving: boolean;
  onChange: (updater: (prev: BirthdayConfig) => BirthdayConfig) => void;
  onSave: () => Promise<void>;
  onImageSaved: (record: StoredImageRecord) => Promise<void>;
  onImageDeleted: (imageId: string) => Promise<void>;
  onAudioSaved: (record: StoredAudioRecord) => Promise<void>;
  onAudioCleared: () => Promise<void>;
  onImportBackup: (payload: BackupPayload) => Promise<void>;
  onRestoreDefaults: () => Promise<void>;
  onExitToBirthdayMode: () => void;
}

const NAV_ITEMS: Array<{
  id: DashboardTab;
  label: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}> = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'personal', label: 'Personal Details', icon: UserPen },
  { id: 'messages', label: 'Birthday Messages', icon: MessageSquareHeart },
  { id: 'letter', label: 'Love Letter', icon: Sparkles },
  { id: 'nicknames', label: 'Nickname Balloons', icon: PartyPopper },
  { id: 'memories', label: 'Our Memories', icon: ImageIcon },
  { id: 'reasons', label: 'Reasons I Love You', icon: Heart },
  { id: 'hidden', label: 'Hidden Messages', icon: Mail },
  { id: 'future', label: 'Our Future', icon: CalendarHeart },
  { id: 'design', label: 'Design & Colours', icon: Palette },
  { id: 'bgm', label: 'Background Music', icon: Music },
  { id: 'sections', label: 'Section Management', icon: Layers },
  { id: 'preview', label: 'Preview Website', icon: Eye },
  { id: 'export', label: 'Export Website', icon: Download },
];

export const EditingDashboard: React.FC<EditingDashboardProps> = ({
  config,
  imagesMap,
  audioRecord,
  hasUnsavedChanges,
  isSaving,
  onChange,
  onSave,
  onImageSaved,
  onImageDeleted,
  onAudioSaved,
  onAudioCleared,
  onImportBackup,
  onRestoreDefaults,
  onExitToBirthdayMode,
}) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) ?? NAV_ITEMS[0];

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-[#F5D0E0]">
        <p className="font-heading text-lg font-semibold text-[#694657]">
          Birthday Studio
        </p>
        <p className="text-xs text-[#8A6174] mt-0.5 truncate">
          For {config.personal.herName || 'Her'}
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Editor navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileNavOpen(false);
              }}
              className={`w-full min-h-[42px] px-3.5 py-2 rounded-xl text-sm font-medium flex items-center gap-3 transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#FCE4EC] text-[#B85F83]'
                  : 'text-[#694657] hover:bg-[#FFF1F5]'
              }`}
            >
              <Icon size={17} aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#F5D0E0]">
        <button
          type="button"
          onClick={onExitToBirthdayMode}
          className="w-full min-h-[42px] px-3.5 py-2 rounded-xl border border-[#EFA7C1] bg-[#FFF9FB] hover:bg-[#FCE4EC] text-[#694657] text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          <span>View Birthday Mode</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FFF7FA] text-[#694657] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[260px] shrink-0 bg-white border-r border-[#F5D0E0] sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileNavOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex bg-black/40"
          onClick={() => setMobileNavOpen(false)}
        >
          <div
            className="w-[270px] bg-white h-full shadow-xl border-r border-[#F5D0E0] relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation"
              className="absolute top-4 right-3 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#694657]"
            >
              <X size={20} />
            </button>
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Action Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#F5D0E0] px-4 sm:px-7 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open menu"
              className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#F5D0E0] text-[#694657]"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <h1 className="font-heading text-lg sm:text-xl font-semibold text-[#694657] truncate">
                {currentNav.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#8A6174] mr-1">
              {!hasUnsavedChanges && <Check size={14} className="text-[#B85F83]" />}
              <span>
                {isSaving
                  ? 'Saving...'
                  : hasUnsavedChanges
                  ? 'Unsaved edits'
                  : 'All changes saved'}
              </span>
            </span>

            <button
              type="button"
              onClick={() => void onSave()}
              disabled={isSaving}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#B85F83] hover:bg-[#A34F71] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              <Save size={15} aria-hidden="true" />
              <span>Save</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className="hidden sm:inline-flex min-h-[40px] px-3.5 py-2 rounded-xl border border-[#EFA7C1] bg-[#FFF5F8] hover:bg-[#FCE4EC] text-[#694657] text-xs font-medium items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Eye size={15} aria-hidden="true" />
              <span>Preview</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-7 max-w-6xl w-full mx-auto">
          {activeTab === 'overview' && (
            <OverviewPanel
              config={config}
              hasUnsavedChanges={hasUnsavedChanges}
              onNavigate={setActiveTab}
            />
          )}
          {activeTab === 'personal' && (
            <PersonalDetailsPanel config={config} onChange={onChange} />
          )}
          {activeTab === 'messages' && (
            <BirthdayMessagesPanel config={config} onChange={onChange} />
          )}
          {activeTab === 'letter' && (
            <LoveLetterPanel config={config} onChange={onChange} />
          )}
          {activeTab === 'nicknames' && (
            <NicknamesEditorPanel config={config} onChange={onChange} />
          )}
          {activeTab === 'memories' && (
            <MemoriesEditorPanel
              config={config}
              imagesMap={imagesMap}
              onChange={onChange}
              onImageSaved={onImageSaved}
              onImageDeleted={onImageDeleted}
            />
          )}
          {activeTab === 'reasons' && (
            <ReasonsEditorPanel config={config} onChange={onChange} />
          )}
          {activeTab === 'hidden' && (
            <HiddenMessagesEditorPanel config={config} onChange={onChange} />
          )}
          {activeTab === 'future' && (
            <FutureEditorPanel config={config} onChange={onChange} />
          )}
          {activeTab === 'design' && (
            <DesignEditorPanel config={config} onChange={onChange} />
          )}
          {activeTab === 'bgm' && (
            <BgmEditorPanel
              config={config}
              audioRecord={audioRecord}
              onChange={onChange}
              onAudioSaved={onAudioSaved}
              onAudioCleared={onAudioCleared}
            />
          )}
          {activeTab === 'sections' && (
            <SectionManagementPanel config={config} onChange={onChange} />
          )}
          {activeTab === 'preview' && (
            <PreviewPanel
              config={config}
              imagesMap={imagesMap}
              audioRecord={audioRecord}
              onOpenFullBirthdayMode={onExitToBirthdayMode}
            />
          )}
          {activeTab === 'export' && (
            <ExportAndBackupPanel
              config={config}
              imagesMap={imagesMap}
              audioRecord={audioRecord}
              onImportBackup={onImportBackup}
              onRestoreDefaults={onRestoreDefaults}
            />
          )}
        </main>
      </div>
    </div>
  );
};
