import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit, Save, X, Video, Image as ImageIcon, Upload, Copy } from 'lucide-react';
import Swal from 'sweetalert2';
import axios from 'axios';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Sections Vidéo',
        href: '/admin/video-sections',
    },
];

interface VideoSection {
    id: number;
    titre_principal: string;
    sous_titre: string;
    description: string;
    video_url: string | null;
    video_public_id: string | null;
    poster_url: string | null;
    poster_public_id: string | null;
    statistique_entreprises: string;
    lecture_automatique: boolean;
    son_par_defaut: boolean;
    created_at: string;
    updated_at: string;
}

interface PageProps {
    videoSections: VideoSection[];
    flash?: {
        success?: string;
        error?: string;
    };
    errors?: {
        video?: string;
        video_poster?: string;
        titre_principal?: string;
        sous_titre?: string;
        description?: string;
        statistique_entreprises?: string;
        lecture_automatique?: string;
        son_par_defaut?: string;
    };
    [key: string]: unknown;
}

export default function VideoSections() {
    const { props } = usePage<PageProps>();
    const { videoSections: initialSections, flash, errors } = props;

    const [videoSections, setVideoSections] = useState<VideoSection[]>(initialSections);
    const [editingSection, setEditingSection] = useState<VideoSection | null>(null);
    const [newSection, setNewSection] = useState({
        video: null as File | null,
        video_poster: null as File | null,
        titre_principal: "",
        sous_titre: "",
        description: "",
        statistique_entreprises: "500+",
        lecture_automatique: true,
        son_par_defaut: false
    });
    const [isAdding, setIsAdding] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [videoPreview, setVideoPreview] = useState<string | null>(null);
    const [posterPreview, setPosterPreview] = useState<string | null>(null);
    const [uploadProgress, setUploadProgress] = useState<number>(0);
    const [isUploading, setIsUploading] = useState<boolean>(false);

    useEffect(() => {
        setVideoSections(initialSections);
    }, [initialSections]);

    useEffect(() => {
        if (flash?.success) {
            Swal.fire({
                title: 'Succès!',
                text: flash.success,
                icon: 'success',
                timer: 3000,
                showConfirmButton: false,
            });
        }

        if (flash?.error) {
            Swal.fire({
                title: 'Erreur!',
                text: flash.error,
                icon: 'error',
                timer: 5000,
            });
        }
    }, [flash]);

    const uploadToCloudinary = async (file: File, type: 'video' | 'image'): Promise<{ secure_url: string; public_id: string }> => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', 'BMSVideo');
        formData.append('cloud_name', 'dzwqvgnzp');
        formData.append('resource_type', type);

        const endpoint = type === 'video'
            ? 'https://api.cloudinary.com/v1_1/dzwqvgnzp/video/upload'
            : 'https://api.cloudinary.com/v1_1/dzwqvgnzp/image/upload';

        const { data } = await axios.post(endpoint, formData, {
            onUploadProgress: (progressEvent) => {
                if (progressEvent.total) {
                    const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setUploadProgress(progress);
                }
            },
        });

        return {
            secure_url: data.secure_url,
            public_id: data.public_id
        };
    };

    const validateFile = (file: File, type: 'video' | 'image'): string | null => {
        if (type === 'video') {
            const allowedTypes = ['video/mp4', 'video/mov', 'video/avi', 'video/wmv', 'video/flv', 'video/webm'];
            if (!allowedTypes.includes(file.type)) {
                return 'Type de fichier non supporté. Utilisez MP4, MOV, AVI, WMV, FLV ou WebM.';
            }
            const maxSize = 100 * 1024 * 1024;
            if (file.size > maxSize) {
                return 'La vidéo est trop volumineuse. Taille maximale: 100MB';
            }
        } else {
            const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp'];
            if (!allowedTypes.includes(file.type)) {
                return 'Type de fichier non supporté. Utilisez JPEG, PNG, JPG, GIF ou WebP.';
            }
            const maxSize = 2 * 1024 * 1024;
            if (file.size > maxSize) {
                return 'L\'image est trop volumineuse. Taille maximale: 2MB';
            }
        }
        return null;
    };

    const handleVideoSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const error = validateFile(file, 'video');
            if (error) {
                Swal.fire('Erreur', error, 'error');
                return;
            }
            setNewSection(prev => ({ ...prev, video: file }));
            const reader = new FileReader();
            reader.onload = (e) => {
                setVideoPreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handlePosterSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const error = validateFile(file, 'image');
            if (error) {
                Swal.fire('Erreur', error, 'error');
                return;
            }
            setNewSection(prev => ({ ...prev, video_poster: file }));
            const reader = new FileReader();
            reader.onload = (e) => {
                setPosterPreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleAddSection = async () => {
        if (!newSection.video) {
            Swal.fire({
                title: 'Erreur!',
                text: 'Veuillez sélectionner une vidéo',
                icon: 'error',
                timer: 3000,
            });
            return;
        }

        setIsSubmitting(true);
        setIsUploading(true);
        setUploadProgress(0);

        try {
            // Upload de la vidéo vers Cloudinary
            const videoUpload = await uploadToCloudinary(newSection.video, 'video');

            // Upload du poster vers Cloudinary si fourni
            let posterUpload = null;
            if (newSection.video_poster) {
                posterUpload = await uploadToCloudinary(newSection.video_poster, 'image');
            }

            // Préparer les données pour l'API Laravel
            const formData = new FormData();
            formData.append('video_url', videoUpload.secure_url);
            formData.append('video_public_id', videoUpload.public_id);
            if (posterUpload) {
                formData.append('poster_url', posterUpload.secure_url);
                formData.append('poster_public_id', posterUpload.public_id);
            }
            formData.append('titre_principal', newSection.titre_principal);
            formData.append('sous_titre', newSection.sous_titre);
            formData.append('description', newSection.description);
            formData.append('statistique_entreprises', newSection.statistique_entreprises);
            formData.append('lecture_automatique', newSection.lecture_automatique ? '1' : '0');
            formData.append('son_par_defaut', newSection.son_par_defaut ? '1' : '0');

            await router.post('/admin/video-sections', formData, {
                onSuccess: () => {
                    setIsAdding(false);
                    setNewSection({
                        video: null,
                        video_poster: null,
                        titre_principal: "",
                        sous_titre: "",
                        description: "",
                        statistique_entreprises: "500+",
                        lecture_automatique: true,
                        son_par_defaut: false
                    });
                    setVideoPreview(null);
                    setPosterPreview(null);
                },
                preserveScroll: true
            });

        } catch (error) {
            console.error('Upload error:', error);
            Swal.fire('Erreur', 'Erreur lors du téléchargement de la vidéo', 'error');
        } finally {
            setIsSubmitting(false);
            setIsUploading(false);
            setUploadProgress(0);
        }
    };

    const handleEditSection = (section: VideoSection) => {
        setEditingSection({ ...section });
        setVideoPreview(null);
        setPosterPreview(null);
        setNewSection(prev => ({ ...prev, video: null, video_poster: null }));
    };

    const handleSaveEdit = async () => {
        if (!editingSection) return;

        setIsSubmitting(true);
        setIsUploading(true);
        setUploadProgress(0);

        try {
            const formData = new FormData();

            // Upload de la nouvelle vidéo si fournie
            if (newSection.video) {
                const videoUpload = await uploadToCloudinary(newSection.video, 'video');
                formData.append('video_url', videoUpload.secure_url);
                formData.append('video_public_id', videoUpload.public_id);
            }

            // Upload du nouveau poster si fourni
            if (newSection.video_poster) {
                const posterUpload = await uploadToCloudinary(newSection.video_poster, 'image');
                formData.append('poster_url', posterUpload.secure_url);
                formData.append('poster_public_id', posterUpload.public_id);
            }

            formData.append('titre_principal', editingSection.titre_principal);
            formData.append('sous_titre', editingSection.sous_titre);
            formData.append('description', editingSection.description);
            formData.append('statistique_entreprises', editingSection.statistique_entreprises);
            formData.append('lecture_automatique', editingSection.lecture_automatique ? '1' : '0');
            formData.append('son_par_defaut', editingSection.son_par_defaut ? '1' : '0');
            formData.append('_method', 'POST');

            await router.post(`/admin/video-sections/${editingSection.id}`, formData, {
                onSuccess: () => {
                    setEditingSection(null);
                    setNewSection(prev => ({ ...prev, video: null, video_poster: null }));
                    setVideoPreview(null);
                    setPosterPreview(null);
                },
                preserveScroll: true
            });

        } catch (error) {
            console.error('Update error:', error);
            Swal.fire('Erreur', 'Erreur lors de la modification', 'error');
        } finally {
            setIsSubmitting(false);
            setIsUploading(false);
            setUploadProgress(0);
        }
    };

    const handleDeleteSection = (id: number) => {
        Swal.fire({
            title: 'Êtes-vous sûr?',
            text: "Vous ne pourrez pas annuler cette action!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Oui, supprimer!',
            cancelButtonText: 'Annuler',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(`/admin/video-sections/${id}`, {
                    preserveScroll: true,
                });
            }
        });
    };

    const handleCancelAdd = () => {
        setIsAdding(false);
        setNewSection({
            video: null,
            video_poster: null,
            titre_principal: "",
            sous_titre: "",
            description: "",
            statistique_entreprises: "500+",
            lecture_automatique: true,
            son_par_defaut: false
        });
        setVideoPreview(null);
        setPosterPreview(null);
    };

    const handleCancelEdit = () => {
        setEditingSection(null);
        setNewSection(prev => ({ ...prev, video: null, video_poster: null }));
        setVideoPreview(null);
        setPosterPreview(null);
    };

    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text).then(() => {
            Swal.fire({
                title: 'Copié!',
                text: 'URL copiée dans le presse-papier',
                icon: 'success',
                timer: 2000,
                showConfirmButton: false,
            });
        });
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
                            Gérez la section vidéo de votre page d'accueil avec Cloudinary
                        </p>
                    </div>
                    <button
                        onClick={() => setIsAdding(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                    >
                        <Plus size={20} />
                        Nouvelle Section
                    </button>
                </div>

                {/* Barre de progression globale */}
                {isUploading && (
                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                                Upload en cours...
                            </span>
                            <span className="text-sm text-blue-600 dark:text-blue-400">
                                {uploadProgress}%
                            </span>
                        </div>
                        <div className="w-full bg-blue-200 dark:bg-blue-700 rounded-full h-2">
                            <div
                                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${uploadProgress}%` }}
                            ></div>
                        </div>
                    </div>
                )}

                {/* Formulaire d'ajout */}
                {isAdding && (
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm transition-colors duration-300">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Ajouter une nouvelle section vidéo
                            </h3>
                            <button
                                onClick={handleCancelAdd}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                                disabled={isSubmitting}
                            >
                                <X size={24} />
                            </button>
                        </div>

                        <div className="space-y-6">
                            {/* Upload de vidéo */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                    Vidéo * (MP4, WebM, MOV, AVI - Max 100MB)
                                </label>
                                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-gray-400 dark:hover:border-gray-500 transition-colors duration-300 cursor-pointer bg-gray-50 dark:bg-gray-700">
                                    <input
                                        type="file"
                                        accept="video/*"
                                        onChange={handleVideoSelect}
                                        className="hidden"
                                        id="video-upload"
                                        disabled={isSubmitting}
                                    />
                                    <label htmlFor="video-upload" className="cursor-pointer">
                                        {videoPreview ? (
                                            <div className="relative">
                                                <video
                                                    src={videoPreview}
                                                    className="w-full max-w-md mx-auto h-48 object-cover rounded-lg"
                                                    controls
                                                />
                                                <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                                                    Changer la vidéo
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center py-8">
                                                <Video className="w-12 h-12 text-gray-400 dark:text-gray-500 mb-3" />
                                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                                                    <span className="font-semibold">Cliquez pour uploader une vidéo</span>
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-500">
                                                    MP4, WebM, MOV, AVI (MAX. 100MB)
                                                </p>
                                            </div>
                                        )}
                                    </label>
                                </div>
                                {newSection.video && (
                                    <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="font-medium text-blue-800 dark:text-blue-300">
                                                    {newSection.video.name}
                                                </p>
                                                <p className="text-sm text-blue-600 dark:text-blue-400">
                                                    {formatFileSize(newSection.video.size)} • {newSection.video.type}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    setNewSection(prev => ({ ...prev, video: null }));
                                                    setVideoPreview(null);
                                                }}
                                                className="text-red-500 hover:text-red-700"
                                                disabled={isSubmitting}
                                            >
                                                <X size={20} />
                                            </button>
                                        </div>
                                    </div>
                                )}
                                {errors?.video && (
                                    <p className="mt-1 text-sm text-red-600">{errors.video}</p>
                                )}
                            </div>

                            {/* Upload de poster */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                    Image du poster (optionnel)
                                </label>
                                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-gray-400 dark:hover:border-gray-500 transition-colors duration-300 cursor-pointer bg-gray-50 dark:bg-gray-700">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handlePosterSelect}
                                        className="hidden"
                                        id="poster-upload"
                                        disabled={isSubmitting}
                                    />
                                    <label htmlFor="poster-upload" className="cursor-pointer">
                                        {posterPreview ? (
                                            <div className="relative">
                                                <img
                                                    src={posterPreview}
                                                    alt="Poster Preview"
                                                    className="w-full max-w-md mx-auto h-48 object-cover rounded-lg"
                                                />
                                                <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                                                    Changer le poster
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center py-8">
                                                <ImageIcon className="w-12 h-12 text-gray-400 dark:text-gray-500 mb-3" />
                                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                                                    <span className="font-semibold">Cliquez pour uploader un poster</span>
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-500">
                                                    PNG, JPG, GIF, WEBP (MAX. 2MB)
                                                </p>
                                            </div>
                                        )}
                                    </label>
                                </div>
                                {newSection.video_poster && (
                                    <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="font-medium text-green-800 dark:text-green-300">
                                                    {newSection.video_poster.name}
                                                </p>
                                                <p className="text-sm text-green-600 dark:text-green-400">
                                                    {formatFileSize(newSection.video_poster.size)} • {newSection.video_poster.type}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => {
                                                    setNewSection(prev => ({ ...prev, video_poster: null }));
                                                    setPosterPreview(null);
                                                }}
                                                className="text-red-500 hover:text-red-700"
                                                disabled={isSubmitting}
                                            >
                                                <X size={20} />
                                            </button>
                                        </div>
                                    </div>
                                )}
                                {errors?.video_poster && (
                                    <p className="mt-1 text-sm text-red-600">{errors.video_poster}</p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Titre principal *
                                    </label>
                                    <input
                                        type="text"
                                        value={newSection.titre_principal}
                                        onChange={(e) => setNewSection(prev => ({ ...prev, titre_principal: e.target.value }))}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                        placeholder="Notre Excellence en Action"
                                        disabled={isSubmitting}
                                    />
                                    {errors?.titre_principal && (
                                        <p className="mt-1 text-sm text-red-600">{errors.titre_principal}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Sous-titre *
                                    </label>
                                    <input
                                        type="text"
                                        value={newSection.sous_titre}
                                        onChange={(e) => setNewSection(prev => ({ ...prev, sous_titre: e.target.value }))}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                        placeholder="Expérience Exclusive"
                                        disabled={isSubmitting}
                                    />
                                    {errors?.sous_titre && (
                                        <p className="mt-1 text-sm text-red-600">{errors.sous_titre}</p>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Statistique entreprises *
                                    </label>
                                    <input
                                        type="text"
                                        value={newSection.statistique_entreprises}
                                        onChange={(e) => setNewSection(prev => ({ ...prev, statistique_entreprises: e.target.value }))}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                        placeholder="500+"
                                        disabled={isSubmitting}
                                    />
                                    {errors?.statistique_entreprises && (
                                        <p className="mt-1 text-sm text-red-600">{errors.statistique_entreprises}</p>
                                    )}
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={newSection.lecture_automatique}
                                            onChange={(e) => setNewSection(prev => ({ ...prev, lecture_automatique: e.target.checked }))}
                                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                                            disabled={isSubmitting}
                                        />
                                        <label className="ms-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Lecture auto
                                        </label>
                                    </div>
                                    <div className="flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={newSection.son_par_defaut}
                                            onChange={(e) => setNewSection(prev => ({ ...prev, son_par_defaut: e.target.checked }))}
                                            className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                                            disabled={isSubmitting}
                                        />
                                        <label className="ms-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Son par défaut
                                        </label>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Description *
                                </label>
                                <textarea
                                    value={newSection.description}
                                    onChange={(e) => setNewSection(prev => ({ ...prev, description: e.target.value }))}
                                    rows={4}
                                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                    placeholder="Découvrez pourquoi 500+ entreprises nous font confiance pour leur sécurité absolue"
                                    disabled={isSubmitting}
                                />
                                {errors?.description && (
                                    <p className="mt-1 text-sm text-red-600">{errors.description}</p>
                                )}
                            </div>
                        </div>
                        <div className="flex gap-3 mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                            <button
                                onClick={handleAddSection}
                                disabled={isSubmitting || !newSection.video}
                                className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                            >
                                <Upload size={20} />
                                {isSubmitting ? 'Upload en cours...' : 'Ajouter la section'}
                            </button>
                            <button
                                onClick={handleCancelAdd}
                                disabled={isSubmitting}
                                className="bg-gray-500 hover:bg-gray-600 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors"
                            >
                                <X size={20} />
                                Annuler
                            </button>
                        </div>
                    </div>
                )}

                {/* Liste des sections vidéo */}
                <div className="grid gap-6">
                    {videoSections.map((section) => (
                        <div
                            key={section.id}
                            className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm transition-all duration-300 hover:shadow-md"
                        >
                            {editingSection?.id === section.id ? (
                                // Mode édition
                                <div className="space-y-6">
                                    <div className="flex justify-between items-center">
                                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                                            Modifier la section vidéo
                                        </h4>
                                        <button
                                            onClick={handleCancelEdit}
                                            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                                            disabled={isSubmitting}
                                        >
                                            <X size={24} />
                                        </button>
                                    </div>

                                    {/* Upload de nouvelle vidéo */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                            Nouvelle vidéo (optionnel)
                                        </label>
                                        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center hover:border-gray-400 dark:hover:border-gray-500 transition-colors duration-300 cursor-pointer bg-gray-50 dark:bg-gray-700">
                                            <input
                                                type="file"
                                                accept="video/*"
                                                onChange={handleVideoSelect}
                                                className="hidden"
                                                id={`edit-video-${section.id}`}
                                                disabled={isSubmitting}
                                            />
                                            <label htmlFor={`edit-video-${section.id}`} className="cursor-pointer">
                                                {videoPreview ? (
                                                    <div className="relative">
                                                        <video
                                                            src={videoPreview}
                                                            className="w-full max-w-md mx-auto h-48 object-cover rounded-lg"
                                                            controls
                                                        />
                                                        <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                                                            Changer la vidéo
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col items-center justify-center py-4">
                                                        <Video className="w-8 h-8 text-gray-400 dark:text-gray-500 mb-2" />
                                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                                            Cliquer pour changer la vidéo
                                                        </p>
                                                    </div>
                                                )}
                                            </label>
                                        </div>
                                        {newSection.video && (
                                            <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="font-medium text-blue-800 dark:text-blue-300">
                                                            {newSection.video.name}
                                                        </p>
                                                        <p className="text-sm text-blue-600 dark:text-blue-400">
                                                            {formatFileSize(newSection.video.size)}
                                                        </p>
                                                    </div>
                                                    <button
                                                        onClick={() => {
                                                            setNewSection(prev => ({ ...prev, video: null }));
                                                            setVideoPreview(null);
                                                        }}
                                                        className="text-red-500 hover:text-red-700"
                                                        disabled={isSubmitting}
                                                    >
                                                        <X size={20} />
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                        {section.video_url && !videoPreview && (
                                            <div className="mt-3">
                                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Vidéo actuelle :</p>
                                                <video
                                                    src={section.video_url}
                                                    className="w-full max-w-md h-48 object-cover rounded-lg shadow-sm"
                                                    controls
                                                />
                                                <button
                                                    onClick={() => copyToClipboard(section.video_url!)}
                                                    className="mt-2 text-blue-500 hover:text-blue-700 text-sm flex items-center gap-1"
                                                >
                                                    <Copy size={14} />
                                                    Copier l'URL
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    {/* Upload de nouveau poster */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                            Nouveau poster (optionnel)
                                        </label>
                                        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center hover:border-gray-400 dark:hover:border-gray-500 transition-colors duration-300 cursor-pointer bg-gray-50 dark:bg-gray-700">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handlePosterSelect}
                                                className="hidden"
                                                id={`edit-poster-${section.id}`}
                                                disabled={isSubmitting}
                                            />
                                            <label htmlFor={`edit-poster-${section.id}`} className="cursor-pointer">
                                                {posterPreview ? (
                                                    <div className="relative">
                                                        <img
                                                            src={posterPreview}
                                                            alt="Poster Preview"
                                                            className="w-full max-w-md mx-auto h-48 object-cover rounded-lg"
                                                        />
                                                        <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                                                            Changer le poster
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col items-center justify-center py-4">
                                                        <ImageIcon className="w-8 h-8 text-gray-400 dark:text-gray-500 mb-2" />
                                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                                            Cliquer pour changer le poster
                                                        </p>
                                                    </div>
                                                )}
                                            </label>
                                        </div>
                                        {newSection.video_poster && (
                                            <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                                                <div className="flex items-center justify-between">
                                                    <div>
                                                        <p className="font-medium text-green-800 dark:text-green-300">
                                                            {newSection.video_poster.name}
                                                        </p>
                                                        <p className="text-sm text-green-600 dark:text-green-400">
                                                            {formatFileSize(newSection.video_poster.size)}
                                                        </p>
                                                    </div>
                                                    <button
                                                        onClick={() => {
                                                            setNewSection(prev => ({ ...prev, video_poster: null }));
                                                            setPosterPreview(null);
                                                        }}
                                                        className="text-red-500 hover:text-red-700"
                                                        disabled={isSubmitting}
                                                    >
                                                        <X size={20} />
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                        {section.poster_url && !posterPreview && (
                                            <div className="mt-3">
                                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Poster actuel :</p>
                                                <img
                                                    src={section.poster_url}
                                                    alt="Current Poster"
                                                    className="w-32 h-32 object-cover rounded-lg border border-gray-200 dark:border-gray-600"
                                                />
                                                <button
                                                    onClick={() => copyToClipboard(section.poster_url!)}
                                                    className="mt-2 text-blue-500 hover:text-blue-700 text-sm flex items-center gap-1"
                                                >
                                                    <Copy size={14} />
                                                    Copier l'URL
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Titre principal *
                                            </label>
                                            <input
                                                type="text"
                                                value={editingSection.titre_principal}
                                                onChange={(e) => setEditingSection(prev => prev ? { ...prev, titre_principal: e.target.value } : null)}
                                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                                disabled={isSubmitting}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Sous-titre *
                                            </label>
                                            <input
                                                type="text"
                                                value={editingSection.sous_titre}
                                                onChange={(e) => setEditingSection(prev => prev ? { ...prev, sous_titre: e.target.value } : null)}
                                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                                disabled={isSubmitting}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Statistique entreprises *
                                            </label>
                                            <input
                                                type="text"
                                                value={editingSection.statistique_entreprises}
                                                onChange={(e) => setEditingSection(prev => prev ? { ...prev, statistique_entreprises: e.target.value } : null)}
                                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                                disabled={isSubmitting}
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="flex items-center">
                                                <input
                                                    type="checkbox"
                                                    checked={editingSection.lecture_automatique}
                                                    onChange={(e) => setEditingSection(prev => prev ? { ...prev, lecture_automatique: e.target.checked } : null)}
                                                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                                                    disabled={isSubmitting}
                                                />
                                                <label className="ms-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Lecture auto
                                                </label>
                                            </div>
                                            <div className="flex items-center">
                                                <input
                                                    type="checkbox"
                                                    checked={editingSection.son_par_defaut}
                                                    onChange={(e) => setEditingSection(prev => prev ? { ...prev, son_par_defaut: e.target.checked } : null)}
                                                    className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
                                                    disabled={isSubmitting}
                                                />
                                                <label className="ms-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Son par défaut
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                            Description *
                                        </label>
                                        <textarea
                                            value={editingSection.description}
                                            onChange={(e) => setEditingSection(prev => prev ? { ...prev, description: e.target.value } : null)}
                                            rows={3}
                                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                            disabled={isSubmitting}
                                        />
                                    </div>
                                    <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                                        <button
                                            onClick={handleSaveEdit}
                                            disabled={isSubmitting}
                                            className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                                        >
                                            <Upload size={20} />
                                            {isSubmitting ? 'Sauvegarde...' : 'Sauvegarder les modifications'}
                                        </button>
                                        <button
                                            onClick={handleCancelEdit}
                                            disabled={isSubmitting}
                                            className="bg-gray-500 hover:bg-gray-600 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors"
                                        >
                                            <X size={20} />
                                            Annuler
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                // Mode affichage
                                <div className="flex flex-col lg:flex-row gap-6">
                                    {/* Vidéo et Poster */}
                                    <div className="flex-shrink-0 w-full lg:w-96">
                                        <div className="space-y-4">
                                            {section.video_url && (
                                                <div>
                                                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Vidéo :</p>
                                                    <video
                                                        src={section.video_url}
                                                        className="w-full h-48 lg:h-64 object-cover rounded-lg shadow-sm"
                                                        controls
                                                        poster={section.poster_url || undefined}
                                                    />
                                                    <button
                                                        onClick={() => copyToClipboard(section.video_url!)}
                                                        className="mt-2 text-blue-500 hover:text-blue-700 text-sm flex items-center gap-1"
                                                    >
                                                        <Copy size={14} />
                                                        Copier l'URL Cloudinary
                                                    </button>
                                                </div>
                                            )}
                                            {section.poster_url && !section.video_url && (
                                                <div>
                                                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Poster :</p>
                                                    <img
                                                        src={section.poster_url}
                                                        alt="Poster"
                                                        className="w-full h-32 object-cover rounded-lg shadow-sm"
                                                    />
                                                    <button
                                                        onClick={() => copyToClipboard(section.poster_url!)}
                                                        className="mt-2 text-blue-500 hover:text-blue-700 text-sm flex items-center gap-1"
                                                    >
                                                        <Copy size={14} />
                                                        Copier l'URL Cloudinary
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Contenu */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                                                    {section.titre_principal}
                                                </h3>
                                                <p className="text-blue-600 font-medium text-lg mt-1">
                                                    {section.sous_titre}
                                                </p>
                                                <p className="text-gray-600 dark:text-gray-400 mt-2">
                                                    {section.description}
                                                </p>
                                            </div>
                                            <div className="flex flex-col items-end gap-2 ml-4">
                                                <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                                    ID: {section.id}
                                                </span>
                                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                                    {new Date(section.created_at).toLocaleDateString('fr-FR')}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-3 mb-6">
                                            <span className="bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-400 px-3 py-2 rounded-lg text-sm font-medium border border-green-200 dark:border-green-800">
                                                {section.statistique_entreprises} entreprises
                                            </span>
                                            <span className={`px-3 py-2 rounded-lg text-sm font-medium border ${
                                                section.lecture_automatique
                                                    ? 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-400 border-blue-200 dark:border-blue-800'
                                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-600'
                                            }`}>
                                                {section.lecture_automatique ? '▶️ Lecture auto' : '⏸️ Lecture manuelle'}
                                            </span>
                                            <span className={`px-3 py-2 rounded-lg text-sm font-medium border ${
                                                section.son_par_defaut
                                                    ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-400 border-green-200 dark:border-green-800'
                                                    : 'bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-400 border-orange-200 dark:border-orange-800'
                                            }`}>
                                                {section.son_par_defaut ? '🔊 Son activé' : '🔇 Son désactivé'}
                                            </span>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => handleEditSection(section)}
                                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors shadow-sm"
                                            >
                                                <Edit size={16} />
                                                Modifier
                                            </button>
                                            <button
                                                onClick={() => handleDeleteSection(section.id)}
                                                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors shadow-sm"
                                            >
                                                <Trash2 size={16} />
                                                Supprimer
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                {videoSections.length === 0 && !isAdding && (
                    <div className="text-center py-16 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
                        <Video className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            Aucune section vidéo configurée
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                            Commencez par créer votre première section vidéo pour l'afficher sur la page d'accueil.
                        </p>
                        <button
                            onClick={() => setIsAdding(true)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors shadow-sm mx-auto"
                        >
                            <Plus size={20} />
                            Créer la première section
                        </button>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
