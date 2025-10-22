import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, usePage, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit, Save, X, Image as ImageIcon } from 'lucide-react';
import Swal from 'sweetalert2';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Équipements',
        href: '/admin/equipements',
    },
];

interface Equipement {
    id: number;
    image: string;
    nom: string;
    description: string;
    caracteristiques: string[];
    avantages: string[];
    created_at: string;
    updated_at: string;
}

interface PageProps {
    equipements: Equipement[];
    flash?: {
        success?: string;
        error?: string;
    };
    [key: string]: unknown;
}

export default function EquipementsAdmin() {
    const { props } = usePage<PageProps>();
    const { equipements: initialEquipements, flash } = props;
    
    const [equipements, setEquipements] = useState<Equipement[]>(initialEquipements);
    const [editingEquipement, setEditingEquipement] = useState<Equipement | null>(null);
    const [newEquipement, setNewEquipement] = useState({
        image: null as File | null,
        nom: "",
        description: "",
        caracteristiques: [""],
        avantages: [""]
    });
    const [isAdding, setIsAdding] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    // Mettre à jour les équipements quand les props changent
    useEffect(() => {
        setEquipements(initialEquipements);
    }, [initialEquipements]);

    // Gérer les messages flash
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

    // Gérer la sélection d'image
    const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            setNewEquipement(prev => ({ ...prev, image: file }));
            
            // Créer une preview
            const reader = new FileReader();
            reader.onload = (e) => {
                setImagePreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    // Gérer la sélection d'image pour l'édition
    const handleEditingImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file && editingEquipement) {
            setNewEquipement(prev => ({ ...prev, image: file }));
            
            // Créer une preview
            const reader = new FileReader();
            reader.onload = (e) => {
                setImagePreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    // Ajouter une caractéristique
    const addCaracteristique = (equipementData: typeof newEquipement, setEquipementData: React.Dispatch<React.SetStateAction<typeof newEquipement>>) => {
        setEquipementData({
            ...equipementData,
            caracteristiques: [...equipementData.caracteristiques, ""]
        });
    };

    // Mettre à jour une caractéristique
    const updateCaracteristique = (index: number, value: string, equipementData: typeof newEquipement, setEquipementData: React.Dispatch<React.SetStateAction<typeof newEquipement>>) => {
        const newCaracteristiques = [...equipementData.caracteristiques];
        newCaracteristiques[index] = value;
        setEquipementData({
            ...equipementData,
            caracteristiques: newCaracteristiques
        });
    };

    // Supprimer une caractéristique
    const removeCaracteristique = (index: number, equipementData: typeof newEquipement, setEquipementData: React.Dispatch<React.SetStateAction<typeof newEquipement>>) => {
        if (equipementData.caracteristiques.length > 1) {
            const newCaracteristiques = equipementData.caracteristiques.filter((_, i) => i !== index);
            setEquipementData({
                ...equipementData,
                caracteristiques: newCaracteristiques
            });
        }
    };

    // Ajouter un avantage
    const addAvantage = (equipementData: typeof newEquipement, setEquipementData: React.Dispatch<React.SetStateAction<typeof newEquipement>>) => {
        setEquipementData({
            ...equipementData,
            avantages: [...equipementData.avantages, ""]
        });
    };

    // Mettre à jour un avantage
    const updateAvantage = (index: number, value: string, equipementData: typeof newEquipement, setEquipementData: React.Dispatch<React.SetStateAction<typeof newEquipement>>) => {
        const newAvantages = [...equipementData.avantages];
        newAvantages[index] = value;
        setEquipementData({
            ...equipementData,
            avantages: newAvantages
        });
    };

    // Supprimer un avantage
    const removeAvantage = (index: number, equipementData: typeof newEquipement, setEquipementData: React.Dispatch<React.SetStateAction<typeof newEquipement>>) => {
        if (equipementData.avantages.length > 1) {
            const newAvantages = equipementData.avantages.filter((_, i) => i !== index);
            setEquipementData({
                ...equipementData,
                avantages: newAvantages
            });
        }
    };

    // Ajouter un nouvel équipement
    const handleAddEquipement = () => {
        if (!newEquipement.image) {
            Swal.fire({
                title: 'Erreur!',
                text: 'Veuillez sélectionner une image',
                icon: 'error',
                timer: 3000,
            });
            return;
        }

        // Filtrer les caractéristiques et avantages vides
        const filteredCaracteristiques = newEquipement.caracteristiques.filter(c => c.trim() !== "");
        const filteredAvantages = newEquipement.avantages.filter(a => a.trim() !== "");
        
        if (filteredCaracteristiques.length === 0) {
            Swal.fire({
                title: 'Erreur!',
                text: 'Veuillez ajouter au moins une caractéristique',
                icon: 'error',
                timer: 3000,
            });
            return;
        }

        if (filteredAvantages.length === 0) {
            Swal.fire({
                title: 'Erreur!',
                text: 'Veuillez ajouter au moins un avantage',
                icon: 'error',
                timer: 3000,
            });
            return;
        }

        setIsSubmitting(true);

        const formData = new FormData();
        formData.append('image', newEquipement.image);
        formData.append('nom', newEquipement.nom);
        formData.append('description', newEquipement.description);
        filteredCaracteristiques.forEach((caracteristique, index) => {
            formData.append(`caracteristiques[${index}]`, caracteristique);
        });
        filteredAvantages.forEach((avantage, index) => {
            formData.append(`avantages[${index}]`, avantage);
        });

        router.post('/admin/equipements', formData, {
            onSuccess: () => {
                setIsAdding(false);
                setNewEquipement({
                    image: null,
                    nom: "",
                    description: "",
                    caracteristiques: [""],
                    avantages: [""]
                });
                setImagePreview(null);
                setIsSubmitting(false);
            },
            onError: () => {
                setIsSubmitting(false);
                Swal.fire({
                    title: 'Erreur!',
                    text: 'Une erreur est survenue lors de la création de l\'équipement',
                    icon: 'error',
                    timer: 4000,
                });
            },
            preserveScroll: true
        });
    };

    // Modifier un équipement
    const handleEditEquipement = (equipement: Equipement) => {
        setEditingEquipement({ ...equipement });
        setImagePreview(null);
        // S'assurer qu'il y a au moins une caractéristique et un avantage
        const caracteristiques = equipement.caracteristiques.length > 0 ? [...equipement.caracteristiques] : [""];
        const avantages = equipement.avantages.length > 0 ? [...equipement.avantages] : [""];
        
        setNewEquipement({
            image: null,
            nom: equipement.nom,
            description: equipement.description,
            caracteristiques: caracteristiques,
            avantages: avantages
        });
    };

    const handleSaveEdit = () => {
        if (!editingEquipement) return;

        // Filtrer les caractéristiques et avantages vides
        const filteredCaracteristiques = newEquipement.caracteristiques.filter(c => c.trim() !== "");
        const filteredAvantages = newEquipement.avantages.filter(a => a.trim() !== "");
        
        if (filteredCaracteristiques.length === 0) {
            Swal.fire({
                title: 'Erreur!',
                text: 'Veuillez ajouter au moins une caractéristique',
                icon: 'error',
                timer: 3000,
            });
            return;
        }

        if (filteredAvantages.length === 0) {
            Swal.fire({
                title: 'Erreur!',
                text: 'Veuillez ajouter au moins un avantage',
                icon: 'error',
                timer: 3000,
            });
            return;
        }

        setIsSubmitting(true);

        const formData = new FormData();
        
        // Si une nouvelle image a été sélectionnée, l'ajouter
        if (newEquipement.image) {
            formData.append('image', newEquipement.image);
        }
        
        formData.append('nom', newEquipement.nom);
        formData.append('description', newEquipement.description);
        filteredCaracteristiques.forEach((caracteristique, index) => {
            formData.append(`caracteristiques[${index}]`, caracteristique);
        });
        filteredAvantages.forEach((avantage, index) => {
            formData.append(`avantages[${index}]`, avantage);
        });
        formData.append('_method', 'PUT');

        router.post(`/admin/equipements/${editingEquipement.id}`, formData, {
            onSuccess: () => {
                setEditingEquipement(null);
                setNewEquipement({
                    image: null,
                    nom: "",
                    description: "",
                    caracteristiques: [""],
                    avantages: [""]
                });
                setImagePreview(null);
                setIsSubmitting(false);
            },
            onError: () => {
                setIsSubmitting(false);
                Swal.fire({
                    title: 'Erreur!',
                    text: 'Une erreur est survenue lors de la modification de l\'équipement',
                    icon: 'error',
                    timer: 4000,
                });
            },
            preserveScroll: true
        });
    };

    // Supprimer un équipement
    const handleDeleteEquipement = (id: number) => {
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
                router.delete(`/admin/equipements/${id}`, {
                    preserveScroll: true,
                });
            }
        });
    };

    // Annuler l'ajout
    const handleCancelAdd = () => {
        setIsAdding(false);
        setNewEquipement({
            image: null,
            nom: "",
            description: "",
            caracteristiques: [""],
            avantages: [""]
        });
        setImagePreview(null);
    };

    // Annuler l'édition
    const handleCancelEdit = () => {
        setEditingEquipement(null);
        setNewEquipement({
            image: null,
            nom: "",
            description: "",
            caracteristiques: [""],
            avantages: [""]
        });
        setImagePreview(null);
    };

    // Obtenir l'URL complète de l'image
    const getImageUrl = (imagePath: string) => {
        return `http://localhost:8000/${imagePath}`;
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Gestion des Équipements" />
            
            <div className="flex h-full flex-1 flex-col gap-6 p-6 bg-white dark:bg-gray-900 transition-colors duration-300">
                {/* En-tête */}
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Gestion des Équipements
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-1">
                            Gérez les équipements de sécurité proposés par votre entreprise
                        </p>
                    </div>
                    <button
                        onClick={() => setIsAdding(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                    >
                        <Plus size={20} />
                        Nouvel Équipement
                    </button>
                </div>

                {/* Formulaire d'ajout */}
                {isAdding && (
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm transition-colors duration-300">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Ajouter un nouvel équipement
                            </h3>
                            <button
                                onClick={handleCancelAdd}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>
                        
                        <div className="space-y-6">
                            {/* Upload d'image */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                    Image de l'équipement *
                                </label>
                                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-gray-400 dark:hover:border-gray-500 transition-colors duration-300 cursor-pointer bg-gray-50 dark:bg-gray-700">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageSelect}
                                        className="hidden"
                                        id="image-upload"
                                    />
                                    <label htmlFor="image-upload" className="cursor-pointer">
                                        {imagePreview ? (
                                            <div className="relative">
                                                <img 
                                                    src={imagePreview} 
                                                    alt="Preview" 
                                                    className="w-full max-w-md mx-auto h-48 object-cover rounded-lg"
                                                />
                                                <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                                                    Changer l'image
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center justify-center py-8">
                                                <ImageIcon className="w-12 h-12 text-gray-400 dark:text-gray-500 mb-3" />
                                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                                                    <span className="font-semibold">Cliquez pour uploader</span>
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-500">
                                                    PNG, JPG, GIF, WEBP (MAX. 2MB)
                                                </p>
                                            </div>
                                        )}
                                    </label>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Nom *
                                    </label>
                                    <input
                                        type="text"
                                        value={newEquipement.nom}
                                        onChange={(e) => setNewEquipement(prev => ({ ...prev, nom: e.target.value }))}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                        placeholder="Nom de l'équipement"
                                    />
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Description *
                                    </label>
                                    <textarea
                                        value={newEquipement.description}
                                        onChange={(e) => setNewEquipement(prev => ({ ...prev, description: e.target.value }))}
                                        rows={4}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                        placeholder="Description détaillée de l'équipement..."
                                    />
                                </div>

                                {/* Caractéristiques */}
                                <div>
                                    <div className="flex justify-between items-center mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Caractéristiques *
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => addCaracteristique(newEquipement, setNewEquipement)}
                                            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-1 transition-colors"
                                        >
                                            <Plus size={16} />
                                            Ajouter
                                        </button>
                                    </div>
                                    
                                    <div className="space-y-3">
                                        {newEquipement.caracteristiques.map((caracteristique, index) => (
                                            <div key={index} className="flex gap-3 items-center">
                                                <div className="flex-1">
                                                    <input
                                                        type="text"
                                                        value={caracteristique}
                                                        onChange={(e) => updateCaracteristique(index, e.target.value, newEquipement, setNewEquipement)}
                                                        placeholder="Ex: Caméra 4K ultra HD"
                                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                                    />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeCaracteristique(index, newEquipement, setNewEquipement)}
                                                    disabled={newEquipement.caracteristiques.length <= 1}
                                                    className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-3 py-2 rounded-lg transition-colors flex items-center justify-center w-10 h-10"
                                                    title="Supprimer"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Avantages */}
                                <div>
                                    <div className="flex justify-between items-center mb-4">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Avantages *
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => addAvantage(newEquipement, setNewEquipement)}
                                            className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-1 transition-colors"
                                        >
                                            <Plus size={16} />
                                            Ajouter
                                        </button>
                                    </div>
                                    
                                    <div className="space-y-3">
                                        {newEquipement.avantages.map((avantage, index) => (
                                            <div key={index} className="flex gap-3 items-center">
                                                <div className="flex-1">
                                                    <input
                                                        type="text"
                                                        value={avantage}
                                                        onChange={(e) => updateAvantage(index, e.target.value, newEquipement, setNewEquipement)}
                                                        placeholder="Ex: Dissuasion visible"
                                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                                    />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeAvantage(index, newEquipement, setNewEquipement)}
                                                    disabled={newEquipement.avantages.length <= 1}
                                                    className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-3 py-2 rounded-lg transition-colors flex items-center justify-center w-10 h-10"
                                                    title="Supprimer"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-3 mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
                            <button
                                onClick={handleAddEquipement}
                                disabled={isSubmitting}
                                className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                            >
                                <Save size={20} />
                                {isSubmitting ? 'Ajout en cours...' : 'Ajouter l\'équipement'}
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

                {/* Liste des équipements */}
                <div className="grid gap-6">
                    {equipements.map((equipement) => (
                        <div
                            key={equipement.id}
                            className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm transition-all duration-300 hover:shadow-md"
                        >
                            {editingEquipement?.id === equipement.id ? (
                                // Mode édition
                                <div className="space-y-6">
                                    <div className="flex justify-between items-center">
                                        <h4 className="text-lg font-semibold text-gray-900 dark:text-white">
                                            Modifier l'équipement
                                        </h4>
                                        <button
                                            onClick={handleCancelEdit}
                                            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                                        >
                                            <X size={24} />
                                        </button>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                            Nouvelle image (optionnel)
                                        </label>
                                        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center hover:border-gray-400 dark:hover:border-gray-500 transition-colors duration-300 cursor-pointer bg-gray-50 dark:bg-gray-700">
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleEditingImageSelect}
                                                className="hidden"
                                                id={`edit-image-${equipement.id}`}
                                            />
                                            <label htmlFor={`edit-image-${equipement.id}`} className="cursor-pointer">
                                                {imagePreview ? (
                                                    <div className="relative">
                                                        <img 
                                                            src={imagePreview} 
                                                            alt="Preview" 
                                                            className="w-full max-w-md mx-auto h-48 object-cover rounded-lg"
                                                        />
                                                        <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                                                            Changer l'image
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="flex flex-col items-center justify-center py-4">
                                                        <ImageIcon className="w-8 h-8 text-gray-400 dark:text-gray-500 mb-2" />
                                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                                            Cliquer pour changer l'image
                                                        </p>
                                                    </div>
                                                )}
                                            </label>
                                        </div>
                                        {equipement.image && (
                                            <div className="mt-3">
                                                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Image actuelle :</p>
                                                <img 
                                                    src={getImageUrl(equipement.image)} 
                                                    alt="Current" 
                                                    className="w-32 h-32 object-cover rounded-lg border border-gray-200 dark:border-gray-600"
                                                />
                                            </div>
                                        )}
                                    </div>

                                    <div className="grid grid-cols-1 gap-6">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Nom *
                                            </label>
                                            <input
                                                type="text"
                                                value={newEquipement.nom}
                                                onChange={(e) => setNewEquipement(prev => ({ ...prev, nom: e.target.value }))}
                                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                            />
                                        </div>
                                        
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                                Description *
                                            </label>
                                            <textarea
                                                value={newEquipement.description}
                                                onChange={(e) => setNewEquipement(prev => ({ ...prev, description: e.target.value }))}
                                                rows={4}
                                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                            />
                                        </div>

                                        {/* Caractéristiques */}
                                        <div>
                                            <div className="flex justify-between items-center mb-4">
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Caractéristiques *
                                                </label>
                                                <button
                                                    type="button"
                                                    onClick={() => addCaracteristique(newEquipement, setNewEquipement)}
                                                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-1 transition-colors"
                                                >
                                                    <Plus size={16} />
                                                    Ajouter
                                                </button>
                                            </div>
                                            
                                            <div className="space-y-3">
                                                {newEquipement.caracteristiques.map((caracteristique, index) => (
                                                    <div key={index} className="flex gap-3 items-center">
                                                        <div className="flex-1">
                                                            <input
                                                                type="text"
                                                                value={caracteristique}
                                                                onChange={(e) => updateCaracteristique(index, e.target.value, newEquipement, setNewEquipement)}
                                                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                                            />
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => removeCaracteristique(index, newEquipement, setNewEquipement)}
                                                            disabled={newEquipement.caracteristiques.length <= 1}
                                                            className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-3 py-2 rounded-lg transition-colors flex items-center justify-center w-10 h-10"
                                                            title="Supprimer"
                                                        >
                                                            ×
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Avantages */}
                                        <div>
                                            <div className="flex justify-between items-center mb-4">
                                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    Avantages *
                                                </label>
                                                <button
                                                    type="button"
                                                    onClick={() => addAvantage(newEquipement, setNewEquipement)}
                                                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center gap-1 transition-colors"
                                                >
                                                    <Plus size={16} />
                                                    Ajouter
                                                </button>
                                            </div>
                                            
                                            <div className="space-y-3">
                                                {newEquipement.avantages.map((avantage, index) => (
                                                    <div key={index} className="flex gap-3 items-center">
                                                        <div className="flex-1">
                                                            <input
                                                                type="text"
                                                                value={avantage}
                                                                onChange={(e) => updateAvantage(index, e.target.value, newEquipement, setNewEquipement)}
                                                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                                            />
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => removeAvantage(index, newEquipement, setNewEquipement)}
                                                            disabled={newEquipement.avantages.length <= 1}
                                                            className="bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-3 py-2 rounded-lg transition-colors flex items-center justify-center w-10 h-10"
                                                            title="Supprimer"
                                                        >
                                                            ×
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                                        <button
                                            onClick={handleSaveEdit}
                                            disabled={isSubmitting}
                                            className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-2 rounded-lg flex items-center gap-2 transition-colors flex-1 justify-center"
                                        >
                                            <Save size={20} />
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
                                    {/* Image */}
                                    <div className="flex-shrink-0 w-full lg:w-80 h-48 lg:h-64">
                                        {equipement.image ? (
                                            <img
                                                src={getImageUrl(equipement.image)}
                                                alt={equipement.nom}
                                                className="w-full h-full object-cover rounded-lg shadow-sm"
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-600">
                                                <div className="text-center">
                                                    <ImageIcon className="w-8 h-8 text-gray-400 dark:text-gray-500 mx-auto mb-2" />
                                                    <span className="text-gray-500 dark:text-gray-400 text-sm">Aucune image</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    
                                    {/* Contenu */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-start mb-4">
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-xl font-semibold text-gray-900 dark:text-white truncate">
                                                    {equipement.nom}
                                                </h3>
                                                <p className="text-gray-600 dark:text-gray-400 mt-2 line-clamp-2">
                                                    {equipement.description}
                                                </p>
                                            </div>
                                            <div className="flex flex-col items-end gap-2 ml-4">
                                                <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                                                    ID: {equipement.id}
                                                </span>
                                            </div>
                                        </div>
                                        
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                                            <div>
                                                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Caractéristiques</h4>
                                                <ul className="space-y-1">
                                                    {equipement.caracteristiques.map((caracteristique, index) => (
                                                        <li key={index} className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                                                            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-2"></span>
                                                            {caracteristique}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                            <div>
                                                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Avantages</h4>
                                                <ul className="space-y-1">
                                                    {equipement.avantages.map((avantage, index) => (
                                                        <li key={index} className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                                                            <span className="w-1.5 h-1.5 bg-green-500 rounded-full mr-2"></span>
                                                            {avantage}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>
                                        
                                        {/* Actions */}
                                        <div className="flex flex-wrap gap-3">
                                            <button
                                                onClick={() => handleEditEquipement(equipement)}
                                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm transition-colors shadow-sm"
                                            >
                                                <Edit size={16} />
                                                Modifier
                                            </button>
                                            <button
                                                onClick={() => handleDeleteEquipement(equipement.id)}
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

                {equipements.length === 0 && !isAdding && (
                    <div className="text-center py-16 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
                        <ImageIcon className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            Aucun équipement configuré
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                            Commencez par créer votre premier équipement pour présenter vos solutions de sécurité.
                        </p>
                        <button
                            onClick={() => setIsAdding(true)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors shadow-sm mx-auto"
                        >
                            <Plus size={20} />
                            Créer le premier équipement
                        </button>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}