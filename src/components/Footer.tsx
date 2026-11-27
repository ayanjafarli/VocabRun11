import React from 'react';
import { Language, RouteId } from '../types/wordrun';

interface FooterProps {
  onNavigate: (route: RouteId) => void;
  lang: Language;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, lang }) => {
  return (
    <footer className="w-full bg-[#121212] text-white border-t-4 border-[#bb0402]">
      <div className="max-w-7xl mx-auto px-4 sm:px-10 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start pb-6 border-b border-[#303030]">
          {/* Brand Summary */}
          <div className="md:col-span-5 flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="font-serif-editorial text-xl uppercase tracking-tight text-white font-bold">
                WordRun DİM
              </span>
              <span className="text-[11px] font-bold uppercase tracking-wider bg-white text-[#121212] px-2 py-0.5">
                Abituriyent 2025
              </span>
            </div>
            <p className="text-[14px] text-[#c2c6d7] max-w-md leading-relaxed">
              {lang === 'az'
                ? 'Dövlət İmtahan Mərkəzi (DİM) 11-ci sinif buraxılış və qəbul imtahanları standartlarına uyğunlaşdırılmış interaktiv İngilis dili hazırlıq və leksika platforması.'
                : 'Интерактивная платформа подготовки по английскому языку для 11 класса, адаптированная к стандартам ГИА (DİM).'}
            </p>
            <div className="pt-1">
              <span className="text-[11px] font-bold text-[#FFB800] uppercase tracking-wider">
                {lang === 'az'
                  ? 'DİM Qrammatika & Leksika Proqramı ilə 100% Tam Uyğunluq'
                  : '100% соответствие программе грамматики и лексики DİM'}
              </span>
            </div>
          </div>

          {/* Creator & Contact */}
          <div className="md:col-span-4 flex flex-col gap-1">
            <span className="text-[11px] font-bold text-[#c2c6d7] uppercase tracking-wider mb-1">
              {lang === 'az' ? 'Müəllif & Əlaqə Məlumatı' : 'Автор и контакты'}
            </span>
            <span className="font-serif-editorial text-lg font-bold text-white">
              Ayan Jafarli
            </span>
            <span className="text-[14px] text-[#c2c6d7]">
              {lang === 'az'
                ? 'Platformanın Yaradıcısı & Tədris Kuratoru'
                : 'Создатель платформы и куратор обучения'}
            </span>
            <a
              href="tel:+994503185810"
              className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-white hover:text-[#FFB800] transition-colors pt-2 w-fit"
            >
              <span className="material-symbols-outlined text-[18px] text-[#FFB800]">call</span>
              <span className="tabular-nums">+994 50 318 58 10</span>
            </a>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 flex flex-col gap-1.5">
            <span className="text-[11px] font-bold text-[#c2c6d7] uppercase tracking-wider mb-1">
              {lang === 'az' ? 'Sürətli Keçidlər' : 'Быстрые переходы'}
            </span>
            <div className="flex flex-col gap-1.5 text-[13px] font-semibold">
              <button
                type="button"
                onClick={() => onNavigate('vocabulary-flashcards')}
                className="text-left text-[#c2c6d7] hover:text-white transition-colors cursor-pointer"
              >
                {lang === 'az' ? 'Lüğət & DİM Kartları' : 'Словарь и карточки'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('reading-comprehension')}
                className="text-left text-[#c2c6d7] hover:text-white transition-colors cursor-pointer"
              >
                {lang === 'az' ? 'Oxu Mətnləri (Reading)' : 'Тексты для чтения'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('essay-ai-evaluation')}
                className="text-left text-[#c2c6d7] hover:text-white transition-colors cursor-pointer"
              >
                {lang === 'az' ? 'Sınaq İnşaları & Rubriklər' : 'Пробные эссе и рубрики'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('admin-teacher-panel')}
                className="text-left text-[#c2c6d7] hover:text-white transition-colors cursor-pointer"
              >
                {lang === 'az' ? 'Müəllim Monitorinqi' : 'Мониторинг учителя'}
              </button>
            </div>
          </div>
        </div>

        <div className="pt-4 flex flex-col md:flex-row items-center justify-between gap-4 text-[#c2c6d7] text-[11px] font-bold uppercase tracking-wider">
          <span>
            Created by Ayan Jafarli | WordRun Educational Technologies © 2025. Bütün hüquqlar qorunur.
          </span>
          <div className="flex items-center gap-4">
            <span>DİM Standartı: 11-ci Sinif İngilis Dili</span>
            <span aria-hidden="true">|</span>
            <span>Dil seçimi: AZ / RU</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
