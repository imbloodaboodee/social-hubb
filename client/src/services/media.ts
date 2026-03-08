import { apiClient } from './auth';
const API_URL = 'http://localhost:8080/api';

const mediaService = {
  uploadMedia: async (file: File) => {
    const formData = new FormData();
    formData.append('files', file);
    const response = await apiClient.post('/upload/images', formData);
    return response.data;
  },
};

export default mediaService;
