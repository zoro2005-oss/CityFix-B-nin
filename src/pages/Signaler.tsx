import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { ReportForm } from "@/components/reports/ReportForm";
import { ScrollReveal } from "@/components/animations/ScrollReveal";
import { useCitizenAuth } from "@/hooks/useCitizenAuth";

export default function Signaler() {
  const { user } = useCitizenAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("edit");

  useEffect(() => {
    if (user?.role === "municipal_admin") {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  return (
    <Layout>
      <div className="container py-10">
        <ScrollReveal>
          <ReportForm editReportId={editId || undefined} />
        </ScrollReveal>
      </div>
    </Layout>
  );
}
