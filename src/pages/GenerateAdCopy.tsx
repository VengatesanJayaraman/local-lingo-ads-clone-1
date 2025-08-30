import { AuthenticatedLayout } from "@/components/layouts/AuthenticatedLayout";
import { AdGeneratorForm } from "@/components/ad-generator-form";

const GenerateAdCopy = () => {
  return (
    <AuthenticatedLayout>
      <AdGeneratorForm />
    </AuthenticatedLayout>
  );
};

export default GenerateAdCopy;