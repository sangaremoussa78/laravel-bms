import React, { useState } from 'react';

type ImageFile = {
    id: string;
    file: File;
    preview: string;
};

type FileInputProps = {
    onChange?: (file: File | null) => void;
    maxSizeMB?: number;
    acceptedFileTypes?: string;
};

export const ImageUploadInput: React.FC<FileInputProps> = ({ 
    maxSizeMB = 2, 
    onChange, 
    acceptedFileTypes = 'image/*' 
}) => {
    const [image, setImage] = useState<ImageFile | null>(null);
    const [error, setError] = useState<string | null>(null);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const maxSizeBytes = maxSizeMB * 1024 * 1024;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        
        if (!file) {
            setImage(null);
            onChange?.(null);
            return;
        }

        // Reset error
        setError(null);

        // Validate file type
        if (!file.type.startsWith('image/')) {
            setError('Veuillez sélectionner une image valide');
            return;
        }

        // Validate file size
        if (file.size > maxSizeBytes) {
            setError(`L'image ne doit pas dépasser ${maxSizeMB}MB`);
            return;
        }

        const newImage = {
            id: Math.random().toString(36).substr(2, 9),
            file,
            preview: URL.createObjectURL(file),
        };

        setImage(newImage);
        onChange?.(file);
    };

    const removeImage = () => {
        if (image) {
            URL.revokeObjectURL(image.preview);
        }
        setImage(null);
        setError(null);
        onChange?.(null);
        
        // Reset file input
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleBrowseClick = () => {
        fileInputRef.current?.click();
    };

    return (
        <div className="image-upload-input">
            <div className="input-container">
                {!image ? (
                    <div 
                        className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-gray-400 transition-colors"
                        onClick={handleBrowseClick}
                    >
                        <div className="flex flex-col items-center justify-center">
                            <svg className="w-8 h-8 mb-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <p className="mb-2 text-sm text-gray-500">
                                <span className="font-semibold">Cliquez pour uploader</span>
                            </p>
                            <p className="text-xs text-gray-500">
                                PNG, JPG, GIF, WEBP (MAX. {maxSizeMB}MB)
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="relative">
                        <img 
                            src={image.preview} 
                            alt="Preview" 
                            className="w-full h-48 object-cover rounded-lg"
                        />
                        <button
                            type="button"
                            onClick={removeImage}
                            className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                )}
                
                <input 
                    ref={fileInputRef}
                    type="file" 
                    accept={acceptedFileTypes}
                    onChange={handleFileChange}
                    className="hidden"
                />
            </div>

            {error && (
                <p className="mt-2 text-sm text-red-600">{error}</p>
            )}
        </div>
    );
};