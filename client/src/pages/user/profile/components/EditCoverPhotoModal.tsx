import { Camera, Image, Loader2, Upload, X } from 'lucide-react';
import React, { ChangeEvent, useRef, useState } from 'react';
import mediaService from '../../../../services/media';
import { UserRequest, UserResponse } from '../../../../services/user';

interface EditCoverPhotoModalProps {
  user: UserResponse;
  setShowCoverPhotoModal: (show: boolean) => void;
  onSaveCoverPhoto: (userData: UserRequest) => Promise<string | void>;
}

const EditCoverPhotoModal: React.FC<EditCoverPhotoModalProps> = ({
  user,
  setShowCoverPhotoModal,
  onSaveCoverPhoto,
}) => {
  const [coverPhoto, setCoverPhoto] = useState<string>(user.coverPhoto || '');
  const [previewImage, setPreviewImage] = useState<string | null>(
    user.coverPhoto || null,
  );
  const [uploading, setUploading] = useState(false);
  const [fileUploading, setFileUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file type
    if (!file.type.match('image.*')) {
      setError('Please select an image file (JPEG, PNG, etc.)');
      return;
    }

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must not exceed 5MB');
      return;
    }

    setError(null);
    setFileUploading(true);

    // Create a preview URL
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setPreviewImage(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);

    try {
      const responseUrl = await mediaService.uploadMedia(file);
      setCoverPhoto(responseUrl as string);
    } catch (err) {
      setError('Failed to upload image. Please try again.');
    } finally {
      setFileUploading(false);
    }
  };

  const handleSave = async () => {
    if (!coverPhoto) {
      setError('Please select a cover photo');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const userData: UserRequest = {
        ...user,
        coverPhoto: coverPhoto[0],
      };

      await onSaveCoverPhoto(userData);
      setShowCoverPhotoModal(false);
    } catch (err: any) {
      console.error('Error saving cover photo:', err);
      setError(err.message || 'Error updating cover photo. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm transition-all">
      <div className="modal-pop w-[600px] rounded-xl border border-gray-700 bg-gray-900 p-6 shadow-xl transition-all duration-300">
        <div className="mb-5 flex items-center justify-between border-b border-gray-800 pb-4">
          <h3 className="text-xl font-bold text-white">Edit Cover Photo</h3>
          <button
            onClick={() => setShowCoverPhotoModal(false)}
            className="rounded-full p-1.5 text-gray-400 transition-colors hover:bg-red-900/20 hover:text-red-500"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-900/30 bg-red-900/10 p-4 text-sm text-red-500 shadow-sm">
            <div className="flex items-center">
              <X className="mr-2 h-5 w-5 text-red-500" />
              {error}
            </div>
          </div>
        )}

        <div className="mb-6">
          <div
            className="group relative h-56 w-full cursor-pointer overflow-hidden rounded-xl border-2 border-dashed border-gray-600 bg-gray-800 transition-all hover:border-red-500"
            onClick={triggerFileInput}
          >
            {fileUploading ? (
              <div className="flex h-full w-full flex-col items-center justify-center">
                <Loader2 className="h-12 w-12 animate-spin text-red-500" />
                <p className="mt-3 text-sm text-gray-400">Uploading...</p>
              </div>
            ) : previewImage ? (
              <>
                <img
                  src={previewImage}
                  alt="Cover Preview"
                  className="h-full w-full object-cover transition-all duration-500 group-hover:scale-105 group-hover:opacity-90"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all group-hover:bg-black/40 group-hover:opacity-100">
                  <Camera className="h-10 w-10 text-white" />
                </div>
              </>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center">
                <div className="relative">
                  <Image className="h-16 w-16 text-gray-600" />
                  <div className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white">
                    <Upload className="h-3 w-3" />
                  </div>
                </div>
                <p className="mt-3 max-w-[80%] text-center text-sm text-gray-400">
                  Click to upload cover photo
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  A beautiful cover photo will make your profile stand out
                </p>
              </div>
            )}
            <input
              type="file"
              className="hidden"
              ref={fileInputRef}
              accept="image/*"
              onChange={handleFileChange}
            />
          </div>
          <p className="mt-4 text-center text-xs text-gray-500">
            Recommended size: 1280×720 pixels or larger. Max size: 5MB
          </p>
        </div>

        <div className="flex justify-end space-x-3 border-t border-gray-800 pt-3">
          <button
            type="button"
            className="flex items-center rounded-full bg-gray-700 px-5 py-2 text-sm font-medium text-gray-300 transition-all duration-200 hover:bg-gray-600"
            onClick={() => setShowCoverPhotoModal(false)}
            disabled={uploading || fileUploading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="flex items-center rounded-full bg-red-600 px-5 py-2 text-sm font-medium text-white shadow-md transition-all duration-200 hover:bg-red-700 hover:shadow-lg disabled:bg-gray-700 disabled:text-gray-500"
            onClick={handleSave}
            disabled={uploading || fileUploading || !previewImage}
          >
            {uploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Changes'
            )}
          </button>
        </div>
      </div>
      <style>
        {`
          @keyframes modalPop {
            0% { transform: scale(0.9); opacity: 0; }
            100% { transform: scale(1); opacity: 1; }
          }
          
          .modal-pop {
            animation: modalPop 0.3s ease-out;
          }
        `}
      </style>
    </div>
  );
};

export default EditCoverPhotoModal;
