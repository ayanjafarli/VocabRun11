import React, { useState, useRef, useEffect } from 'react';
import { AppNotification, Language, RouteId } from '../types/wordrun';

interface HeaderProps {
  activeRoute: RouteId;
  onNavigate: (route: RouteId) => void;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  streakDays: number;
  xp: number;
  notifications: AppNotification[];
  onMarkAllRead: () => void;
}

const NAV_ITEMS: { id: RouteId; labelAz: string; labelRu: string }[] = [
  { id: 'dashboard', labelAz: 'Ana Səhifə / Dashboard', labelRu: 'Главная / Dashboard' },
  { id: 'units', labelAz: 'Bölmələr (Units)', labelRu: 'Разделы (Units)' },
  {
    id: 'vocabulary-flashcards',
    labelAz: 'Lüğət (Vocabulary & Flashcards)',
    labelRu: 'Словарь (Flashcards)',
  },
  {
    id: 'runner-game',
    labelAz: 'WordRun Runner Oyunu (Game)',
    labelRu: 'Игра WordRun Runner',
  },
  {
    id: 'reading-comprehension',
    labelAz: 'Oxu (Reading Comprehension)',
    labelRu: 'Чтение (Reading)',
  },
  {
    id: 'essay-ai-evaluation',
    labelAz: 'İnşa & AI Qiymətləndirmə (Essay & AI)',
    labelRu: 'Эссе & AI Оценка',
  },
  {
    id: 'admin-teacher-panel',
    labelAz: 'Admin / Müəllim Paneli',
    labelRu: 'Панель Учителя',
  },
];

export const Header: React.FC<HeaderProps> = ({
  activeRoute,
  onNavigate,
  lang,
  onChangeLang,
  streakDays,
  xp,
  notifications,
  onMarkAllRead,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <header className="fixed top-0 left-0 w-full z-50">
      {/* Top BBC Editorial Masthead */}
      <div className="bg-[#121212] text-white border-t-[3px] border-[#bb0402]">
        <div className="max-w-7xl mx-auto px-4 sm:px-10 h-16 flex items-center justify-between gap-4">
          {/* Brand & Grade Badge */}
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-[#FFB800] cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="font-serif-editorial text-2xl font-bold tracking-tight text-white">
                Word<span className="text-[#bb0402] italic">Run</span>
              </span>
            </button>
            <div className="h-6 w-[1px] bg-[#727786]/70 hidden sm:block" />
            <span className="hidden sm:inline-block text-[11px] font-bold uppercase tracking-wider text-white bg-[#bb0402] px-2.5 py-1 whitespace-nowrap shrink-0">
              {lang === 'az' ? 'DİM 11-ci Sinif' : 'ГИА 11 Класс'}
            </span>
          </div>

          {/* Right Side Metrics & User Controls */}
          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            <div className="hidden md:flex items-center gap-2">
              <div className="flex items-center gap-1 bg-[#FFB800] text-[#121212] px-2.5 py-1 text-[13px] font-bold tabular-nums whitespace-nowrap shrink-0">
                <span className="material-symbols-outlined text-[18px]">local_fire_department</span>
                <span>
                  {streakDays} {lang === 'az' ? 'GÜN' : 'ДНЕЙ'}
                </span>
              </div>
              <div className="flex items-center gap-1 bg-[#303030] text-white px-2.5 py-1 text-[13px] font-semibold tabular-nums border border-white/10 whitespace-nowrap shrink-0">
                <span className="material-symbols-outlined text-[18px] text-[#FFB800]">star</span>
                <span>{xp.toLocaleString()} XP</span>
              </div>
            </div>

            {/* AZ / RU Language Switcher */}
            <div className="inline-flex items-center border border-white/80 p-[2px] shrink-0">
              <button
                type="button"
                onClick={() => onChangeLang('az')}
                className={`px-2 py-0.5 text-[11px] font-bold tracking-wider transition-colors cursor-pointer ${
                  lang === 'az'
                    ? 'bg-white text-[#121212]'
                    : 'text-white hover:bg-[#303030]'
                }`}
              >
                AZ
              </button>
              <button
                type="button"
                onClick={() => onChangeLang('ru')}
                className={`px-2 py-0.5 text-[11px] font-bold tracking-wider transition-colors cursor-pointer ${
                  lang === 'ru'
                    ? 'bg-white text-[#121212]'
                    : 'text-white hover:bg-[#303030]'
                }`}
              >
                RU
              </button>
            </div>

            {/* Notifications Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                aria-label={lang === 'az' ? 'Bildirişlər' : 'Уведомления'}
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative text-white p-1.5 hover:bg-[#303030] transition-colors cursor-pointer flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[20px]">notifications</span>
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-[#bb0402] rounded-full" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white text-[#121212] border-2 border-[#121212] shadow-xl z-50">
                  <div className="bg-[#121212] text-white px-4 py-2.5 flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider">
                      {lang === 'az' ? 'Bildirişlər' : 'Уведомления'} ({unreadCount})
                    </span>
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="text-[11px] text-[#FFB800] hover:underline font-semibold cursor-pointer"
                    >
                      {lang === 'az' ? 'Oxunmuş et' : 'Прочитать все'}
                    </button>
                  </div>
                  <div className="divide-y divide-[#E2E2E6] max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          onNavigate(n.targetRoute);
                          setNotifOpen(false);
                        }}
                        className={`w-full text-left p-3 hover:bg-[#F4F4F6] transition-colors cursor-pointer flex flex-col gap-1 ${
                          n.unread ? 'bg-[#F9F9FB]' : 'bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-[#0056bf] uppercase">
                            {n.unread ? (lang === 'az' ? 'Yeni' : 'Новое') : ''}
                          </span>
                          <span className="text-[11px] text-[#727786]">{n.timeLabel}</span>
                        </div>
                        <p className="text-[13px] font-medium text-[#121212] leading-snug">
                          {lang === 'az' ? n.titleAz : n.titleRu}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Student Profile */}
            <div className="flex items-center gap-2 pl-2 border-l border-white/10">
              <div className="hidden lg:flex flex-col text-right">
                <span className="text-[13px] font-semibold text-white leading-tight whitespace-nowrap">
                  Ayan Cəfərli
                </span>
                <span className="text-[11px] font-bold text-[#c2c6d7] leading-tight uppercase tracking-wider whitespace-nowrap">
                  {lang === 'az' ? '11-ci Sinif Şagirdi' : 'Ученица 11 класса'}
                </span>
              </div>
              <div className="w-8 h-8 rounded-full bg-[#0056bf] flex items-center justify-center ring-2 ring-[#FFB800] shrink-0">
                <span className="material-symbols-outlined text-white text-[18px]">person</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Second Level Broadhead Editorial Navigation Strip */}
      <div className="bg-white border-b-2 border-[#121212] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-10 h-14 flex items-center">
          <nav className="flex items-center gap-1 overflow-x-auto py-1 w-full">
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3.5 py-2 text-[13px] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#121212] text-white font-bold'
                      : 'font-semibold text-[#424754] hover:text-[#121212] hover:bg-[#F4F4F6]'
                  }`}
                >
                  {lang === 'az' ? item.labelAz : item.labelRu}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
};
