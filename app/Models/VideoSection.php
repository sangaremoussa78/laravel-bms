<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use CloudinaryLabs\CloudinaryLaravel\Facades\Cloudinary;

class VideoSection extends Model
{
    protected $fillable = [
        'titre_principal',
        'sous_titre',
        'description',
        'video_url',
        'video_public_id',
        'poster_url',
        'poster_public_id',
        'statistique_entreprises',
        'lecture_automatique',
        'son_par_defaut',
    ];

    protected $casts = [
        'lecture_automatique' => 'boolean',
        'son_par_defaut' => 'boolean',
    ];

    /**
     * Upload une vidéo vers Cloudinary
     */
    public function uploadVideo($videoFile)
    {
        try {
            \Log::info('Début upload vidéo', ['file' => $videoFile->getClientOriginalName()]);

            $upload = Cloudinary::upload($videoFile->getRealPath(), [
                'resource_type' => 'video',
                'folder' => 'bms/videos',
                'public_id' => 'video_' . time() . '_' . uniqid(),
                'chunk_size' => 6000000, // 6MB chunks pour les grosses vidéos
            ]);

            $this->video_url = $upload->getSecurePath();
            $this->video_public_id = $upload->getPublicId();
            $this->save();

            \Log::info('Vidéo uploadée avec succès', [
                'url' => $this->video_url,
                'public_id' => $this->video_public_id
            ]);

            return $this;
        } catch (\Exception $e) {
            \Log::error('Erreur upload vidéo', [
                'error' => $e->getMessage(),
                'file' => $videoFile->getClientOriginalName()
            ]);
            throw new \Exception('Erreur upload vidéo: ' . $e->getMessage());
        }
    }

    /**
     * Upload un poster vers Cloudinary
     */
    public function uploadPoster($posterFile)
    {
        try {
            \Log::info('Début upload poster', ['file' => $posterFile->getClientOriginalName()]);

            $upload = Cloudinary::upload($posterFile->getRealPath(), [
                'folder' => 'bms/posters',
                'public_id' => 'poster_' . time() . '_' . uniqid()
            ]);

            $this->poster_url = $upload->getSecurePath();
            $this->poster_public_id = $upload->getPublicId();
            $this->save();

            \Log::info('Poster uploadé avec succès', [
                'url' => $this->poster_url,
                'public_id' => $this->poster_public_id
            ]);

            return $this;
        } catch (\Exception $e) {
            \Log::error('Erreur upload poster', [
                'error' => $e->getMessage(),
                'file' => $posterFile->getClientOriginalName()
            ]);
            throw new \Exception('Erreur upload poster: ' . $e->getMessage());
        }
    }

    /**
     * Supprime la vidéo de Cloudinary
     */
    public function deleteVideo()
    {
        if ($this->video_public_id) {
            try {
                \Log::info('Suppression vidéo Cloudinary', ['public_id' => $this->video_public_id]);
                Cloudinary::destroy($this->video_public_id, [
                    'resource_type' => 'video'
                ]);
                \Log::info('Vidéo supprimée avec succès');
            } catch (\Exception $e) {
                \Log::error('Erreur suppression vidéo: ' . $e->getMessage());
            }
        }
    }

    /**
     * Supprime le poster de Cloudinary
     */
    public function deletePoster()
    {
        if ($this->poster_public_id) {
            try {
                \Log::info('Suppression poster Cloudinary', ['public_id' => $this->poster_public_id]);
                Cloudinary::destroy($this->poster_public_id);
                \Log::info('Poster supprimé avec succès');
            } catch (\Exception $e) {
                \Log::error('Erreur suppression poster: ' . $e->getMessage());
            }
        }
    }
}
