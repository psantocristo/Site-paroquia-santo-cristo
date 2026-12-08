import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Folder, Images, Calendar, Play } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { supabase, PhotoAlbum } from '../../lib/supabase';
import { getAlbumPath } from '../../lib/albumLinks';

interface AlbumGalleryProps {
  onBack: () => void;
}

interface AlbumWithCount extends PhotoAlbum {
  photoCount?: number;
}

export const AlbumGallery: React.FC<AlbumGalleryProps> = ({ onBack }) => {
  const [albums, setAlbums] = useState<AlbumWithCount[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchAlbums();
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchAlbums();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const fetchAlbums = async () => {
    setIsLoading(true);
    try {
      const { data: albumsData, error: albumsError } = await supabase
        .from('photo_albums')
        .select(`
          *,
          photos(count)
        `)
        .eq('is_active', true)
        .order('order_index', { ascending: true });

      if (albumsError) throw albumsError;
      
      setAlbums((albumsData || []).map(({ photos, ...album }) => ({
        ...album,
        photoCount: photos?.[0]?.count ?? 0,
      })));
    } catch (error) {
      console.error('Error fetching albums:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-red-700 mx-auto mb-4"></div>
          <p className="text-gray-500">Carregando álbuns...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 overflow-y-auto pt-14 sm:pt-16 pb-20">
      {/* Header Refinado */}
      <div className="bg-white/95 backdrop-blur-md shadow-sm fixed top-14 sm:top-16 left-0 right-0 z-40 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 md:gap-4 flex-1 min-w-0">
              <Button
                variant="outline"
                onClick={onBack}
                className="flex items-center gap-2 flex-shrink-0 hover:bg-gray-100"
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline">
                  Voltar
                </span>
              </Button>
              <div className="min-w-0 flex-1">
                <h1 className="text-xl md:text-2xl font-bold text-gray-900 truncate">
                  Galeria de Fotos
                </h1>
                <p className="text-sm text-gray-500 truncate">
                  {albums.length} {albums.length === 1 ? 'álbum' : 'álbuns'}
                </p>
              </div>
            </div>
            
            {/* Contador visual */}
            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full">
              <Images className="h-4 w-4 text-gray-600" />
              <span className="text-sm font-medium text-gray-700">
                {albums.length}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24 sm:pt-28">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">Explore Nossos Álbuns</h2>
          <p className="text-gray-500 max-w-xl mx-auto">Clique em um álbum para ver todas as fotos</p>
        </motion.div>

        {albums.length === 0 ? (
          <Card className="p-12 text-center">
            <Folder className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">
              Nenhum álbum encontrado
            </h3>
            <p className="text-gray-500">
              Use o painel administrativo para criar álbuns
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {albums.map((album, index) => (
              <motion.div
                key={album.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
              >
                <a
                  href={getAlbumPath(album)}
                  className="block w-full h-full text-left focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 rounded-2xl group"
                >
                  <Card className="relative overflow-hidden rounded-2xl border-0 shadow-lg hover:shadow-2xl transition-all duration-500 h-full">
                    {/* Imagem */}
                    <div className="aspect-[4/3] overflow-hidden">
                      {album.cover_image_url ? (
                        <img
                          src={album.cover_image_url}
                          alt={album.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gray-100">
                          <Folder className="h-16 w-16 text-gray-400" />
                        </div>
                      )}
                    </div>

                    {/* Overlay gradiente */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                    {/* Conteúdo sobreposto */}
                    <div className="absolute bottom-0 left-0 right-0 p-4 md:p-5">
                      {/* Badge de quantidade */}
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/20 backdrop-blur-sm text-white text-xs font-medium rounded-full mb-2">
                        <Images className="h-3.5 w-3.5" />
                        {album.photoCount || 0} fotos
                      </span>

                      <h3 className="text-lg font-bold text-white mb-1 group-hover:text-red-200 transition-colors line-clamp-1">
                        {album.name}
                      </h3>

                      <p className="text-white/70 text-sm line-clamp-1">
                        {album.description}
                      </p>

                      {album.created_at && (
                        <div className="flex items-center gap-1.5 mt-2 text-white/50 text-xs">
                          <Calendar className="h-3 w-3" />
                          {formatDate(album.created_at)}
                        </div>
                      )}
                    </div>

                    {/* Ícone central no hover */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                      <div className="w-14 h-14 bg-white/95 rounded-full flex items-center justify-center shadow-xl transform scale-90 group-hover:scale-100 transition-transform">
                        <Play className="h-6 w-6 text-red-700 ml-1" />
                      </div>
                    </div>
                  </Card>
                </a>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
