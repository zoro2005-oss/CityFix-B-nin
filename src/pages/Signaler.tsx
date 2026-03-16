import { Layout } from "@/components/layout/Layout";
import { ReportForm } from "@/components/reports/ReportForm";
import { ScrollReveal } from "@/components/animations/ScrollReveal";

export default function Signaler() {
  return (
    <Layout>
      <div className="container py-10">
        <ScrollReveal>
          <ReportForm />
        </ScrollReveal>
      </div>
    </Layout>
  );
}
