import { useMutation } from '@tanstack/react-query';
import { fetchOnAPI, throwApiError } from '@/shared/api/api';

const checkGraduation = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetchOnAPI('/api/graduation/check', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    await throwApiError(response);
  }
};

export const useGraduationCheckMutation = () => {
  return useMutation({
    mutationFn: checkGraduation,
  });
};
