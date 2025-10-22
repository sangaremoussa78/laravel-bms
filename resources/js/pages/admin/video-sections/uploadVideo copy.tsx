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
    const [Image,setImage]=useState(null);
    const [Url,setUrl]=useState('')
    const handleUploadImage=async()=>{
        try {
            if(!Image){
                return alert('please select any image')
            }
            const ImageData=new FormData();
            ImageData.append('file',Image);
            ImageData.append('upload_preset','BMSVideo');
            ImageData.append('cloud_name','dzwqvgnzp');
         const {data}= await   axios.post(' https://api.cloudinary.com/v1_1/dzwqvgnzp/image/upload',ImageData);
         console.log(data)
         setUrl(data.secure_url)
        } catch (error) {
            console.log(error)
        }
    }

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
                    <h2 className="text-center text-3xl font-bold mb-6">Upload Image to Cloudinary</h2>

                    <div className="max-w-md mx-auto rounded-lg overflow-hidden md:max-w-xl">
                        <div className="md:flex">
                            <div className="w-full p-3">
                                <div className="relative h-48 rounded-lg border-2 border-blue-500 bg-gray-50 flex justify-center items-center shadow-lg hover:shadow-xl transition-shadow duration-300 ease-in-out">
                                    <div className="absolute flex flex-col items-center">
                                        <img
                                            alt="File Icon"
                                            className="mb-3"
                                            src="https://img.icons8.com/dusk/64/000000/file.png"
                                        />
                                        <span className="block text-gray-500 font-semibold">Drag &amp; drop your files here</span>
                                        <span className="block text-gray-400 font-normal mt-1">or click to upload</span>
                                    </div>
                                    <input
                                        type="file"
                                        onChange={(e)=>(setImage(e.target.files[0]))}
                                        className="h-full w-full opacity-0 cursor-pointer"

                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-center mt-6">
                        <button
                            onClick={handleUploadImage}
                            className="border-2 rounded-sm hover:bg-blue-500 hover:text-white cursor-pointer border-blue-500 py-2 px-6 font-bold"
                        >
                            Upload
                        </button>
                    </div>


                    <div className="flex justify-center mt-8">
                        <div className="text-center">
                            <h3 className="text-xl font-semibold mb-2">Uploaded Image:</h3>
                            <img src={Url} alt="Uploaded" className="rounded shadow-md w-64" />
                        </div>
                    </div>

                </div>



            </div>
        </AppLayout>
    );
}
