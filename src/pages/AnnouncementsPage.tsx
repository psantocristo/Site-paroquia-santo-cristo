import React, { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, ChevronRight, Megaphone } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { SEO } from '../components/ui/SEO';
import { supabase, ParishAnnouncement } from '../lib/supabase';
import { formatAnnouncementDate, getAnnouncementPath, getPublicationDate, normalizeAnnouncement, orderAnnouncements } from '../lib/announcements';

interface AnnouncementsPageProps {
  onBack: () => void;
}

const AnnouncementDates = ({ announcement }: { announcement: ParishAnnouncement }) => {
  const published = getPublicationDate(announcement);
  const eventDate = formatAnnouncementDate(announcement.event_date);
  return (
    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-600">
      {published && <time dateTime={published}>Publicado em {formatAnnouncementDate(published)}</time>}
      {eventDate && (
        <span className="inline-flex items-center gap-1">
          <Calendar className="h-3 w-3" aria-hidden="true" />
          Data do evento: {eventDate}
        </span>
      )}
    </div>
  );
};

export const AnnouncementsPage: React.FC<AnnouncementsPageProps> = ({ onBack }) => {
  const [announcements, setAnnouncements] = useState<ParishAnnouncement[]>([]);
  const [filter, setFilter] = useState<'all' | 'event' | 'announcement'>('all');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      setLoadError(false);
      const { data, error } = await orderAnnouncements(supabase
        .from('parish_announcements')
        .select('*')
        .eq('is_published', true));
      if (error) throw error;
      setAnnouncements((data || []).map(normalizeAnnouncement));
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  };


  // ======== LISTA DE AVISOS ========
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-red-800"></div>
      </div>
    );
  }

  const filtered = announcements.filter(a => filter === 'all' || a.type === filter);

  return (
    <>
    <SEO
      title="Avisos e Eventos - Paróquia Senhor Santo Cristo dos Milagres"
      description="Fique por dentro dos avisos, eventos e novidades da Paróquia Senhor Santo Cristo dos Milagres."
      url="https://paroquiasantocristo.com.br/avisos"
      keywords="avisos, eventos, paróquia, santo cristo, tiradentes"
    />
    <div className="min-h-screen bg-gray-50 pt-16 sm:pt-18 pb-12 px-3 sm:px-4">
      <div className="max-w-7xl mx-auto pt-4 sm:pt-6">
        <Button variant="outline" onClick={onBack} className="mb-4 text-sm">
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Button>

        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-1.5">Avisos e Eventos</h1>
        <p className="text-sm sm:text-base text-gray-600 mb-5">Comunicados da paróquia, dos mais recentes aos mais antigos.</p>

        <div className="flex gap-2 mb-6 flex-wrap">
          {(['all', 'event', 'announcement'] as const).map(f => (
            <Button key={f} variant={filter === f ? 'primary' : 'outline'} aria-pressed={filter === f} onClick={() => setFilter(f)} className="text-xs sm:text-sm px-3 py-1.5">
              {f === 'all' ? 'Todos' : f === 'event' ? 'Eventos' : 'Avisos'}
            </Button>
          ))}
        </div>

        {loadError ? (
          <div className="space-y-4 py-12 text-center" role="status">
            <p>Não foi possível carregar os avisos.</p>
            <Button variant="outline" onClick={fetchAnnouncements}>Tentar novamente</Button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Megaphone className="h-12 w-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-base text-gray-600">Nenhum aviso encontrado</h3>
          </div>
        ) : (
          <>
            {/* MOBILE: Lista compacta */}
            <div className="flex flex-col gap-2.5 sm:hidden">
              {filtered.map(a => (
                <a
                  key={a.id}
                  href={getAnnouncementPath(a)}
                  className="w-full text-left"
                >
                  <div className="flex gap-3 bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                    {a.flyer_url ? (
                      <div className="w-24 h-24 flex-shrink-0 overflow-hidden bg-gray-100">
                        <img src={a.flyer_url} alt={a.title} className="w-full h-full object-cover" loading="lazy" />
                      </div>
                    ) : (
                      <div className={`w-24 h-24 flex-shrink-0 flex items-center justify-center ${
                        a.type === 'event' ? 'bg-blue-50' : 'bg-amber-50'
                      }`}>
                        {a.type === 'event' ? <Calendar className="h-8 w-8 text-blue-400" /> : <Megaphone className="h-8 w-8 text-amber-400" />}
                      </div>
                    )}
                    <div className="flex-1 py-2.5 pr-2 flex flex-col justify-center min-w-0">
                      <span className={`self-start px-2 py-0.5 text-[10px] font-semibold rounded-full mb-1 ${
                        a.type === 'event' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {a.type === 'event' ? 'Evento' : 'Aviso'}
                      </span>
                      <h3 className="text-sm font-bold text-gray-900 line-clamp-1">{a.title}</h3>
                      <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">{a.content}</p>
                      <AnnouncementDates announcement={a} />
                    </div>
                    <div className="flex items-center pr-2">
                      <ChevronRight className="h-4 w-4 text-gray-300" />
                    </div>
                  </div>
                </a>
              ))}
            </div>

            {/* TABLET/DESKTOP: Grid */}
            <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filtered.map(a => (
                <a
                  key={a.id}
                  href={getAnnouncementPath(a)}
                  className="cursor-pointer group"
                >
                  <div className="overflow-hidden h-full flex flex-col bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300">
                    {a.flyer_url && (
                      <div className="aspect-[3/2] overflow-hidden bg-gray-100">
                        <img
                          src={a.flyer_url}
                          alt={a.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      </div>
                    )}
                    <div className="p-4 flex-1 flex flex-col">
                      <span className={`self-start px-2.5 py-0.5 text-[10px] font-semibold rounded-full mb-2 ${
                        a.type === 'event' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'
                      }`}>
                        {a.type === 'event' ? 'Evento' : 'Aviso'}
                      </span>
                      <h3 className="text-sm font-bold text-gray-800 mb-1.5 group-hover:text-red-800 transition line-clamp-2">
                        {a.title}
                      </h3>
                      <p className="text-xs text-gray-600 line-clamp-2 flex-1">{a.content}</p>
                      <AnnouncementDates announcement={a} />
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
    </>
  );
};

export default AnnouncementsPage;
