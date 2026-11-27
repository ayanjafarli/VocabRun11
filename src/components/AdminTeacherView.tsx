import React, { useState } from 'react';
import { Language, PartOfSpeech, StudentRecord, VocabWord } from '../types/wordrun';

interface AdminTeacherViewProps {
  lang: Language;
  students: StudentRecord[];
  words: VocabWord[];
  onAddWord: (word: VocabWord) => void;
}

export const AdminTeacherView: React.FC<AdminTeacherViewProps> = ({
  lang,
  students,
  words,
  onAddWord,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);
  const [newWord, setNewWord] = useState('');
  const [newIpa, setNewIpa] = useState('');
  const [newPos, setNewPos] = useState<PartOfSpeech>('Noun');
  const [newUnitId, setNewUnitId] = useState<number>(4);
  const [newMeaningAz, setNewMeaningAz] = useState('');
  const [newMeaningRu, setNewMeaningRu] = useState('');
  const [newContextEn, setNewContextEn] = useState('');
  const [addedBanner, setAddedBanner] = useState<string | null>(null);

  const filteredStudents = students.filter((s) =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const avgEssay = (
    students.reduce((acc, s) => acc + s.essayAvg, 0) / Math.max(1, students.length)
  ).toFixed(1);
  const avgWords = Math.round(
    students.reduce((acc, s) => acc + s.wordsMastered, 0) / Math.max(1, students.length)
  );

  const handleCreateWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || !newMeaningAz.trim()) return;

    const nextNum = String(words.length + 1).padStart(2, '0');
    const created: VocabWord = {
      id: `w-custom-${Date.now()}`,
      number: nextNum,
      unitId: newUnitId,
      word: newWord.trim(),
      ipa: newIpa.trim() || '/.../',
      syllables: newWord.trim().toLowerCase(),
      pos: newPos,
      posLabelAz:
        newPos === 'Noun'
          ? 'İsim • Noun'
          : newPos === 'Verb'
          ? 'Feil • Verb'
          : 'Sifət • Adjective',
      posLabelRu:
        newPos === 'Noun'
          ? 'Существительное'
          : newPos === 'Verb'
          ? 'Глагол'
          : 'Прилагательное',
      cefr: 'B2 / DİM',
      dimCode: `DİM-U${newUnitId}-${nextNum}`,
      frequencyLabel: 'Tezlik Dərəcəsi: Müəllim Əlavəsi',
      examWeight: 'Yüksək (Müəllim Seçimi)',
      examWeightHigh: true,
      meaningAz: newMeaningAz.trim(),
      explanationAz: `Müəllim tərəfindən Unit ${newUnitId} üçün əlavə edilmiş rəsmi DİM sözü.`,
      meaningRu: newMeaningRu.trim() || newMeaningAz.trim(),
      explanationRu: `Добавлено учителем для раздела Unit ${newUnitId}.`,
      contextEn:
        newContextEn.trim() ||
        `Understanding the concept of "${newWord.trim()}" is essential for 11th-grade exams.`,
      contextAz: `"${newWord.trim()}" anlayışını bilmək 11-ci sinif imtahanları üçün vacibdir.`,
      wordFamily: [{ label: newPos, value: newWord.trim() }],
      collocations: [{ phrase: newWord.trim(), meaningAz: newMeaningAz.trim() }],
      synonyms: ['essential'],
      antonyms: ['optional'],
      dimTrapNoteAz: 'Müəllim tərəfindən sinif proqramına əlavə olunmuşdur.',
      status: 'pending',
      favorited: false,
    };

    onAddWord(created);
    setAddedBanner(`"${created.word}" sözü lüğət bazasına əlavə edildi.`);
    setNewWord('');
    setNewIpa('');
    setNewMeaningAz('');
    setNewMeaningRu('');
    setNewContextEn('');
  };

  return (
    <div className="max-w-7xl mx-auto w-full px-4 sm:px-10 py-8 flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b-2 border-[#121212]">
        <div>
          <div className="flex items-center gap-2 text-[12px] font-semibold text-[#424754] mb-1">
            <span className="bg-[#121212] text-white px-2 py-0.5 text-[11px] font-bold uppercase">
              Müəllim &amp; Kurator Monitorinqi
            </span>
            <span aria-hidden="true">·</span>
            <span>Sinif 11A · 2024–2025</span>
          </div>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-[#121212]">
            {lang === 'az'
              ? 'Admin / Müəllim Analitika və İdarəetmə Paneli'
              : 'Панель мониторинга и управления учителя'}
          </h1>
        </div>

        <div className="text-[13px] font-semibold text-[#424754] tabular-nums">
          Aktiv Lüğət Bazası: <strong className="text-[#121212]">{words.length} Söz</strong>
        </div>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 border border-[#E2E2E6]">
          <div className="text-[11px] font-bold uppercase text-[#727786]">Şagird Sayı (11A)</div>
          <div className="font-serif-editorial text-3xl font-bold text-[#121212] mt-1 tabular-nums">
            {students.length} Şagird
          </div>
          <div className="text-[13px] text-[#0056bf] mt-1">100% həftəlik aktivlik</div>
        </div>

        <div className="bg-white p-5 border border-[#E2E2E6]">
          <div className="text-[11px] font-bold uppercase text-[#727786]">
            Ortalama Esse Balı
          </div>
          <div className="font-serif-editorial text-3xl font-bold text-[#121212] mt-1 tabular-nums">
            {avgEssay} <span className="text-lg font-normal text-[#727786]">/ 30</span>
          </div>
          <div className="text-[13px] text-[#424754] mt-1">DİM meyarları üzrə</div>
        </div>

        <div className="bg-white p-5 border border-[#E2E2E6]">
          <div className="text-[11px] font-bold uppercase text-[#727786]">
            Ortalama Söz Ustası
          </div>
          <div className="font-serif-editorial text-3xl font-bold text-[#121212] mt-1 tabular-nums">
            {avgWords} <span className="text-lg font-normal text-[#727786]">/ 600</span>
          </div>
          <div className="text-[13px] text-[#424754] mt-1">Units 1–4 üzrə irəliləyiş</div>
        </div>

        <div className="bg-white p-5 border border-[#E2E2E6]">
          <div className="text-[11px] font-bold uppercase text-[#727786]">
            Ən Çətin Qrammatik Mövzu
          </div>
          <div className="font-serif-editorial text-2xl font-bold text-[#bb0402] mt-1">
            Articles &amp; Reported Speech
          </div>
          <div className="text-[13px] text-[#424754] mt-1">Əlavə təkrar tövsiyə olunur</div>
        </div>
      </section>

      {/* Main Grid: Student Roster Table (7 Cols) + Add DİM Word Form (5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white border border-[#E2E2E6] p-6 shadow-xs flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E2E2E6]">
            <h2 className="font-serif-editorial text-xl font-bold text-[#121212]">
              11A Sinfi Şagird Nəticələri
            </h2>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Şagird axtar..."
              className="px-3 py-1.5 bg-[#f0eded] text-[13px] border border-[#E2E2E6] focus:bg-white focus:border-[#121212] outline-none"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="bg-[#eae7e7] text-[#121212] text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-2.5 px-3">Şagird</th>
                  <th className="py-2.5 px-3">Zolaq</th>
                  <th className="py-2.5 px-3">Lüğət</th>
                  <th className="py-2.5 px-3">Runner</th>
                  <th className="py-2.5 px-3">Esse Ort.</th>
                  <th className="py-2.5 px-3 text-right">Rəy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0eded] tabular-nums">
                {filteredStudents.map((st) => (
                  <tr
                    key={st.id}
                    className={st.isCurrentUser ? 'bg-[#d9e2ff]/30 font-medium' : 'hover:bg-[#F9F9FB]'}
                  >
                    <td className="py-3 px-3 font-semibold text-[#121212]">
                      {st.name}
                      <div className="text-[11px] text-[#727786] font-normal">
                        Zəif sahə: {st.weakArea}
                      </div>
                    </td>
                    <td className="py-3 px-3">{st.streakDays} gün</td>
                    <td className="py-3 px-3">{st.wordsMastered}/600</td>
                    <td className="py-3 px-3 font-mono-code font-bold text-[#0056bf]">
                      {st.runnerScore.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 font-bold">{st.essayAvg}/30</td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedStudent(st)}
                        className="text-[#0056bf] hover:underline font-semibold cursor-pointer"
                      >
                        İnşaya Bax
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedStudent && (
            <div className="bg-[#F9F9FB] border border-[#121212] p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase text-[#bb0402]">
                  Seçilmiş Şagird İnşa Dosyesi
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="text-[12px] font-bold text-[#121212] hover:underline cursor-pointer"
                >
                  Bağla
                </button>
              </div>
              <div className="text-[15px] font-bold text-[#121212]">
                {selectedStudent.name} — “{selectedStudent.recentEssayTitle}”
              </div>
              <div className="text-[13px] text-[#424754] tabular-nums">
                Son AI &amp; Müəllim Balı: <strong>{selectedStudent.recentEssayScore}/30</strong> ·
                Fokus tələb edən mövzu: <strong>{selectedStudent.weakArea}</strong>
              </div>
            </div>
          )}
        </section>

        {/* Add New DİM Vocabulary Word Form */}
        <section className="lg:col-span-5 bg-white border border-[#E2E2E6] p-6 shadow-xs flex flex-col gap-4">
          <div className="pb-3 border-b border-[#E2E2E6]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#0056bf]">
              Kurikulum Redaktoru
            </span>
            <h2 className="font-serif-editorial text-xl font-bold text-[#121212] mt-0.5">
              Lüğət Bazasına Yeni DİM Sözü Əlavə Et
            </h2>
          </div>

          {addedBanner && (
            <div className="bg-[#d9e2ff] border border-[#0056bf] text-[#001a43] px-3 py-2 text-[13px] font-semibold">
              {addedBanner}
            </div>
          )}

          <form onSubmit={handleCreateWord} className="flex flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold uppercase text-[#424754]">
                  İngilis Sözü *
                </label>
                <input
                  type="text"
                  required
                  value={newWord}
                  onChange={(e) => setNewWord(e.target.value)}
                  placeholder="məs: Resilient"
                  className="px-3 py-2 bg-[#F9F9FB] border border-[#E2E2E6] text-[14px] focus:border-[#121212] focus:bg-white outline-none"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold uppercase text-[#424754]">
                  IPA Transkripsiya
                </label>
                <input
                  type="text"
                  value={newIpa}
                  onChange={(e) => setNewIpa(e.target.value)}
                  placeholder="/rɪˈzɪl.i.ənt/"
                  className="px-3 py-2 bg-[#F9F9FB] border border-[#E2E2E6] text-[14px] font-mono-code focus:border-[#121212] focus:bg-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold uppercase text-[#424754]">
                  Nitq Hissəsi
                </label>
                <select
                  value={newPos}
                  onChange={(e) => setNewPos(e.target.value as PartOfSpeech)}
                  className="px-3 py-2 bg-[#F9F9FB] border border-[#E2E2E6] text-[14px]"
                >
                  <option value="Noun">İsim (Noun)</option>
                  <option value="Verb">Feil (Verb)</option>
                  <option value="Adjective">Sifət (Adjective)</option>
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold uppercase text-[#424754]">Bölmə</label>
                <select
                  value={newUnitId}
                  onChange={(e) => setNewUnitId(Number(e.target.value))}
                  className="px-3 py-2 bg-[#F9F9FB] border border-[#E2E2E6] text-[14px]"
                >
                  <option value={1}>Unit 1: Cultural Identity</option>
                  <option value={2}>Unit 2: Ecology</option>
                  <option value={3}>Unit 3: Media Ethics</option>
                  <option value={4}>Unit 4: Science &amp; AI</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-bold uppercase text-[#424754]">
                Azərbaycan Dili Mənası *
              </label>
              <input
                type="text"
                required
                value={newMeaningAz}
                onChange={(e) => setNewMeaningAz(e.target.value)}
                placeholder="məs: Davamlı, çətinliyə tez uyğunlaşan"
                className="px-3 py-2 bg-[#F9F9FB] border border-[#E2E2E6] text-[14px] focus:border-[#121212] focus:bg-white outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-bold uppercase text-[#424754]">
                Rus Dili Mənası
              </label>
              <input
                type="text"
                value={newMeaningRu}
                onChange={(e) => setNewMeaningRu(e.target.value)}
                placeholder="məs: Устойчивый, жизнестойкий"
                className="px-3 py-2 bg-[#F9F9FB] border border-[#E2E2E6] text-[14px] focus:border-[#121212] focus:bg-white outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-bold uppercase text-[#424754]">
                Nümunə Cümlə (English)
              </label>
              <textarea
                rows={2}
                value={newContextEn}
                onChange={(e) => setNewContextEn(e.target.value)}
                placeholder="Modern infrastructure must be resilient to climate shifts."
                className="px-3 py-2 bg-[#F9F9FB] border border-[#E2E2E6] text-[14px] focus:border-[#121212] focus:bg-white outline-none"
              />
            </div>

            <button
              type="submit"
              className="mt-1 bg-[#121212] hover:bg-[#303030] text-white py-2.5 px-4 text-[13px] font-bold uppercase tracking-wider cursor-pointer"
            >
              Sözü Lüğətə Əlavə Et
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
