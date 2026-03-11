import { Layout } from "@/components/layout/Layout";
import { ReportForm } from "@/components/reports/ReportForm";

export default function Signaler() {
  return (
    <Layout>
      <div className="container py-10">
        <ReportForm />
      </div>
    </Layout>
  );
}
