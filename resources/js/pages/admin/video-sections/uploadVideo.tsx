import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import axios from 'axios';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Sections Vidéo',
        href: '/admin/video-upload',
    },
];

export default function UploadVideo() {
    const [video, setVideo] = useState<File | null>(null);
    const [videoUrl, setVideoUrl] = useState<string>('');
    const [uploadProgress, setUploadProgress] = useState<number>(0);
    const [isUploading, setIsUploading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');

    const handleUploadVideo = async () => {
        try {
            if (!video) {
                setError('Veuillez sélectionner une vidéo');
                return;
            }

            // Validation du type de fichier
            const allowedTypes = ['video/mp4', 'video/mov', 'video/avi', 'video/wmv', 'video/flv', 'video/webm'];
            if (!allowedTypes.includes(video.type)) {
                setError('Type de fichier non supporté. Utilisez MP4, MOV, AVI, WMV, FLV ou WebM.');
                return;
            }

            // Validation de la taille (max 100MB)
            const maxSize = 100 * 1024 * 1024; // 100MB en bytes
            if (video.size > maxSize) {
                setError('La vidéo est trop volumineuse. Taille maximale: 100MB');
                return;
            }

            setError('');
            setIsUploading(true);
            setUploadProgress(0);

            const videoData = new FormData();
            videoData.append('file', video);
            videoData.append('upload_preset', 'BMSVideo');
            videoData.append('cloud_name', 'dzwqvgnzp');
            videoData.append('resource_type', 'video'); // Important pour les vidéos

            const { data } = await axios.post(
                'https://api.cloudinary.com/v1_1/dzwqvgnzp/video/upload',
                videoData,
                {
                    onUploadProgress: (progressEvent) => {
                        if (progressEvent.total) {
                            const progress = Math.round(
                                (progressEvent.loaded * 100) / progressEvent.total
                            );
                            setUploadProgress(progress);
                        }
                    },
                }
            );

            console.log('Video upload successful:', data);
            setVideoUrl(data.secure_url);

            // Optionnel: Réinitialiser après succès
            setTimeout(() => {
                setUploadProgress(0);
                setIsUploading(false);
            }, 2000);

        } catch (error) {
            console.error('Upload error:', error);
            setError('Erreur lors du téléchargement de la vidéo');
            setIsUploading(false);
            setUploadProgress(0);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setVideo(file);
            setError('');
            // Prévisualisation temporaire
            const objectUrl = URL.createObjectURL(file);
            setVideoUrl(objectUrl);
        }
    };

    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gestion des Sections Vidéo" />

            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* En-tête */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Gestion des Sections Vidéo
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Gérez la section vidéo de votre page d'accueil
                        </p>
                    </div>
                </div>

                <div className="p-6">
                    <h2 className="text-center text-3xl font-bold mb-6">
                        Upload Vidéo vers Cloudinary
                    </h2>

                    {/* Zone d'upload */}
                    <div className="max-w-md mx-auto rounded-lg overflow-hidden md:max-w-xl">
                        <div className="md:flex">
                            <div className="w-full p-3">
                                <div className="relative h-48 rounded-lg border-2 border-blue-500 bg-gray-50 flex justify-center items-center shadow-lg hover:shadow-xl transition-shadow duration-300 ease-in-out">
                                    <div className="absolute flex flex-col items-center">
                                        <img
                                            alt="Video Icon"
                                            className="mb-3"
                                            src="https://img.icons8.com/dusk/64/000000/video.png"
                                        />
                                        <span className="block text-gray-500 font-semibold text-center">
                                            Glissez-déposez vos vidéos ici
                                        </span>
                                        <span className="block text-gray-400 font-normal mt-1 text-center">
                                            ou cliquez pour uploader
                                        </span>
                                        <span className="block text-gray-400 text-xs mt-2 text-center">
                                            MP4, MOV, AVI, WMV, FLV, WebM (max 100MB)
                                        </span>
                                    </div>
                                    <input
                                        type="file"
                                        accept="video/*"
                                        onChange={handleFileChange}
                                        className="h-full w-full opacity-0 cursor-pointer"
                                        disabled={isUploading}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Informations sur le fichier sélectionné */}
                    {video && (
                        <div className="max-w-md mx-auto mt-4 p-4 bg-blue-50 rounded-lg">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="font-semibold text-gray-800">{video.name}</p>
                                    <p className="text-sm text-gray-600">
                                        {formatFileSize(video.size)} • {video.type}
                                    </p>
                                </div>
                                <button
                                    onClick={() => {
                                        setVideo(null);
                                        setVideoUrl('');
                                    }}
                                    className="text-red-500 hover:text-red-700"
                                >
                                    ×
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Barre de progression */}
                    {isUploading && (
                        <div className="max-w-md mx-auto mt-4">
                            <div className="bg-gray-200 rounded-full h-2.5">
                                <div
                                    className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                                    style={{ width: `${uploadProgress}%` }}
                                ></div>
                            </div>
                            <p className="text-center text-sm text-gray-600 mt-2">
                                Téléchargement... {uploadProgress}%
                            </p>
                        </div>
                    )}

                    {/* Message d'erreur */}
                    {error && (
                        <div className="max-w-md mx-auto mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
                            {error}
                        </div>
                    )}

                    {/* Bouton d'upload */}
                    <div className="flex justify-center mt-6">
                        <button
                            onClick={handleUploadVideo}
                            disabled={!video || isUploading}
                            className={`border-2 rounded-sm py-2 px-6 font-bold transition-colors duration-200 ${
                                !video || isUploading
                                    ? 'border-gray-400 text-gray-400 cursor-not-allowed'
                                    : 'border-blue-500 hover:bg-blue-500 hover:text-white cursor-pointer'
                            }`}
                        >
                            {isUploading ? 'Upload en cours...' : 'Upload Vidéo'}
                        </button>
                    </div>

                    {/* Aperçu de la vidéo */}
                    {videoUrl && (
                        <div className="flex justify-center mt-8">
                            <div className="text-center">
                                <h3 className="text-xl font-semibold mb-4">Vidéo Uploadée:</h3>
                                <div className="bg-gray-100 p-4 rounded-lg shadow-md">
                                    <video
                                        controls
                                        className="max-w-full max-h-64 rounded"
                                        src={videoUrl}
                                    >
                                        Votre navigateur ne supporte pas la lecture de vidéos.
                                    </video>
                                    <div className="mt-3">
                                        <p className="text-sm text-gray-600 break-all">
                                            URL: {videoUrl}
                                        </p>
                                        <button
                                            onClick={() => navigator.clipboard.writeText(videoUrl)}
                                            className="mt-2 text-blue-500 hover:text-blue-700 text-sm"
                                        >
                                            Copier l'URL
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
