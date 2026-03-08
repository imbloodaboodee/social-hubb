import { Calendar, Loader2, MapPin, Phone, User, X } from 'lucide-react';
import React, { useState } from 'react';
import { UserRequest, UserResponse } from '../../../../services/user';

interface EditDetailModalProps {
  user: UserResponse;
  setShowDetailModal: (show: boolean) => void;
  onSaveDetails: (userData: UserRequest) => Promise<string | void>;
}

const EditDetailModal: React.FC<EditDetailModalProps> = ({
  user,
  setShowDetailModal,
  onSaveDetails,
}) => {
  const [formData, setFormData] = useState({
    fullName: user.fullName || '',
    location: user.location || '',
    age: user.age || '',
    phoneNumber: user.phoneNumber || '',
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'age' ? (value ? parseInt(value) : '') : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const userData: UserRequest = {
        ...user,
        fullName: formData.fullName,
        location: formData.location,
        age: formData.age ? Number(formData.age) : undefined,
        phoneNumber: formData.phoneNumber,
      };

      await onSaveDetails(userData);
      setShowDetailModal(false);
    } catch (err: any) {
      console.error('Error saving profile details:', err);
      setError(err.message || 'Lỗi cập nhật hồ sơ. Vui lòng thử lại.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm transition-all">
      <div className="modal-pop w-[450px] rounded-xl border border-gray-700 bg-gray-900 p-6 shadow-xl transition-all duration-300">
        <div className="mb-5 flex items-center justify-between border-b border-gray-800 pb-4">
          <h3 className="text-xl font-bold text-white">Edit Profile Details</h3>
          <button
            onClick={() => setShowDetailModal(false)}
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="fullName"
              className="mb-1.5 block text-sm font-medium text-gray-300"
            >
              <div className="flex items-center">
                <User className="mr-1.5 h-4 w-4 text-red-500" />
                Full Name
              </div>
            </label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              className="w-full rounded-xl border border-gray-700 bg-gray-800 p-2.5 text-gray-200 placeholder-gray-500 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label
              htmlFor="location"
              className="mb-1.5 block text-sm font-medium text-gray-300"
            >
              <div className="flex items-center">
                <MapPin className="mr-1.5 h-4 w-4 text-red-500" />
                Location
              </div>
            </label>
            <input
              type="text"
              id="location"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="w-full rounded-xl border border-gray-700 bg-gray-800 p-2.5 text-gray-200 placeholder-gray-500 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
              placeholder="City, Country"
            />
          </div>

          <div>
            <label
              htmlFor="age"
              className="mb-1.5 block text-sm font-medium text-gray-300"
            >
              <div className="flex items-center">
                <Calendar className="mr-1.5 h-4 w-4 text-red-500" />
                Age
              </div>
            </label>
            <input
              type="number"
              id="age"
              name="age"
              value={formData.age}
              onChange={handleChange}
              min="1"
              max="120"
              className="w-full rounded-xl border border-gray-700 bg-gray-800 p-2.5 text-gray-200 placeholder-gray-500 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
              placeholder="25"
            />
          </div>

          <div>
            <label
              htmlFor="phoneNumber"
              className="mb-1.5 block text-sm font-medium text-gray-300"
            >
              <div className="flex items-center">
                <Phone className="mr-1.5 h-4 w-4 text-red-500" />
                Phone Number
              </div>
            </label>
            <input
              type="tel"
              id="phoneNumber"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleChange}
              className="w-full rounded-xl border border-gray-700 bg-gray-800 p-2.5 text-gray-200 placeholder-gray-500 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
              placeholder="+84 123 456 789"
            />
          </div>

          <div className="flex justify-end space-x-3 border-t border-gray-800 pt-3">
            <button
              type="button"
              className="flex items-center rounded-full bg-gray-700 px-5 py-2 text-sm font-medium text-gray-300 transition-all duration-200 hover:bg-gray-600"
              onClick={() => setShowDetailModal(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center rounded-full bg-red-600 px-5 py-2 text-sm font-medium text-white shadow-md transition-all duration-200 hover:bg-red-700 hover:shadow-lg disabled:bg-gray-700 disabled:text-gray-500"
              disabled={saving}
            >
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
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

export default EditDetailModal;
