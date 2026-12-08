export const INSTITUTE_LOGO_URL = "/__mockup/images/al-raajih-logo.png";

type CreateCourseEnquiryInput = {
  data: {
    name: string;
    email: string;
    message: string;
    consent: true;
    website: string;
  };
};

export function useCreateCourseEnquiry() {
  return {
    isPending: false,
    mutateAsync: async (_input: CreateCourseEnquiryInput) => {
      throw new Error("The design preview does not send enquiries.");
    },
  };
}