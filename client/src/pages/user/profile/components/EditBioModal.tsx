import { Loader2, X } from 'lucide-react';
import React from 'react';

interface EditBioModalProps {
  setShowBioModal: (show: boolean) => void;
  bioText: string;
  setBioText: (text: string) => void;
  handleSaveBio: () => void;
  savingBio: boolean;
}

const EditBioModal: React.FC<EditBioModalProps> = ({
  setShowBioModal,
  bioText,
  setBioText,
  handleSaveBio,
  savingBio,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm transition-all">
      <div className="modal-pop w-96 rounded-xl border border-gray-700 bg-gray-900 p-6 shadow-xl transition-all duration-300">
        <div className="mb-5 flex items-center justify-between border-b border-gray-800 pb-4">
          <h3 className="text-xl font-bold text-white">Edit Bio</h3>
          <button
            onClick={() => setShowBioModal(false)}
            className="rounded-full p-1.5 text-gray-400 transition-colors hover:bg-red-900/20 hover:text-red-500"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mb-4">
          <textarea
            className="h-36 w-full resize-none rounded-xl border border-gray-700 bg-gray-800 p-3 text-gray-200 placeholder-gray-500 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
            value={bioText}
            onChange={(e) => setBioText(e.target.value)}
            placeholder="Write something about yourself..."
          ></textarea>
          <p className="mt-2 text-right text-xs text-gray-400">
            {bioText.length} / 150 characters
          </p>
        </div>
        <div className="flex justify-end space-x-3 border-t border-gray-800 pt-3">
          <button
            className="flex items-center rounded-full bg-gray-700 px-5 py-2 text-sm font-medium text-gray-300 transition-all duration-200 hover:bg-gray-600"
            onClick={() => setShowBioModal(false)}
          >
            Cancel
          </button>
          <button
            className="flex items-center rounded-full bg-red-600 px-5 py-2 text-sm font-medium text-white shadow-md transition-all duration-200 hover:bg-red-700 hover:shadow-lg disabled:bg-gray-700 disabled:text-gray-500"
            onClick={handleSaveBio}
            disabled={savingBio}
          >
            {savingBio ? (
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

export default EditBioModal;
